// Dynamic charts: load expenses from backend and render charts representing real data
(async function(){
    function lastNMonthsLabels(n){
        const labels = [];
        const now = new Date();
        for(let i = n-1; i >= 0; --i){
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            labels.push(d.toLocaleString(undefined, { month: 'short' }));
        }
        return labels;
    }

    function zeroArray(n){ return Array.from({length:n}, ()=>0); }

    function canonicalCategory(raw){
        if (!raw) return 'Other';
        const s = raw.trim().toLowerCase();
        if (s === '') return 'Other';
        const map = {
            'food': 'Food', 'meals': 'Food', 'eat': 'Food',
            'transport': 'Transportation', 'transportation': 'Transportation', 'travel': 'Transportation',
            'shopping': 'Shopping', 'shop': 'Shopping',
            'bills': 'Bills', 'utilities': 'Bills',
            'education': 'Education',
            'health': 'Health', 'medical': 'Health',
            'entertainment': 'Entertainment', 'fun': 'Entertainment',
            'income': 'Income'
        };
        return map[s] || raw.charAt(0).toUpperCase() + raw.slice(1);
    }

    // Fetch expenses and savings
    let expenses = [];
    let savings = [];
    try {
        const t = Date.now();
        const [resExp, resSav] = await Promise.all([
            fetch('/Expense_Tracker/backend/get_expenses.php?t='+t, { credentials: 'same-origin', cache: 'no-store' }),
                        fetch('/Expense_Tracker/backend/get_income.php?t='+t, { credentials: 'same-origin', cache: 'no-store' })
        ]);
        const [dataExp, dataSav] = await Promise.all([resExp.json().catch(()=>({success:false})), resSav.json().catch(()=>({success:false}))]);
        if (dataExp && dataExp.success) expenses = dataExp.expenses || [];
        if (dataSav && dataSav.success) savings = dataSav.income || [];
        else console.debug('No income returned for charts or not authenticated', dataSav);
    } catch (e) {
        console.error('Failed to load expenses or savings for charts', e);
    }

    // Prepare last 6 months data
    const months = 6;
    const labels = lastNMonthsLabels(months);
    const monthTotals = zeroArray(months);
    const monthSavingsTotals = zeroArray(months);

    const categoryTotals = {}; // {category: total}

    const now = new Date();
    expenses.forEach(e => {
        const amt = Number(e.amount) || 0;
        // date expected YYYY-MM-DD
        if (e.date) {
            const parts = e.date.split('-');
            if (parts.length >= 2){
                const y = parseInt(parts[0],10);
                const m = parseInt(parts[1],10) - 1; // 0-based
                const diffMonths = (now.getFullYear() - y)*12 + (now.getMonth() - m);
                if (diffMonths >=0 && diffMonths < months){
                    monthTotals[months - 1 - diffMonths] += amt; // align so labels[0] is oldest
                }
            }
        }
        const cat = canonicalCategory(e.category);
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
    });

    // accumulate savings per month
    savings.forEach(s => {
        const amt = Number(s.amount) || 0;
        if (s.date) {
            const parts = s.date.split('-');
            if (parts.length >= 2){
                const y = parseInt(parts[0],10);
                const m = parseInt(parts[1],10) - 1;
                const diffMonths = (now.getFullYear() - y)*12 + (now.getMonth() - m);
                if (diffMonths >=0 && diffMonths < months){
                    monthSavingsTotals[months - 1 - diffMonths] += amt;
                }
            }
        }
    });

    // Render Expense vs Savings Line Chart
    const expenseCanvas = document.getElementById('expenseChart');
    if (expenseCanvas){
        new Chart(expenseCanvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Expenses',
                        data: monthTotals,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239,68,68,0.08)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3,
                        pointBackgroundColor: '#ef4444',
                        pointRadius: 4
                    },
                    {
                        label: 'Income',
                        data: monthSavingsTotals,
                        borderColor: '#16a34a',
                        backgroundColor: 'rgba(16,163,74,0.08)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 3,
                        pointBackgroundColor: '#16a34a',
                        pointRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'top' } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

    // Render Category Pie/Doughnut with normalization and grouping
    const pieCanvas = document.getElementById('pieChart');
    if (pieCanvas){
        // canonical categories order and colors
        const colorMap = {
            'Food': '#f97316',
            'Transportation': '#06b6d4',
            'Shopping': '#8b5cf6',
            'Bills': '#10b981',
            'Education': '#3b82f6',
            'Health': '#059669',
            'Entertainment': '#ef4444',
            'Income': '#16a34a',
            'Other': '#64748b'
        };

        // sort categories by value desc
        let entries = Object.entries(categoryTotals);
        entries.sort((a,b)=> b[1]-a[1]);

        // group small categories into 'Other' if many
        const maxSlices = 8;
        if (entries.length > maxSlices){
            const top = entries.slice(0, maxSlices-1);
            const rest = entries.slice(maxSlices-1);
            const restSum = rest.reduce((s,kv)=> s + kv[1], 0);
            entries = top.concat([['Other', restSum]]);
        }

        const cats = entries.map(e=> e[0]);
        const values = entries.map(e=> e[1]);
        const colors = cats.map(c => colorMap[c] || '#9ca3af');

        new Chart(pieCanvas, {
            type: 'doughnut',
            data: { labels: cats, datasets: [{ data: values, backgroundColor: colors, borderWidth: 0 }] },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    tooltip: { callbacks: {
                        label: function(context){
                            const v = context.parsed || 0;
                            const total = values.reduce((a,b)=>a+b,0) || 1;
                            const pct = ((v/total)*100).toFixed(1);
                            return context.label + ': LKR ' + v.toLocaleString() + ' (' + pct + '%)';
                        }
                    }}
                },
                cutout: '65%'
            }
        });
    }
})();
