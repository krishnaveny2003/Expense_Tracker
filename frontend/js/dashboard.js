(async function(){
    // helper: parse amounts robustly (strip commas/currency)
    function parseAmount(v){
        if (v === null || v === undefined) return 0;
        if (typeof v === 'number') return v;
        const s = String(v).replace(/[^0-9.-]/g,'');
        const n = parseFloat(s);
        return isNaN(n)?0:n;
    }

    // Fetch expenses and budgets and update dashboard totals to match transactions
    try {
        const [resExp, resBud, resSav] = await Promise.all([
            fetch('/Expense_Tracker/backend/get_expenses.php', { credentials: 'same-origin' }),
            fetch('/Expense_Tracker/backend/get_budgets.php', { credentials: 'same-origin' }),
            fetch('/Expense_Tracker/backend/get_income.php', { credentials: 'same-origin' })
        ]);

        const [dataExp, dataBud, dataSav] = await Promise.all([resExp.json(), resBud.json(), resSav.json()]);

        const expenses = (dataExp && dataExp.success) ? (dataExp.expenses || []) : [];
        const budgets = (dataBud && dataBud.success) ? (dataBud.budgets || {}) : {};
        const savings = (dataSav && dataSav.success) ? (dataSav.income || dataSav.savings || []) : [];
        // compute total expense (all) and total for current month
        let totalAll = 0;
        let highest = 0;
        let totalThisMonth = 0;
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = (now.getMonth()+1).toString().padStart(2,'0');

        expenses.forEach(e => {
            const amt = parseAmount(e.amount);
            totalAll += amt;
            if (amt > highest) highest = amt;
            if (e.date) {
                const parts = e.date.split('-');
                if (parts.length >= 2 && Number(parts[0]) === yyyy && parts[1] === mm) {
                    totalThisMonth += amt;
                }
            }
        });

        const totalEl = document.getElementById('dashboardTotalExpenses');
        // prefer server-provided aggregate total if available (avoids race conditions)
        const serverTotalExpense = (dataExp && typeof dataExp.total_expense !== 'undefined') ? parseAmount(dataExp.total_expense) : totalAll;
        if (totalEl) totalEl.textContent = 'LKR ' + serverTotalExpense.toLocaleString();

        const highestEl = document.getElementById('dashboardHighestExpense');
        if (highestEl) highestEl.textContent = 'LKR ' + highest.toLocaleString();

        const totalTransactionsEl = document.getElementById('dashboardTotalTransactions');
        if (totalTransactionsEl) totalTransactionsEl.textContent = expenses.length;

        // --- Savings/Income: compute total and update Total Income card ---
        const computedTotalSavings = savings.reduce((acc,s)=> acc + parseAmount(s.amount), 0);
        const serverTotalIncome = (dataSav && typeof dataSav.total_income !== 'undefined') ? parseAmount(dataSav.total_income) : computedTotalSavings;
        const totalSavingsEl = document.getElementById('dashboardTotalSavings');
        if (totalSavingsEl) totalSavingsEl.textContent = 'LKR ' + serverTotalIncome.toLocaleString();
        const savingsPctEl = document.getElementById('dashboardSavingsPct');
        if (savingsPctEl) savingsPctEl.textContent = (serverTotalIncome>0?'+':'') + '0%';
        const savingsSubtitle = document.getElementById('dashboardSavingsSubtitle');
        if (savingsSubtitle) savingsSubtitle.textContent = (serverTotalIncome>0) ? 'You earned LKR ' + serverTotalIncome.toLocaleString() + ' so far' : 'No income yet';

        // --- Net Balance: Total Income - Total Expense ---
        let netBalance = serverTotalIncome - serverTotalExpense;
        // fallback: if DOM totals exist and mismatch, compute from DOM text (handles other scripts altering shown totals)
        try{
            const incomeEl = document.getElementById('dashboardTotalSavings');
            const expenseEl = document.getElementById('dashboardTotalExpenses');
            const getText = (el) => el?.textContent || '';
            const updateNetFromDOM = () => {
                try {
                    const totalIncomeText = getText(incomeEl);
                    const totalExpenseText = getText(expenseEl);
                    const domIncome = parseAmount(totalIncomeText);
                    const domExpense = parseAmount(totalExpenseText);
                    if (!isNaN(domIncome) && !isNaN(domExpense)){
                        const domNet = domIncome - domExpense;
                        if (Math.abs(domNet - netBalance) > 0.01){
                            netBalance = domNet;
                            const netElLocal = document.getElementById('dashboardNetBalance');
                            const netSubtitleLocal = document.getElementById('dashboardNetBalanceSubtitle');
                            if (netElLocal) netElLocal.textContent = 'LKR ' + netBalance.toLocaleString();
                            if (netSubtitleLocal) netSubtitleLocal.textContent = (netBalance>=0) ? 'Positive balance' : 'Negative balance';
                        }
                    }
                } catch(e){/* ignore */}
            };
            // initial reconcile from DOM
            updateNetFromDOM();
            // Observe changes to totals (keeps net synchronized if other scripts update totals later)
            try {
                const observer = new MutationObserver(() => updateNetFromDOM());
                if (incomeEl) observer.observe(incomeEl, { childList: true, characterData: true, subtree: true });
                if (expenseEl) observer.observe(expenseEl, { childList: true, characterData: true, subtree: true });
            } catch(e) { /* ignore */ }
            // Final safety timeout
            setTimeout(updateNetFromDOM, 500);
        }catch(e){/* ignore */}

        const netEl = document.getElementById('dashboardNetBalance');
        const netSubtitle = document.getElementById('dashboardNetBalanceSubtitle');
        if (netEl) netEl.textContent = 'LKR ' + netBalance.toLocaleString();
        if (netSubtitle) netSubtitle.textContent = (netBalance>=0) ? 'Positive balance' : 'Negative balance';

        // Final safety: re-run DOM reconcile after a short delay (handles late updates)
        setTimeout(()=>{
            try { updateNetFromDOM(); } catch(e) { console.error('Net final reconcile failed', e); }
        }, 500);

        // compute total budget (sum of category budgets)
        let sumBudgets = 0;
        Object.keys(budgets).forEach(k => { sumBudgets += parseAmount(budgets[k]) || 0; });

        const budgetAmountEl = document.getElementById('dashboardMonthlyBudgetAmount');
        const budgetPctEl = document.getElementById('dashboardBudgetPct');
        if (budgetAmountEl) budgetAmountEl.textContent = 'LKR ' + sumBudgets.toLocaleString();

        // percentage used of budgets
        let pct = 0;
        if (sumBudgets > 0) pct = Math.round((totalThisMonth / sumBudgets) * 100);
        if (budgetPctEl) {
            budgetPctEl.textContent = pct + '%';
            // adjust color classes
            budgetPctEl.classList.remove('green','blue','red');
            if (pct >= 100) budgetPctEl.classList.add('red');
            else if (pct >= 80) budgetPctEl.classList.add('blue');
            else budgetPctEl.classList.add('green');
        }

        // build per-category totals for current month
        const categoryTotals = {};
        expenses.forEach(e => {
            if (!e.category || !e.date) return;
            const parts = e.date.split('-');
            if (parts.length < 2) return;
            if (Number(parts[0]) === yyyy && parts[1] === mm) {
                const k = e.category;
                categoryTotals[k] = (categoryTotals[k] || 0) + parseAmount(e.amount);
            }
        });

        // Render recent transactions (latest 3 by date then id)
        try {
            const tbody = document.getElementById('dashboardRecentTbody');
            if (tbody) {
                const sorted = expenses.slice().sort((a,b)=>{
                    const da = a.date || a.created_at || '';
                    const db = b.date || b.created_at || '';
                    if (da === db) return (b.id||0) - (a.id||0);
                    return new Date(db) - new Date(da);
                });
                const recent = sorted.slice(0,3);
                tbody.innerHTML = '';
                recent.forEach(r => {
                    const cat = (r.category || 'Other').trim();
                    const miniClass = (function(c){
                        const s = (c||'').toLowerCase();
                        if (s.includes('food')) return 'food';
                        if (s.includes('transport')) return 'travel';
                        if (s.includes('shop')) return 'shopping';
                        if (s.includes('bill') || s.includes('util')) return 'bills';
                        if (s.includes('educ')) return 'education';
                        if (s.includes('health') || s.includes('med')) return 'health';
                        if (s.includes('ent') || s.includes('fun')) return 'entertainment';
                        if (s.includes('saving')) return 'savings';
                        return 'other';
                    })(cat);

                    const dateStr = r.date ? new Date(r.date).toLocaleDateString(undefined, { day:'2-digit', month:'short', year:'numeric' }) : '';
                    const amountStr = 'LKR ' + (Number(r.amount)||0).toLocaleString();
                    const statusHtml = '<span class="status completed">Completed</span>';

                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>
                            <div class="table-category">
                                <div class="mini-icon ${miniClass}"><i class="fa-solid fa-wallet"></i></div>
                                ${cat}
                            </div>
                        </td>
                        <td>${dateStr}</td>
                        <td>${amountStr}</td>
                        <td>${statusHtml}</td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (e) { console.error('Failed render recent', e); }

        // render budget alerts on dashboard
        try {
            const alertsContainer = document.getElementById('dashboardBudgetAlerts');
            if (alertsContainer) {
                alertsContainer.innerHTML = '';
                // prepare alerts array
                const alerts = [];
                Object.keys(budgets).forEach(cat => {
                    const b = Number(budgets[cat]) || 0;
                    if (!b) return;
                    const total = Number(categoryTotals[cat] || 0);
                    const percent = Math.round((total / b) * 100);
                    if (percent >= 80) alerts.push({ category: cat, total, b, percent });
                });
                if (alerts.length > 0) {
                    // fetch dismissed alerts
                    const monthStr = `${yyyy}-${mm}`;
                    const resDismiss = await fetch(`/Expense_Tracker/backend/get_dismissed_alerts.php?month=${monthStr}`, { credentials: 'same-origin' });
                    const jd = await resDismiss.json();
                    const dismissed = (jd && jd.success && Array.isArray(jd.dismissed)) ? jd.dismissed : [];
                    alerts.filter(a => !dismissed.includes(a.category)).sort((a,b)=>b.percent-a.percent).forEach(a => {
                        const div = document.createElement('div');
                        div.className = 'dashboard-budget-alert ' + (a.percent >= 100 ? 'exceeded' : 'warning');
                        div.innerHTML = `
                            <div class="left">
                                <span class="dot"></span>
                                <div>
                                    <div class="text">${a.category}</div>
                                    <div class="meta">${a.percent}% used — LKR ${a.total.toFixed(2)} / LKR ${a.b.toFixed(2)}</div>
                                </div>
                            </div>
                            <button class="dismiss">&times;</button>
                        `;
                        const btn = div.querySelector('.dismiss');
                        btn.addEventListener('click', async ()=>{
                            try {
                                const r = await fetch('/Expense_Tracker/backend/dismiss_budget_alert.php', {
                                    method: 'POST',
                                    credentials: 'same-origin',
                                    headers: {'Content-Type':'application/json'},
                                    body: JSON.stringify({ category: a.category, month: monthStr })
                                });
                                const jr = await r.json();
                                if (jr && jr.success) div.remove();
                                else { console.error('Dismiss failed', jr); alert('Failed to persist dismissal'); }
                            } catch (err) { console.error('Dismiss failed', err); alert('Network error'); }
                        });
                        alertsContainer.appendChild(div);
                    });
                }
            }
        } catch (e) { console.error('Failed render dashboard alerts', e); }

    } catch (e) {
        console.error('Failed to load dashboard data', e);
    }
})();