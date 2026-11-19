(async () => {
  // shared by staff and the client portal
  const user = await initPage();
  const profile = $("#profile-form").elements;
  const passwords = $("#password-form").elements;

  $("#profile-subtitle").textContent = `${user.email}, ${user.role}`;
  profile.name.value = user.name;
  profile.phone.value = user.phone || "";
  profile.designation.value = user.designation || "";
  $("#designation-field").hidden = user.role === "client";

  $("#profile-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = { name: profile.name.value, phone: profile.phone.value };
    if (user.role !== "client") body.designation = profile.designation.value;
    try {
      const res = await api.put("/auth/profile", body);
      Auth.setUser(res.user);
      $(".topbar .user-name").textContent = res.user.name;
      toast("Profile updated");
    } catch (error) {
      toast(error.message, "error");
    }
  });

  $("#password-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api.put("/auth/change-password", {
        currentPassword: passwords.currentPassword.value,
        newPassword: passwords.newPassword.value,
      });
      e.target.reset();
      toast("Password changed");
    } catch (error) {
      toast(error.message, "error");
    }
  });
})();
