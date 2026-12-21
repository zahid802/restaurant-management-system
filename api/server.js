/* ==================================================================
   api/server.js - Vercel serverless entry point
   Vercel imports this small file for every request (that is what
   the rewrite in vercel.json points to), and we simply hand it the
   Express app that lives in the project root (server.js).
   Locally nothing changes: "npm start" still runs server.js.
   ================================================================== */

const app = require("../server");

module.exports = app;
