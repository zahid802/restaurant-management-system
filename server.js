/* ==================================================================
   SPICE GARDEN - Restaurant Order Management System
   server.js  (Express + SQLite)

   How this works in short:
   - Express serves the static pages from /public
   - The same server also listens for /api/... requests
   - All data (users, sessions, orders) is stored in a SQLite
     database file using the built-in "node:sqlite" module,
     so there is nothing extra to install for the database.

   Made by Zahid Hussain - Web Technologies, Semester 4
   ================================================================== */

const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = process.env.PORT || 3000;

/* ------------------------------------------------------------------
   Admin password for the staff panel.
   (For a real system this would be stored safely in the database,
   but for this project a simple password check is enough.)
------------------------------------------------------------------ */
const ADMIN_PASSWORD = "spice123";

/* ------------------------------------------------------------------
   Database setup
   Locally the database file sits next to server.js. If a hosting
   server gives us a DATA_DIR folder we use that, and on Vercel only
   the /tmp folder is writable so the database lives there.
------------------------------------------------------------------ */
const fs = require("fs");
const os = require("os");

const DB_PATH = process.env.DATA_DIR
  ? path.join(process.env.DATA_DIR, "spicegarden.db")
  : process.env.VERCEL
    ? path.join("/tmp", "spicegarden.db")
    : path.join(__dirname, "spicegarden.db");

// make sure the folder for the database actually exists
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id   TEXT UNIQUE,
    name          TEXT NOT NULL,
    email         TEXT UNIQUE NOT NULL,
    phone         TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no      TEXT UNIQUE,
    user_id       INTEGER,
    customer_name TEXT NOT NULL,
    customer_id   TEXT NOT NULL,
    cell          TEXT NOT NULL,
    day           TEXT NOT NULL,
    time          TEXT NOT NULL,
    items         TEXT NOT NULL,
    total         REAL NOT NULL,
    address       TEXT NOT NULL,
    status        TEXT DEFAULT 'Pending',
    created_at    TEXT NOT NULL
  );
`);

/* ------------------------------------------------------------------
   Small helper functions
------------------------------------------------------------------ */

// one-way hash for passwords (never store the real password)
function hashPassword(pw) {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

// read a cookie value from the request headers (no extra library needed)
function getCookie(req, name) {
  const raw = req.headers.cookie || "";
  const pair = raw.split(";").map((c) => c.trim()).find((c) => c.startsWith(name + "="));
  return pair ? decodeURIComponent(pair.split("=").slice(1).join("=")) : null;
}

// start a session for a user and send the cookie back
function startSession(res, userId) {
  const token = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)").run(token, userId, now);
  // cookie stays for 7 days
  res.setHeader("Set-Cookie", `sg_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
}

// find the logged in user for this request (or null)
function currentUser(req) {
  const token = getCookie(req, "sg_session");
  if (!token) return null;
  const row = db.prepare(
    `SELECT u.id, u.customer_id, u.name, u.email, u.phone
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token = ?`
  ).get(token);
  return row || null;
}

// public shape of a user (never send the password hash out)
function publicUser(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
  };
}

// simple email format check
function isEmail(text) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

const nowStamp = () => new Date().toISOString();

/* ------------------------------------------------------------------
   Middlewares
------------------------------------------------------------------ */
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ------------------------------------------------------------------
   Photo fallback (used on the deployed site)
   The photo files are not stored in the repository, they are fetched
   from the saved links. If a photo is missing on the server, this
   route downloads it once, caches it and serves it.
   (Locally this never fires, because express.static already finds
   the photos in public/images.)
------------------------------------------------------------------ */
const photoLinks = require("./tools/food-photos.json");
const photoCache = path.join(os.tmpdir(), "spicegarden-photos");
fs.mkdirSync(photoCache, { recursive: true });

app.get("/images/:name", async (req, res) => {
  const name = String(req.params.name);
  if (!/^[a-z]+\.jpg$/i.test(name)) return res.status(404).end();

  const base = name.replace(/\.jpg$/i, "");
  const link = photoLinks[base];
  if (!link) return res.status(404).end();

  // 1) cached from an earlier request?
  const cached = path.join(photoCache, name);
  if (fs.existsSync(cached)) return res.sendFile(cached);

  // 2) present in the bundled public folder? copy it to the cache
  const bundled = path.join(__dirname, "public", "images", name);
  if (fs.existsSync(bundled)) {
    fs.copyFileSync(bundled, cached);
    return res.sendFile(bundled);
  }

  // 3) download it once from the saved link
  try {
    const resp = await fetch(link);
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    const buf = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(cached, buf);
    res.type("jpg").send(buf);
  } catch (err) {
    res.status(404).end();
  }
});

// check the admin password sent in the "x-admin-key" header
function adminAuth(req, res, next) {
  if (req.get("x-admin-key") === ADMIN_PASSWORD) return next();
  return res.status(401).json({ ok: false, error: "Wrong admin password" });
}

/* ==================================================================
   AUTH API  (register / login / logout / current user)
   ================================================================== */

// ---- register a new customer ----
app.post("/api/register", (req, res) => {
  const { name, email, phone, password } = req.body || {};

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ ok: false, error: "All fields are required" });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address" });
  }
  if (password.length < 6) {
    return res.status(400).json({ ok: false, error: "Password must be at least 6 characters" });
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return res.status(400).json({ ok: false, error: "Please enter a valid cell number" });
  }

  // email must not be used twice
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (exists) {
    return res.status(409).json({ ok: false, error: "This email is already registered. Try logging in." });
  }

  // generate the customer id like SG-1001, SG-1002 ...
  const count = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  const customerId = "SG-" + (1001 + count);

  const info = db.prepare(
    "INSERT INTO users (customer_id, name, email, phone, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(customerId, name.trim(), email.toLowerCase(), phone.trim(), hashPassword(password), nowStamp());

  startSession(res, info.lastInsertRowid); // log the user in right away

  res.json({ ok: true, user: { customerId, name: name.trim(), email: email.toLowerCase() } });
});

// ---- login ----
app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: "Email and password are required" });
  }

  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
  if (!row || row.password_hash !== hashPassword(password)) {
    return res.status(401).json({ ok: false, error: "Wrong email or password" });
  }

  startSession(res, row.id);
  res.json({ ok: true, user: publicUser(row) });
});

// ---- logout ----
app.post("/api/logout", (req, res) => {
  const token = getCookie(req, "sg_session");
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  res.setHeader("Set-Cookie", "sg_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
  res.json({ ok: true });
});

// ---- who am I? (used by every page on load) ----
app.get("/api/me", (req, res) => {
  const user = currentUser(req);
  res.json({ ok: true, user: user ? publicUser(user) : null });
});

/* ==================================================================
   ORDERS API
   ================================================================== */

// ---- place a new order ----
app.post("/api/orders", (req, res) => {
  const { customerName, customerId, cell, day, time, items, total, address } = req.body || {};

  if (!customerName || !cell || !day || !time || !address) {
    return res.status(400).json({ ok: false, error: "Please fill every field of the order form" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false, error: "Your order list is empty" });
  }
  if (!total || total <= 0) {
    return res.status(400).json({ ok: false, error: "Order total looks wrong" });
  }
  if (cell.replace(/\D/g, "").length < 10) {
    return res.status(400).json({ ok: false, error: "Please enter a valid cell number" });
  }

  // order number like ORD-1001, ORD-1002 ...
  const count = db.prepare("SELECT COUNT(*) AS n FROM orders").get().n;
  const orderNo = "ORD-" + (1001 + count);

  const user = currentUser(req);

  db.prepare(
    `INSERT INTO orders (order_no, user_id, customer_name, customer_id, cell, day, time, items, total, address, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`
  ).run(
    orderNo,
    user ? user.id : null,
    String(customerName).trim(),
    customerId || "GUEST",
    String(cell).trim(),
    day,
    time,
    JSON.stringify(items), // the order detail goes in as JSON text
    total,
    String(address).trim(),
    nowStamp()
  );

  res.json({ ok: true, orderNo: orderNo });
});

// ---- my orders (needs login) ----
app.get("/api/orders", (req, res) => {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ ok: false, error: "Please log in to see your orders" });

  const rows = db.prepare(
    "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC"
  ).all(user.id);

  // items was stored as JSON text, turn it back into a real array
  const orders = rows.map((r) => ({ ...r, items: JSON.parse(r.items) }));
  res.json({ ok: true, orders });
});

/* ==================================================================
   ADMIN API  (staff panel)
   ================================================================== */

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body || {};
  if (password === ADMIN_PASSWORD) return res.json({ ok: true });
  return res.status(401).json({ ok: false, error: "Wrong admin password" });
});

// everything the admin dashboard needs in one request
app.get("/api/admin/data", adminAuth, (req, res) => {
  const orderRows = db.prepare("SELECT * FROM orders ORDER BY id DESC").all();
  const orders = orderRows.map((r) => ({ ...r, items: JSON.parse(r.items) }));

  const customers = db.prepare(
    "SELECT id, customer_id, name, email, phone, created_at FROM users ORDER BY id DESC"
  ).all();

  const totalOrders = orders.length;
  const pending = orders.filter((o) => o.status === "Pending").length;
  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.total), 0);

  res.json({
    ok: true,
    orders,
    customers,
    stats: { totalOrders, pending, revenue },
  });
});

// change an order status (Pending / Preparing / On the way / Delivered / Cancelled)
app.post("/api/admin/status", adminAuth, (req, res) => {
  const { id, status } = req.body || {};
  const allowed = ["Pending", "Preparing", "On the way", "Delivered", "Cancelled"];
  if (!id || !allowed.includes(status)) {
    return res.status(400).json({ ok: false, error: "Invalid status update" });
  }
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  res.json({ ok: true });
});

// remove an order (handy for testing / mistakes)
app.delete("/api/admin/order/:id", adminAuth, (req, res) => {
  db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

/* ------------------------------------------------------------------
   Start the server
   (On Vercel the platform runs the app for us, so we only listen
   when the file is started directly, like: node server.js)
------------------------------------------------------------------ */
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log("Spice Garden server running on http://localhost:" + PORT);
  });
}

// export so the app can also run on a hosting platform (Vercel)
module.exports = app;
