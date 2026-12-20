/* ==================================================================
   login.js - login page
   Sends the form to POST /api/login. The server sets a session
   cookie, so the next pages know who we are.
   ================================================================== */

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.remove("show");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    loginError.textContent = "Please enter your email and password.";
    loginError.classList.add("show");
    return;
  }

  const btn = document.getElementById("loginBtn");
  btn.disabled = true;
  btn.textContent = "Logging in...";

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (data.ok) {
      window.location.href = "index.html";
    } else {
      loginError.textContent = data.error;
      loginError.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Log in";
    }
  } catch (err) {
    loginError.textContent = "Cannot reach the server. Is it running?";
    loginError.classList.add("show");
    btn.disabled = false;
    btn.textContent = "Log in";
  }
});
