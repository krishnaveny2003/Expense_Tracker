// ================= REGISTER BUTTON =================

const registerBtn = document.querySelector(".register-btn");

registerBtn.addEventListener("click", async function(event){
    event.preventDefault();

    const username = document.querySelector('input[type="text"]').value.trim();
    const email = document.querySelector('input[type="email"]').value.trim();
    const passwords = document.querySelectorAll('input[type="password"]');
    const password = passwords[0].value.trim();
    const confirmPassword = passwords[1].value.trim();

    if(username === "" || email === "" || password === "" || confirmPassword === ""){
        alert("Please fill all fields!");
        return;
    }

    if(username.length < 3){
        alert("Username must be at least 3 characters!");
        return;
    }

    if(!email.includes("@") || !email.includes(".")){
        alert("Please enter a valid email!");
        return;
    }

    if(password.length < 6){
        alert("Password must be at least 6 characters!");
        return;
    }

    if(password !== confirmPassword){
        alert("Passwords do not match!");
        return;
    }

    try {
        const res = await fetch('/Expense_Tracker/backend/register.php', {
            method: 'POST',
                    credentials: 'same-origin',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username, email, password })
                        });
        const data = await res.json();
        if(data.success){
            alert('Registration Successful!');
            window.location.href = 'login.html';
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (err) {
        console.error(err);
        alert('Network error');
    }
});