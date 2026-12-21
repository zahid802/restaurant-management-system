# Restaurant Management System

A complete restaurant ordering website - my Web Technologies project
for semester 4. Customers can register, log in, order food from the
menu and track their orders, and a staff panel manages all the orders.

Made by **Zahid Hussain**

## Live demo

The project is deployed on Vercel:

```
https://restaurant-management-system-zahid802.vercel.app
```

## What it can do

- Customers **register** (name, email, cell, password) and every account
  is stored in the database with its own customer ID (SG-1001, SG-1002, ...)
- Customers **log in and log out** (sessions with cookies)
- Customers pick dishes from the **menu**, the cart is saved in the
  browser (localStorage), and then they fill the order form:
  customer name, customer id, cell number, day, time, order detail,
  total amount and delivery address
- Every order is stored in the database and gets an order number
  (ORD-1001, ORD-1002, ...)
- **My Orders** page shows a logged in customer their own orders
- The **Staff Panel** (`admin.html`) is protected by a password and shows
  all orders + all registered customers. The staff can change the order
  status: Pending -> Preparing -> On the way -> Delivered (or Cancelled),
  and delete wrong orders

## Technology used

- HTML, CSS and plain JavaScript on the front end (no framework)
- Node.js + Express on the back end (`server.js`)
- SQLite database using the built-in `node:sqlite` module of Node.js,
  so the database needs **no installation at all**
- Node.js **22.13 or newer** is required (that is when `node:sqlite`
  started working without any special flag)

## How to run in VS Code

1. Open this project folder in VS Code
2. Open a terminal (Terminal -> New Terminal) and install the only
   dependency:

   ```
   npm install
   ```

3. Start the server:

   ```
   npm start
   ```

4. Open the site in your browser: http://localhost:3000

## How to test the whole flow

1. Open the site and click "Create an Account"
2. Register with your name, email, cell and a password (min 6 chars).
   You get a customer ID like SG-1001 (stored in the database)
3. Go to Menu, add 2-3 dishes, then open "My Order" (the cart)
4. Fill the delivery form (name, id, cell, day, time, address) and
   press "Place order". Note the order number (ORD-1001)
5. Open "My Orders" and see your order with status "Pending"
6. Open the Staff Panel (Admin page) and use the password:

   ```
   spice123
   ```

   Change the order status from Pending to Preparing -> On the way ->
   Delivered and refresh "My Orders" to see the status updated
7. Log out and log in again with the same email to prove the account
   is really stored in the database

## Folder structure

```
restaurant-system/
|-- server.js          Express server + all API routes + database
|-- package.json       project info (only dependency: express)
|-- README.md          this file
|-- tools/             small helper files (food photo links)
`-- public/
    |-- index.html     home page
    |-- menu.html      full menu with category filters
    |-- order.html     cart + order form (checkout)
    |-- register.html  create account
    |-- login.html     login
    |-- my-orders.html customer order tracking
    |-- admin.html     staff management panel
    |-- css/style.css  the whole design (hand written CSS)
    |-- js/            one small script per page + main.js
    `-- images/        food photos used on the site
```

## API routes (for the viva / demo)

```
POST   /api/register          create account (stores in users table)
POST   /api/login             login, sets session cookie
POST   /api/logout            delete session
GET    /api/me                who is logged in right now
POST   /api/orders            place an order (stores in orders table)
GET    /api/orders            my orders (needs login)
POST   /api/admin/login       staff password check
GET    /api/admin/data        all orders + customers + stats
POST   /api/admin/status      change order status
DELETE /api/admin/order/:id   remove an order
```

## Notes

- Passwords are hashed with SHA-256 before storing, so the real
  password is never saved in the database
- The session cookie is HttpOnly so JavaScript cannot read it
- If you want to reset the database, just delete `spicegarden.db`
  and restart the server - it creates a fresh one
- On Vercel the database file lives in the `/tmp` folder of the server
  function, because that is the only writable folder there. So the
  online demo data resets when the server restarts - locally the data
  is saved forever in `spicegarden.db`
