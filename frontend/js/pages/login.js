// already logged in -> go home
if (Auth.token() && Auth.user()) location.replace(Auth.homeFor(Auth.user()));

const form = $("#login-form");
const errorBox = $("#form-error");
const button = $("#submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  showFormError(errorBox, "");
  button.disabled = true;
  button.textContent = "Logging in...";
  try {
    const res = await api.post("/auth/login", { email: form.elements.email.value, password: form.elements.password.value });
    Auth.save(res.token, res.user);
    location.href = Auth.homeFor(res.user);
  } catch (error) {
    showFormError(errorBox, error.message);
    button.disabled = false;
    button.textContent = "Log in";
  }
});
