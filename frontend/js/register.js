// ================= REGISTER BUTTON =================

const registerBtn =
document.querySelector(".register-btn");

registerBtn.addEventListener("click", function(event){

    event.preventDefault();

    // ================= INPUT VALUES =================

    const username =
    document.querySelector('input[type="text"]').value.trim();

    const email =
    document.querySelector('input[type="email"]').value.trim();

    const passwords =
    document.querySelectorAll('input[type="password"]');

    const password =
    passwords[0].value.trim();

    const confirmPassword =
    passwords[1].value.trim();

    // ================= EMPTY VALIDATION =================

    if(
        username === "" ||
        email === "" ||
        password === "" ||
        confirmPassword === ""
    ){

        alert("Please fill all fields!");

        return;

    }

    // ================= USERNAME VALIDATION =================

    if(username.length < 3){

        alert("Username must be at least 3 characters!");

        return;

    }

    // ================= EMAIL VALIDATION =================

    if(
        !email.includes("@") ||
        !email.includes(".")
    ){

        alert("Please enter a valid email!");

        return;

    }

    // ================= PASSWORD VALIDATION =================

    if(password.length < 6){

        alert("Password must be at least 6 characters!");

        return;

    }

    // ================= PASSWORD MATCH =================

    if(password !== confirmPassword){

        alert("Passwords do not match!");

        return;

    }

    // ================= SUCCESS =================

    alert("Registration Successful!");

    // Redirect to login page

    window.location.href = "login.html";

});