function toggleDark() {

    document.body.classList.toggle('dark');

    const icon = document.getElementById('darkIcon');

    if(document.body.classList.contains('dark')){

        icon.className = 'fa-solid fa-sun';

        localStorage.setItem('theme','dark');

    }else{

        icon.className = 'fa-solid fa-moon';

        localStorage.setItem('theme','light');
    }
}

/* ===== LOAD SAVED THEME ===== */

window.onload = function(){

    const savedTheme = localStorage.getItem('theme');

    if(savedTheme === 'dark'){

        document.body.classList.add('dark');

        document.getElementById('darkIcon')
        .className = 'fa-solid fa-sun';
    }
}

/* ===== NOTIFICATION PANEL ===== */

function toggleNotif(){

    const panel = document.getElementById('notif-panel');

    panel.classList.toggle('open');
}

/* ===== CLOSE NOTIFICATION ===== */

document.addEventListener('click', function(e){

    const wrapper = document.querySelector('.notif-wrapper');

    if(!wrapper.contains(e.target)){

        document.getElementById('notif-panel')
        .classList.remove('open');
    }
});