// ================= LOGIN BUTTON =================

const loginBtn = document.querySelector(".login-btn");

loginBtn.addEventListener("click", function(event){

    event.preventDefault();

    const email =
    document.querySelector('input[type="email"]').value;

    const password =
    document.querySelector('input[type="password"]').value;

    // ================= VALIDATION =================

    if(email === "" || password === ""){

        alert("Please fill all fields!");

        return;

    }

    // ================= EMAIL CHECK =================

    if(!email.includes("@") || !email.includes(".")){

        alert("Enter a valid email address!");

        return;

    }

    // ================= SUCCESS =================

    alert("Login Successful!");

    // Redirect page

    window.location.href = "../pages/dashboard.html";

});