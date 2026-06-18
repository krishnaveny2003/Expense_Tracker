/* report.js — populate reports with real data (expenses + savings) */

function lastNMonthsLabels(n){
    const labels = [];
    const now = new Date();
    for(let i = n-1; i >= 0; --i){
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleString(undefined, { month: 'short' }));
    }
    return labels;
}

function canonicalCategory(raw){
    if (!raw) return 'Other';
    const s = raw.trim().toLowerCase();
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
    return map[s] || (s.charAt(0).toUpperCase() + s.slice(1));
}

(async function(){
    const months = 6;
    const labels = lastNMonthsLabels(months);
    const monthExpenses = Array.from({length:months}, ()=>0);
    const monthSavings = Array.from({length:months}, ()=>0);
    const categoryTotals = {};

    try{
        const t = Date.now();
        const [resExp, resSav] = await Promise.all([
            fetch('/Expense_Tracker/backend/get_expenses.php?t='+t, { credentials: 'same-origin', cache: 'no-store' }),
            fetch('/Expense_Tracker/backend/get_income.php?t='+t, { credentials: 'same-origin', cache: 'no-store' })
        ]);
        const [dataExp, dataSav] = await Promise.all([resExp.json().catch(()=>({success:false})), resSav.json().catch(()=>({success:false}))]);
        const expenses = (dataExp && dataExp.success) ? dataExp.expenses || [] : [];
        const savings = (dataSav && dataSav.success) ? dataSav.income || [] : [];

        const now = new Date();
        // aggregate expenses
        expenses.forEach(e=>{
            const amt = Number(e.amount)||0;
            if (e.date){
                const parts = e.date.split('-');
                if (parts.length>=2){
                    const y = parseInt(parts[0],10);
                    const m = parseInt(parts[1],10)-1;
                    const diff = (now.getFullYear()-y)*12 + (now.getMonth()-m);
                    if (diff>=0 && diff<months){
                        monthExpenses[months-1-diff] += amt;
                    }
                }
            }
            const cat = canonicalCategory(e.category);
            categoryTotals[cat] = (categoryTotals[cat]||0) + amt;
        });

        // aggregate savings
        savings.forEach(s=>{
            const amt = Number(s.amount)||0;
            if (s.date){
                const parts = s.date.split('-');
                if (parts.length>=2){
                    const y = parseInt(parts[0],10);
                    const m = parseInt(parts[1],10)-1;
                    const diff = (now.getFullYear()-y)*12 + (now.getMonth()-m);
                    if (diff>=0 && diff<months){
                        monthSavings[months-1-diff] += amt;
                    }
                }
            }
        });

        // Main report chart (Expenses vs Savings)
        const mainCtx = document.getElementById('mainReportChart');
        if (mainCtx){
            new Chart(mainCtx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [
                        { label: 'Expenses', data: monthExpenses, borderColor:'#ef4444', backgroundColor:'rgba(239,68,68,0.08)', fill:true, tension:0.3, borderWidth:2 },
                        { label: 'Income', data: monthSavings, borderColor:'#16a34a', backgroundColor:'rgba(16,163,74,0.08)', fill:true, tension:0.3, borderWidth:2 }
                    ]
                },
                options: { responsive:true, plugins:{ legend:{ position:'top' } }, scales:{ y:{ beginAtZero:true } } }
            });
        }

        // Expense categories pie
        const pieCtx = document.getElementById('expensePieChart');
        if (pieCtx){
            const entries = Object.entries(categoryTotals).sort((a,b)=>b[1]-a[1]);
            const top = entries.slice(0,8);
            const cats = top.map(e=>e[0]);
            const vals = top.map(e=>e[1]);
            const colors = ['#f97316','#06b6d4','#8b5cf6','#10b981','#3b82f6','#059669','#ef4444','#64748b'];
            new Chart(pieCtx, {
                type: 'doughnut',
                data: { labels: cats, datasets: [{ data: vals, backgroundColor: colors.slice(0,cats.length), borderWidth: 0 }] },
                options: { responsive: true, cutout: '70%', plugins: { legend: { position: 'bottom' } } }
            });
        }

        // Savings growth chart (bar)
        const saveCtx = document.getElementById('savingChart');
        if (saveCtx){
            if (saveCtx._chart) saveCtx._chart.destroy();
            saveCtx._chart = new Chart(saveCtx, { type:'bar', data:{ labels:labels, datasets:[{ label:'Income', data:monthSavings, backgroundColor:'#16a34a', borderRadius:10 }] }, options:{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true } } } });
        }

        // Fill table rows
        const tbody = document.getElementById('reportTableTbody');
        if (tbody){
            tbody.innerHTML = '';
            for (let i=0;i<months;i++){
                const mLabel = labels[i];
                const exp = monthExpenses[i]||0;
                const sav = monthSavings[i]||0;
                const income = '-';
                // simple status heuristic
                let status = 'Low';
                let cls = 'warning';
                if (sav >= exp) { status = 'Good'; cls = 'positive'; }
                else if (sav >= exp*0.5) { status = 'Average'; cls = 'average'; }
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${mLabel}</td>
                    <td>${income}</td>
                    <td>LKR ${exp.toLocaleString()}</td>
                    <td>LKR ${sav.toLocaleString()}</td>
                    <td><span class="status ${cls}">${status}</span></td>
                `;
                tbody.appendChild(row);
            }
        }

        // Insights boxes - simple textual insights
        const insights = document.querySelectorAll('.insight-box p');
        if (insights && insights.length>=3){
            // percent change savings last month vs prev
            const lastSav = monthSavings[months-1]||0;
            const prevSav = monthSavings[months-2]||0;
            let pct = 0;
            if (prevSav>0) pct = Math.round(((lastSav - prevSav)/Math.abs(prevSav))*100);
            insights[0].textContent = `Your income changed by ${prevSav>0 ? (pct + '%') : '—'} compared to previous month.`;
            // top expense category
            const topCatEntry = Object.entries(categoryTotals).sort((a,b)=>b[1]-a[1])[0];
            insights[1].textContent = topCatEntry ? `${topCatEntry[0]} was your highest spending category this period.` : 'No expense data yet.';
            // running positive months
            let positiveStreak = 0; let curr = 0;
            for (let i=0;i<months;i++){ if ((monthSavings[i] - monthExpenses[i])>0) { curr++; positiveStreak = Math.max(positiveStreak,curr);} else curr=0; }
            insights[2].textContent = `You maintained a positive financial balance for ${positiveStreak} consecutive months.`;
        }

    } catch (err){
        console.error('Failed to build report', err);
    }

    // export button behavior: delegated click handler to ensure it works even if button is added/changed
    document.addEventListener('click', (ev) => {
        const btn = ev.target.closest && ev.target.closest('.export-btn');
        if (!btn) return;
        // Use print dialog to allow users to save as PDF
        try {
            window.print();
        } catch (err) {
            alert('Export failed: ' + (err && err.message ? err.message : 'Unknown error'));
        }
    });

})();
