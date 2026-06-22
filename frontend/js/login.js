// ================= LOGIN BUTTON =================

const loginBtn = document.querySelector(".login-btn");
const emailInput = document.querySelector('input[type="email"]');
const passwordInput = document.getElementById('password');
const showPasswordCheckbox = document.getElementById('showPassword');
const rememberCheckbox = document.getElementById('rememberMe');

if (showPasswordCheckbox) {
    showPasswordCheckbox.addEventListener('change', () => {
        passwordInput.type = showPasswordCheckbox.checked ? 'text' : 'password';
    });
}

loginBtn.addEventListener("click", async function(event){
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const remember = rememberCheckbox ? rememberCheckbox.checked : false;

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
            body: JSON.stringify({ email, password, remember })
        });
        const data = await res.json();
        if(data.success){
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