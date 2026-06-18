// savings.js - compute real metrics and render charts from backend data

let savingsChart = null;
let donutChart = null;

function formatCurrency(v){
    return 'LKR ' + (Number(v)||0).toLocaleString();
}

function monthKey(d){
    const y = d.getFullYear();
    const m = (d.getMonth()+1).toString().padStart(2,'0');
    return `${y}-${m}`;
}

async function loadSavingsAndMetrics(){
    const t = Date.now();
    try{
        const [sRes, eRes] = await Promise.all([
            fetch('/Expense_Tracker/backend/get_income.php?t='+t, { credentials: 'same-origin', cache: 'no-store' }),
            fetch('/Expense_Tracker/backend/get_expenses.php?t='+t, { credentials: 'same-origin', cache: 'no-store' })
        ]);
        const sJson = await sRes.json();
        const eJson = await eRes.json();
        // backend now returns 'income' key; keep local variable name 'savings' for compatibility
        const savings = (sJson && sJson.success) ? sJson.income : [];
        const expenses = (eJson && eJson.success) ? eJson.expenses : [];

        // totals
        const totalSavings = savings.reduce((acc,it)=> acc + (Number(it.amount)||0), 0);

        // monthly sums (this month and previous month)
        const now = new Date();
        const currKey = monthKey(now);
        const prev = new Date(now.getFullYear(), now.getMonth()-1, 1);
        const prevKey = monthKey(prev);

        const sumsByMonth = {}; // { 'YYYY-MM': amount }
        savings.forEach(it=>{
            const d = it.date ? new Date(it.date) : new Date(it.created_at);
            if (isNaN(d)) return;
            const k = monthKey(d);
            sumsByMonth[k] = (sumsByMonth[k]||0) + (Number(it.amount)||0);
        });

        const thisMonthSavings = sumsByMonth[currKey] || 0;
        const prevMonthSavings = sumsByMonth[prevKey] || 0;

        // expenses this month (for savings rate)
        const expensesByMonth = {};
        expenses.forEach(it=>{
            const d = it.date ? new Date(it.date) : new Date(it.created_at);
            if (isNaN(d)) return;
            const k = monthKey(d);
            expensesByMonth[k] = (expensesByMonth[k]||0) + (Number(it.amount)||0);
        });
        const thisMonthExpenses = expensesByMonth[currKey] || 0;

        // savings rate = thisMonthSavings / (thisMonthSavings + thisMonthExpenses)
        let savingsRate = 0;
        if (thisMonthSavings + thisMonthExpenses > 0) savingsRate = (thisMonthSavings / (thisMonthSavings + thisMonthExpenses)) * 100;

        // categories sums
        const byCategory = {};
        savings.forEach(it=>{
            const cat = (it.category || 'Uncategorized').trim() || 'Uncategorized';
            byCategory[cat] = (byCategory[cat]||0) + (Number(it.amount)||0);
        });

        // Active goals: use unique categories as proxy (no goals table currently)
        const activeGoalsCount = Object.keys(byCategory).length;

        // calculate change percentages
        function pctChange(curr, prev){
            if (prev === 0) return (curr === 0) ? 0 : null; // null = no previous to compare
            return ((curr - prev)/Math.abs(prev)) * 100;
        }

        const totalElem = document.getElementById('totalSavingsAmount');
        const totalChangeElem = document.getElementById('totalSavingsChange');
        const thisMonthElem = document.getElementById('thisMonthSavingsAmount');
        const thisMonthChangeElem = document.getElementById('thisMonthSavingsChange');
        const activeGoalsElem = document.getElementById('activeGoalsCount');
        const activeGoalsSubtitle = document.getElementById('activeGoalsSubtitle');
        const savingsRateElem = document.getElementById('savingsRatePercent');
        const savingsRateSubtitle = document.getElementById('savingsRateSubtitle');

        if(totalElem) totalElem.innerText = formatCurrency(totalSavings);
        if(thisMonthElem) thisMonthElem.innerText = formatCurrency(thisMonthSavings);
        if(activeGoalsElem) activeGoalsElem.innerText = `${activeGoalsCount} Goals`;
        if(savingsRateElem) savingsRateElem.innerText = `${Math.round(savingsRate)}%`;

        // changes
        const change = pctChange(thisMonthSavings, prevMonthSavings);
        if (thisMonthChangeElem) {
            if (change === null) thisMonthChangeElem.innerText = 'No previous month';
            else thisMonthChangeElem.innerText = `${change>=0?'+':''}${Math.round(change)}% from last month`;
        }

        if (totalChangeElem) {
            const totalPrev = Object.values(sumsByMonth).reduce((a,b)=>a+b,0) - totalSavings; // not precise; if no historical then show —
            totalChangeElem.innerText = '—';
        }

        if (activeGoalsSubtitle) activeGoalsSubtitle.innerText = activeGoalsCount>0 ? 'In Progress' : 'No goals defined';
        if (savingsRateSubtitle) savingsRateSubtitle.innerText = thisMonthSavings + thisMonthExpenses > 0 ? 'Compared to spending' : 'No activity this month';

        // Render recent savings (up to 5)
        const tbody = document.getElementById('savingsRecentTbody');
        if (tbody){
            if (!savings || savings.length === 0){
                tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:16px;color:#64748b;">No recent income</td></tr>`;
            } else {
                tbody.innerHTML = '';
                const recent = savings.slice(0,5);
                recent.forEach(it=>{
                    const dateStr = it.date ? new Date(it.date).toLocaleDateString(undefined, { day:'2-digit', month:'short', year:'numeric' }) : '';
                    const title = (it.title||'').replace(/</g,'&lt;');
                    const category = (it.category||'').replace(/</g,'&lt;');
                    const amount = formatCurrency(Number(it.amount)||0);
                    const status = '<span class="status completed">Completed</span>';
                    const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${dateStr}</td>
                <td>${title}</td>
                <td>${amount}</td>
                <td>${category}</td>
                <td>${status}</td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// Savings Trend (last 6 months)
const months = [];
const trendData = [];
for (let i=5;i>=0;i--){
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    const key = monthKey(d);
    months.push(d.toLocaleString(undefined,{month:'short'}));
    trendData.push(Math.round(sumsByMonth[key]||0));
}

// create/update savingsChart
const ctx = document.getElementById('savingsChart');
if (ctx){
    if (savingsChart) savingsChart.destroy();
    savingsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
            label: 'Income',
                data: trendData,
                borderColor: '#15803d',
                backgroundColor: 'rgba(21, 128, 61, 0.15)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#15803d',
                pointRadius: 4
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } } }
    });
}

// Donut chart - savings by category
const catLabels = Object.keys(byCategory);
const catValues = catLabels.map(l=>Math.round(byCategory[l]));
const colors = ['#15803d','#65a30d','#84cc16','#bbf7d0','#4ade80','#16a34a'];
const donutCtx = document.getElementById('donutChart');
if (donutCtx){
    if (donutChart) donutChart.destroy();
    donutChart = new Chart(donutCtx, {
        type: 'doughnut',
        data: { labels: catLabels, datasets: [{ data: catValues, backgroundColor: colors.slice(0,catLabels.length), borderWidth: 0 }] },
        options: { cutout: '65%', plugins: { legend: { position: 'right' } } }
    });
}

// Render saving goals (top categories as proxy)
const goalsList = document.getElementById('goalsList');
if (goalsList){
    goalsList.innerHTML = '';
    if (catLabels.length === 0){
        goalsList.innerHTML = '<p style="color:#64748b;padding:12px">No income goals or categories yet.</p>';
    } else {
        // top 3 categories by amount
        const pairs = catLabels.map(l=>({cat:l,amount:byCategory[l]})).sort((a,b)=>b.amount-a.amount).slice(0,3);
        pairs.forEach(p=>{
            const pct = totalSavings>0 ? Math.round((p.amount/totalSavings)*100) : 0;
            const div = document.createElement('div');
            div.className = 'goal-item';
            div.innerHTML = `
                <div class="goal-circle">${pct}%</div>
                <div class="goal-content">
                    <div class="goal-top">
                        <h4>${p.cat}</h4>
                        <h4>${formatCurrency(p.amount)}</h4>
                    </div>
                    <p>Saved ${pct}% of category share</p>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width:${pct}%"></div>
                    </div>
                </div>
            `;
            goalsList.appendChild(div);
        });
    }
}

    } catch(err){
console.error('Failed to load savings or expenses', err);
    }
}

// call on load
loadSavingsAndMetrics();

// expose a manual reload (optional)
document.getElementById('viewAllGoals')?.addEventListener('click', ()=>{ window.location.href='income-list.html'; });
