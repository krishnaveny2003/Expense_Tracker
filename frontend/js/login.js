// ================= LOGIN BUTTON =================

const loginBtn = document.querySelector(".login-btn");

loginBtn.addEventListener("click", async function(event){
    event.preventDefault();

    const email = document.querySelector('input[type="email"]').value.trim();
    const password = document.querySelector('input[type="password"]').value.trim();

    if(email === "" || password === ""){
        alert("Please fill all fields!");
        return;
    }

    if(!email.includes("@") || !email.includes(".")){
        alert("Enter a valid email address!");
        return;
    }

    try {
        const res = await fetch('/Expense_Tracker/backend/login.php', {
            method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
        const data = await res.json();
        if(data.success){
            // Redirect based on role
            const role = data.user && data.user.role ? data.user.role : 'user';
            if (role === 'admin') {
                window.location.href = '/Expense_Tracker/frontend/html/admin-users.html';
            } else {
                window.location.href = '/Expense_Tracker/frontend/html/dashboard.html';
            }
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (err) {
        console.error(err);
        alert('Network error');
    }
});