function login() {
    const family = document.getElementById("familyName").value.trim();
    const pass = document.getElementById("password").value.trim();
    const msg = document.getElementById("loginMsg");

    // Temporary until we connect Huawei DB
    const correctFamily = "family";
    const correctPass = "password";

    if (family === correctFamily && pass === correctPass) {
        localStorage.setItem("loggedIn", "yes");
        window.location.href = "index.html"; // redirect to main app
    } else {
        msg.innerText = "Incorrect family name or password.";
        msg.style.color = "red";
    }
}
