/* ==================================================================
   register.js - create account page
   Sends the form to POST /api/register, then the server logs us in
   right away and we go back to the home page.
   ================================================================== */

const registerForm = document.getElementById("registerForm");
const regError = document.getElementById("regError");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  regError.classList.remove("show");

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirm").value;

  // quick checks in the browser first
  if (!name || !email || !phone || !password) {
    regError.textContent = "Please fill every field.";
    regError.classList.add("show");
    return;
  }
  if (password.length < 6) {
    regError.textContent = "Password must be at least 6 characters.";
    regError.classList.add("show");
    return;
  }
  if (password !== confirm) {
    regError.textContent = "The two passwords do not match.";
    regError.classList.add("show");
    return;
  }

  const btn = document.getElementById("registerBtn");
  btn.disabled = true;
  btn.textContent = "Creating account...";

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, password }),
    });
    const data = await res.json();

    if (data.ok) {
      // keep the welcome message simple and clear
      alert("Welcome to Spice Garden, " + data.user.name + "!\nYour customer ID is " + data.user.customerId);
      window.location.href = "index.html";
    } else {
      regError.textContent = data.error;
      regError.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Sign up";
    }
  } catch (err) {
    regError.textContent = "Cannot reach the server. Is it running?";
    regError.classList.add("show");
    btn.disabled = false;
    btn.textContent = "Sign up";
  }
});
