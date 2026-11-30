// ================= START LOGOUT =================

async function startLogout(){
    // Call backend logout to destroy session
    try {
        // call backend logout to destroy session cookie
        try { await fetch('/Expense_Tracker/backend/logout.php', { method: 'POST', credentials: 'same-origin' }); } catch(e) {}
    } catch (e) {
        // ignore network errors
    }

    // Hide box if present
    const box = document.getElementById("logoutBox");
    if (box) box.style.display = "none";

    // Show animation
    const animation = document.getElementById("animationContainer");
    if (animation) animation.classList.add("active");

    // Redirect
    setTimeout(()=>{ window.location.href = "login.html"; },3500);
}

// ================= CANCEL =================

function goBack(){
    window.location.href = "dashboard.html";
}

// expose for inline handlers
window.startLogout = startLogout;
window.goBack = goBack;