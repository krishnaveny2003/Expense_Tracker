(async function(){
    // Checks session via backend; redirects to login if not authenticated
    async function doLogout(){
        try {
            await fetch('/Expense_Tracker/backend/logout.php', { method: 'POST', credentials: 'same-origin' });
        } catch (e) {
            // ignore
        }
        window.location.href = 'login.html';
    }

    try {
        const res = await fetch('/Expense_Tracker/backend/check_auth.php', { credentials: 'same-origin' });
        const data = await res.json();
        if(!data.success){
            // Not authenticated — redirect to login
            window.location.href = 'login.html';
            return;
        }
        // Expose user info globally
        window.currentUser = data.user;

        // If admin, inject Admin Dashboard and Manage Users menu items
        try {
            if (data.user && data.user.role === 'admin') {
                const menu = document.querySelector('.menu');
                if (menu) {
                    const items = Array.from(menu.querySelectorAll('li'));
                    const logoutIdx = items.findIndex(li => ((li.textContent||'').toLowerCase().includes('logout')));

                    const adminDashLi = document.createElement('li');
                    adminDashLi.innerHTML = '<i class="fa-solid fa-chart-line"></i><span>Admin Dashboard</span>';

                    const adminUsersLi = document.createElement('li');
                    adminUsersLi.innerHTML = '<i class="fa-solid fa-users"></i><span>Admin Users</span>';

                    if (logoutIdx >= 0) {
                        menu.insertBefore(adminUsersLi, items[logoutIdx]);
                        menu.insertBefore(adminDashLi, adminUsersLi);
                    } else {
                        menu.appendChild(adminDashLi);
                        menu.appendChild(adminUsersLi);
                    }
                }
            }
        } catch(e) { /* ignore */ }

        // Populate username in UI if element exists
        try {
            const nameEls = document.querySelectorAll('#username');
            nameEls.forEach(el => { el.textContent = data.user.username; });
            // Some pages use a plain h4 inside .user-profile
            const alt = document.querySelectorAll('.user-profile h4');
            alt.forEach(el => { el.textContent = data.user.username; });
        } catch (e) { /* ignore DOM issues */ }

        // Attach logout handlers
        document.querySelectorAll('.logout-btn').forEach(btn => {
            btn.addEventListener('click', (ev) => { ev.preventDefault(); doLogout(); });
        });

        document.querySelectorAll('.menu li').forEach(li => {
            const text = (li.textContent || '').trim().toLowerCase();
            if (text.includes('logout')) {
                li.style.cursor = 'pointer';
                li.addEventListener('click', (ev) => { ev.preventDefault(); doLogout(); });
            }
        });

        // Navigation mapping for menu items
        let navMap = {
            'dashboard': 'dashboard.html',
            'add expense': 'add-expenses.html',
            'add-expense': 'add-expenses.html',
            'transactions': 'transactions.html',
            'reports': 'report.html',
            'reports': 'report.html',
            'income': 'income.html',
            'profile': 'profile.html'
                    };
        // expose admin nav when appropriate
        if (data.user && data.user.role === 'admin') {
            navMap['admin dashboard'] = 'admin-dashboard.html';
            navMap['admin users'] = 'admin-users.html';
            navMap['admin'] = 'admin-dashboard.html'; // legacy single "Admin" label -> dashboard
        }

        document.querySelectorAll('.menu li').forEach(li => {
            const span = li.querySelector('span');
            const label = (span ? span.textContent : li.textContent || '').trim().toLowerCase();
            if (navMap[label]) {
                li.style.cursor = 'pointer';
                li.addEventListener('click', (ev) => {
                    ev.preventDefault();
                    window.location.href = '/Expense_Tracker/frontend/html/' + navMap[label];
                });
            }
        });

        // Dashboard top search -> redirect to transactions with query
        try {
            const path = window.location.pathname.toLowerCase();
            if (path.includes('frontend/html/dashboard.html') || path.endsWith('/expense_tracker/') || path.endsWith('/expense_tracker')) {
                const topSearch = document.querySelector('.top-center .search-box input') || document.querySelector('.search-box input');
                if (topSearch) {
                    topSearch.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            const q = topSearch.value.trim();
                            window.location.href = '/Expense_Tracker/frontend/html/transactions.html' + (q ? ('?q=' + encodeURIComponent(q)) : '');
                        }
                    });
                    // Also handle search button if exists
                    const parent = topSearch.closest('.search-box');
                    if (parent) {
                        parent.addEventListener('click', (e)=>{
                            // noop
                        });
                    }
                }
            }
        } catch (e) { /* ignore */ }

    } catch (err) {
        console.error('Auth check failed', err);
        // On network failure, redirect to login to be safe
        window.location.href = 'login.html';
    }
})();