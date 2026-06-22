(async function(){
    // authFetch: use session cookies (credentials: 'same-origin') consistently
    async function authFetch(url, opts){
        opts = opts || {};
        if (!opts.credentials) opts.credentials = 'same-origin';
        return fetch(url, opts);
    }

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
        const res = await authFetch('/Expense_Tracker/backend/check_auth.php');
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

        // Navigation mapping for menu items (used by delegated menu click handler)
        let navMap = {
            'dashboard': 'dashboard.html',
            'add expense': 'add-expenses.html',
            'add-expense': 'add-expenses.html',
            'transactions': 'transactions.html',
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

        // Attach logout handlers and navigation via event delegation on the menu
        const menu = document.querySelector('.menu');
        if (menu) {
            menu.addEventListener('click', (ev) => {
                const li = ev.target.closest('li');
                if (!li) return;
                const span = li.querySelector('span');
                const label = (span ? span.textContent : li.textContent || '').trim().toLowerCase();
                if (!label) return;
                // If logout label clicked, go to confirmation page
                if (label.includes('logout')) {
                    ev.preventDefault();
                    window.location.href = '/Expense_Tracker/frontend/html/logout.html';
                    return;
                }
                // If a mapped nav item, navigate
                if (navMap[label]) {
                    ev.preventDefault();
                    window.location.href = '/Expense_Tracker/frontend/html/' + navMap[label];
                }
            });
        }

        // Also ensure any explicit logout buttons (e.g., on other pages) link to the confirmation page
        document.querySelectorAll('.logout-btn').forEach(btn => {
            btn.addEventListener('click', (ev) => { ev.preventDefault(); window.location.href = '/Expense_Tracker/frontend/html/logout.html'; });
        });

        // Set active menu item based on current page (make Add Expense/Add Income highlight Transactions)
        function setActiveMenuByLabel(label){
            try{
                const items = Array.from(document.querySelectorAll('.menu li'));
                items.forEach(li => {
                    const span = li.querySelector('span');
                    const text = (span ? span.textContent : li.textContent || '').trim().toLowerCase();
                    // fuzzy match: match if menu label contains the target or is contained by it
                    if ((text && label && (text.includes(label) || label.includes(text)))) li.classList.add('active'); else li.classList.remove('active');
                });
            }catch(e){/* ignore */}
        }
        try{
            const path = window.location.pathname.toLowerCase();
            const search = window.location.search.toLowerCase();
            const hash = window.location.hash.toLowerCase();
            // Consider expense/income pages as part of Transactions
            if (path.includes('transactions') || path.includes('add-expense') || path.includes('add-expenses') || path.includes('/income') || path.includes('income.html') || search.includes('tab=income') || hash.includes('income')){
                setActiveMenuByLabel('transactions');
            } else if (path.includes('dashboard') || path.endsWith('/expense_tracker/') || path.endsWith('/expense_tracker')){
                setActiveMenuByLabel('dashboard');
            } else if (path.includes('report')){
                setActiveMenuByLabel('reports');
            } else if (path.includes('admin-dashboard') || path.includes('admin-users')){
                // admin menu labels are 'admin dashboard' and 'admin users'
                if (path.includes('admin-users')) setActiveMenuByLabel('admin users'); else setActiveMenuByLabel('admin dashboard');
            }
        }catch(e){/* ignore */}

        // Immediate highlight when interacting with expense/income buttons (before navigation)
        try{
            const ensureTransactionsActive = () => setActiveMenuByLabel('transactions');
            // use event delegation for pointerdown/touchstart to ensure visual feedback immediately
            document.addEventListener('pointerdown', function(e){
                try{
                    const btn = e.target.closest && e.target.closest('#btnAddExpense, #btnIncome');
                    if (btn) ensureTransactionsActive();
                }catch(err){}
            }, { passive: true });
            // fallback for older touch events
            document.addEventListener('touchstart', function(e){
                try{
                    const btn = e.target.closest && e.target.closest('#btnAddExpense, #btnIncome');
                    if (btn) ensureTransactionsActive();
                }catch(err){}
            }, { passive: true });
            // also handle click as a last resort
            document.addEventListener('click', function(e){
                try{
                    const btn = e.target.closest && e.target.closest('#btnAddExpense, #btnIncome');
                    if (btn) ensureTransactionsActive();
                }catch(err){}
            });
        }catch(e){/* ignore */}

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

    // expose helpers globally for other scripts
    try { window.authFetch = authFetch; window.doLogout = doLogout; } catch(e) {}
})();
