// ================= START LOGOUT =================

function startLogout(){

    // Hide box

    document.getElementById("logoutBox")
    .style.display = "none";

    // Show animation

    const animation =
    document.getElementById(
        "animationContainer"
    );

    animation.classList.add("active");

    // Redirect

    setTimeout(()=>{

        window.location.href =
        "login.html";

    },3500);

}

// ================= CANCEL =================

function goBack(){

    window.location.href =
    "dashboard.html";

}