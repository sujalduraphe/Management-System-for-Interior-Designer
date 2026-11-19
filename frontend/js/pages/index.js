// "/" -> the right home page, or login
const user = Auth.user();
location.replace(Auth.token() && user ? Auth.homeFor(user) : "login.html");
