(async function(){
    async function fetchStats(){
        try{
            const res = await fetch('/Expense_Tracker/backend/admin_stats.php', { credentials: 'same-origin' });
            const data = await res.json();
            return data;
        } catch (e){ console.error('Failed to fetch stats', e); return { success:false, error: e.message }; }
    }

    function formatCurrency(n){ return 'LKR ' + (Number(n)||0).toLocaleString(); }

    async function load(){
        const d = await fetchStats();
        if (!d.success) { alert('Failed to load admin stats: ' + (d.error || 'unknown')); return; }
        document.getElementById('statTotalUsers').textContent = d.total_users;
        document.getElementById('statTotalTransactions').textContent = d.total_transactions;
        document.getElementById('statTotalBudgets').textContent = d.total_budgets;
        document.getElementById('statTotalIncome').textContent = formatCurrency(d.total_income_amount);
        document.getElementById('statTotalExpenses').textContent = formatCurrency(d.total_expense_amount);
        document.getElementById('statRowsBreakdown').textContent = 'Income: ' + (d.total_income_rows || 0) + ' | Expenses: ' + (d.total_expense_rows || 0);
    }

    document.getElementById('refreshStats')?.addEventListener('click', ()=>{ load(); });

    // initial
    load();
})();