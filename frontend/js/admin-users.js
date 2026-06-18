(async function(){
    // ensure auth.js ran and set window.currentUser
    async function fetchUsers(){
        try{
            const res = await fetch('/Expense_Tracker/backend/list_users.php', { credentials: 'same-origin' });
            const data = await res.json();
            if (!data.success) {
                alert('Failed to load users: ' + (data.error || 'unknown'));
                return [];
            }
            return data.users || [];
        } catch (e) {
            console.error(e); alert('Network error while loading users');
            return [];
        }
    }

    function render(users){
        const tbody = document.getElementById('adminUsersTbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        users.forEach(u => {
            const tr = document.createElement('tr');
            const isSelf = window.currentUser && (window.currentUser.id == u.id);
            tr.innerHTML = `
                <td>${u.id}</td>
                <td>${(u.username||'').replace(/</g,'&lt;')}</td>
                <td>${(u.email||'').replace(/</g,'&lt;')}</td>
                <td>${(u.role||'user')}</td>
                <td>${(u.created_at||'')}</td>
                <td></td>
            `;
            const actionsTd = tr.querySelector('td:last-child');
            // Promote / Demote button
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.textContent = (u.role === 'admin') ? 'Demote' : 'Promote';
            btn.disabled = isSelf; // avoid changing own role
            btn.addEventListener('click', async ()=>{
                if (!confirm((u.role === 'admin' ? 'Demote' : 'Promote') + ' user ' + u.email + '?')) return;
                try{
                    const payload = { user_id: u.id, make_admin: (u.role === 'admin' ? false : true) };
                    const r = await fetch('/Expense_Tracker/backend/promote_user.php', { method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
                    const jr = await r.json();
                    if (jr && jr.success){
                        // update UI
                        u.role = jr.role;
                        render(users);
                        alert('User role updated');
                    } else {
                        alert('Failed to update role: ' + (jr && jr.error ? jr.error : 'unknown'));
                    }
                } catch(err){ console.error(err); alert('Network error'); }
            });

            actionsTd.appendChild(btn);

            tbody.appendChild(tr);
        });
    }

    const users = await fetchUsers();
    render(users);
})();