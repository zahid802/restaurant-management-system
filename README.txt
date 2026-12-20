==================================================================
 SPICE GARDEN - RESTAURANT ORDER MANAGEMENT SYSTEM
 Web Technologies - Semester 4 Project
 Made by: Zahid Hussain
==================================================================

WHAT IS THIS?
-------------
A complete restaurant ordering website:
- Customers can REGISTER (name, email, cell, password) and every
  account is stored in the database with its own customer ID
  (SG-1001, SG-1002, ...).
- Customers can LOG IN and LOG OUT (sessions with cookies).
- Customers pick dishes from the menu, the cart is saved in the
  browser (localStorage), and then they fill the order form:
  customer name, customer id, cell number, day, time,
  order detail, total amount and delivery address.
- Every order is stored in the database and gets an order
  number (ORD-1001, ORD-1002, ...).
- "My Orders" page shows the logged in customer their own orders.
- The STAFF PANEL (admin.html) is protected by a password and
  shows all orders + all registered customers. The staff can
  change the order status: Pending -> Preparing -> On the way ->
  Delivered (or Cancelled), and delete wrong orders.

TECHNOLOGY USED
---------------
- HTML, CSS and plain JavaScript on the front end (no framework)
- Node.js + Express on the back end (server.js)
- SQLite database using the built-in "node:sqlite" module of
  Node.js, so the database needs NO installation at all
- Data is stored in the file spicegarden.db (created automatically)

HOW TO RUN (2 steps)
--------------------
1. Open this folder in VS Code, open a terminal and install the
   only dependency:

        npm install

2. Start the server:

        npm start
   (or: node server.js)

   Then open the site in your browser:

        http://localhost:3000

HOW TO TEST THE WHOLE FLOW
--------------------------
1. Open http://localhost:3000 and click "Create an Account".
2. Register with your name, email, cell and a password (min 6).
   You will get a customer ID like SG-1001 (stored in database).
3. Go to Menu, add 2-3 dishes, then go to "My Order" (cart).
4. Fill the delivery form (name, id, cell, day, time, address)
   and press "Place order". Note the order number (ORD-1001).
5. Go to "My Orders" and see your order with status "Pending".
6. Open the Staff Panel (Admin page) and use the password:

        spice123

   You will see your order in the table. Change its status from
   "Pending" to "Preparing" then "On the way" then "Delivered"
   and refresh "My Orders" to see the status updated.
7. Log out, log in again with the same email to prove the
   account is really stored in the database.

FOLDER STRUCTURE
----------------
restaurant-system/
|-- server.js          -> Express server + all API routes + database
|-- package.json       -> project info (only dependency: express)
|-- spicegarden.db     -> SQLite database (created on first run)
|-- README.txt         -> this file
`-- public/
    |-- index.html     -> home page
    |-- menu.html      -> full menu with category filters
    |-- order.html     -> cart + order form (checkout)
    |-- register.html  -> create account
    |-- login.html     -> login
    |-- my-orders.html -> customer order tracking
    |-- admin.html     -> staff management panel
    |-- css/style.css  -> the whole design (hand written CSS)
    |-- js/            -> one small script per page + main.js
    `-- images/        -> food photos used on the site

API ROUTES (for the viva / demo)
--------------------------------
POST  /api/register       create account (stores in users table)
POST  /api/login          login, sets session cookie
POST  /api/logout         delete session
GET   /api/me             who is logged in right now
POST  /api/orders         place an order (stores in orders table)
GET   /api/orders         my orders (needs login)
POST  /api/admin/login    staff password check
GET   /api/admin/data     all orders + customers + stats
POST  /api/admin/status   change order status
DELETE /api/admin/order/:id  remove an order

NOTES
-----
- Passwords are hashed with SHA-256 before storing, so the real
  password is never saved in the database.
- The session cookie is HttpOnly so JavaScript cannot read it.
- If you want to reset the database, just delete spicegarden.db
  and restart the server - it creates a fresh one.
