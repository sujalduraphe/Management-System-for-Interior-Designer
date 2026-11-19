const form = $("#register-form");
const errorBox = $("#form-error");
const button = $("#submit-btn");
const f = form.elements; // form.name would be the form's own name, so use .elements

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (f.password.value !== f.confirmPassword.value) return showFormError(errorBox, "Passwords do not match");
  showFormError(errorBox, "");
  button.disabled = true;
  button.textContent = "Creating...";
  try {
    const res = await api.post("/auth/register", {
      name: f.name.value,
      email: f.email.value,
      phone: f.phone.value,
      password: f.password.value,
    });
    Auth.save(res.token, res.user);
    location.href = "dashboard.html";
  } catch (error) {
    showFormError(errorBox, error.message);
    button.disabled = false;
    button.textContent = "Register";
  }
});
