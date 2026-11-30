const transactionTable = document.getElementById("transactionTable");
const totalTransactions = document.getElementById("totalTransactions");
const totalExpense = document.getElementById("totalExpense");
const highestExpense = document.getElementById("highestExpense");
const searchInput = document.getElementById("searchInput");

let expenses = [];
let budgets = {}; // category => amount
let categoryMonthTotals = {}; // category => total for current month

function normalizeCategoryClass(name){
    return (name || '').toLowerCase().trim().replace(/\s+/g,'') || 'other';
}

// ================= DISPLAY =================
function displayTransactions(data){
    transactionTable.innerHTML = "";

    if(!data || data.length === 0){
        transactionTable.innerHTML = `
        <tr>
            <td colspan="6" style="text-align:center; padding:30px; color:#64748b;">
                📭 No Transactions Found
            </td>
        </tr>
        `;
        return;
    }

    data.forEach((expense,index) => {
            let categoryName = expense.category || '';
            let categoryClass = normalizeCategoryClass(categoryName);

            // determine budget status for this category
            const budgetAmount = budgets[categoryName] || budgets[categoryClass] || null; // try raw and normalized lookup
            const totalThisMonth = categoryMonthTotals[categoryName] || categoryMonthTotals[categoryClass] || 0;
            let extraClasses = '';
            let titleAttr = '';
            if (budgetAmount && budgetAmount > 0) {
                const percent = Math.round((totalThisMonth / budgetAmount) * 100);
                titleAttr = `title="${percent}% of budget used (LKR ${totalThisMonth.toFixed(2)} / LKR ${budgetAmount.toFixed(2)})"`;
                if (percent >= 100) extraClasses = ' budget-exceeded';
                else if (percent >= 80) extraClasses = ' budget-warning';
            }

            transactionTable.innerHTML += `
            <tr>
                <td>${(expense.title||'').replace(/</g,'&lt;')}</td>
                <td>
                    <span ${titleAttr} class="category-badge ${categoryClass}${extraClasses}">${(categoryName||'').replace(/</g,'&lt;')}</span>
                </td>
                <td>
                    LKR ${Number(expense.amount || 0).toLocaleString()}
                </td>
                <td>${expense.date || ''}</td>
                <td>${(expense.payment || '').replace(/</g,'&lt;')}</td>
                <td>
                    <button class="edit-btn" onclick="editTransaction(${index})">Edit</button>
                    <button class="delete-btn" onclick="deleteTransaction(${index})">Delete</button>
                </td>
            </tr>
            `;
        });
}

// ================= SUMMARY =================
function updateSummary(){
    totalTransactions.innerText = expenses.length || 0;
    let total = 0;
    let highest = 0;
    expenses.forEach(expense => {
        const amount = Number(expense.amount) || 0;
        total += amount;
        if(amount > highest) highest = amount;
    });
    totalExpense.innerText = "LKR " + total.toLocaleString();
    highestExpense.innerText = "LKR " + highest.toLocaleString();
}

// ================= DELETE =================
async function deleteTransaction(index){
    const confirmDelete = confirm("Delete this transaction?");
    if(!confirmDelete) return;
    const expense = expenses[index];
    if(!expense || !expense.id){
        alert('Invalid expense');
        return;
    }
    try {
        const res = await fetch('/Expense_Tracker/backend/delete_expense.php', {
            method: 'POST',
            credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: expense.id })
                });
        const data = await res.json();
        if(data.success){
            // remove locally and refresh
            expenses.splice(index, 1);
            recomputeCategoryMonthTotals();
            displayTransactions(expenses);
            updateSummary();
            renderBudgetAlerts();
        } else {
            alert(data.error || 'Failed to delete');
        }
    } catch (err) {
        console.error(err);
        alert('Network error');
    }
}

// Expose deleteTransaction to global scope so onclick works
window.deleteTransaction = deleteTransaction;

// ================= EDIT =================
function createEditModal(expense, onSave, onCancel){
    // modal container
    const overlay = document.createElement('div');
    overlay.id = 'editModal';
    overlay.style = 'position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999;';

    overlay.innerHTML = `
        <div style="background:#fff;padding:20px;border-radius:8px;max-width:480px;width:100%;box-shadow:0 6px 24px rgba(0,0,0,0.2);">
            <h3 style="margin-top:0">Edit Expense</h3>
            <div style="display:flex;flex-direction:column;gap:8px">
                <input id="edit_title" placeholder="Title" style="padding:8px" value="${(expense.title||'').replace(/"/g,'&quot;')}">
                <input id="edit_amount" placeholder="Amount" type="number" step="0.01" style="padding:8px" value="${expense.amount||''}">
                <input id="edit_category" placeholder="Category" style="padding:8px" value="${(expense.category||'').replace(/"/g,'&quot;')}">
                <input id="edit_date" placeholder="Date" type="date" style="padding:8px" value="${expense.date||''}">
                <input id="edit_payment" placeholder="Payment" style="padding:8px" value="${(expense.payment||'').replace(/"/g,'&quot;')}">
                <textarea id="edit_notes" placeholder="Notes" style="padding:8px">${(expense.notes||'').replace(/</g,'&lt;')}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
                <button id="editCancel" style="padding:8px 12px">Cancel</button>
                <button id="editSave" style="padding:8px 12px;background:#4f46e5;color:#fff;border:none;border-radius:4px">Save</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('editCancel').addEventListener('click', ()=>{
        document.body.removeChild(overlay);
        if (onCancel) onCancel();
    });

    document.getElementById('editSave').addEventListener('click', ()=>{
        const updated = {
            title: document.getElementById('edit_title').value.trim(),
            amount: document.getElementById('edit_amount').value.trim(),
            category: document.getElementById('edit_category').value.trim(),
            date: document.getElementById('edit_date').value,
            payment: document.getElementById('edit_payment').value.trim(),
            notes: document.getElementById('edit_notes').value.trim()
        };
        if (!updated.title || !updated.amount) {
            alert('Title and amount are required');
            return;
        }
        if (onSave) onSave(updated, ()=>{ document.body.removeChild(overlay); });
    });
}

async function editTransaction(index){
    const expense = expenses[index];
    if (!expense || !expense.id) { alert('Invalid expense'); return; }

    createEditModal(expense, async (updated, close) => {
        try {
            const payload = Object.assign({ id: expense.id }, updated);
            const res = await fetch('/Expense_Tracker/backend/update_expense.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                // update local array and refresh
                expenses[index] = Object.assign({}, expenses[index], payload);
                recomputeCategoryMonthTotals();
                displayTransactions(expenses);
                updateSummary();
                renderBudgetAlerts();
                close();
                alert('Expense updated');
            } else {
                alert(data.error || 'Failed to update expense');
            }
        } catch (err) {
            console.error(err);
            alert('Network error');
        }
    }, ()=>{});
}

// expose editTransaction globally for onclick
window.editTransaction = editTransaction;

// ================= SEARCH =================
searchInput.addEventListener("keyup", ()=>{
    const value = searchInput.value.toLowerCase();
    const filtered = expenses.filter(expense =>
        (expense.title || '').toLowerCase().includes(value) ||
        (expense.category || '').toLowerCase().includes(value)
    );
    displayTransactions(filtered);
});

// ================= LOAD =================
function getQueryParam(name){
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

function recomputeCategoryMonthTotals(){
    categoryMonthTotals = {};
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = (now.getMonth() + 1).toString().padStart(2,'0');
    expenses.forEach(exp => {
        if (!exp.date) return;
        const d = exp.date.split('-');
        if (d.length < 3) return;
        const y = d[0];
        const m = d[1];
        if (y == yyyy && m == mm) {
            const keyRaw = exp.category || '';
            const key = keyRaw;
            categoryMonthTotals[key] = (categoryMonthTotals[key] || 0) + (Number(exp.amount) || 0);
            // also accumulate normalized key so lookups succeed both ways
            const norm = normalizeCategoryClass(keyRaw);
            if (norm !== key) categoryMonthTotals[norm] = (categoryMonthTotals[norm] || 0) + (Number(exp.amount) || 0);
        }
    });
}

async function renderBudgetAlerts(){
    const container = document.getElementById('budgetAlerts');
    if (!container) return;
    container.innerHTML = '';

    const alerts = [];
    // check budgets against this month's totals
    Object.keys(budgets || {}).forEach(catKey => {
        const budgetAmount = Number(budgets[catKey]) || 0;
        if (!budgetAmount) return;
        const total = Number(categoryMonthTotals[catKey] || categoryMonthTotals[normalizeCategoryClass(catKey)] || 0);
        const percent = Math.round((total / budgetAmount) * 100);
        if (percent >= 80) alerts.push({ category: catKey, total, budgetAmount, percent });
    });

    if (alerts.length === 0) return;

    alerts.sort((a,b) => b.percent - a.percent);
    // fetch dismissed alerts for this user/month and filter
    const now = new Date();
    const month = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}`;
    try {
        const res = await fetch(`/Expense_Tracker/backend/get_dismissed_alerts.php?month=${month}`, { credentials: 'same-origin' });
        const body = await res.json();
        const dismissed = (body && body.success && Array.isArray(body.dismissed)) ? body.dismissed : [];

        alerts.filter(a => !dismissed.includes(a.category)).forEach(a => {
            const div = document.createElement('div');
            div.className = 'budget-alert ' + (a.percent >= 100 ? 'exceeded' : 'warning');
            div.innerHTML = `
                <div class="left">
                    <span class="dot"></span>
                    <div>
                        <div class="text">${a.category}</div>
                        <div class="meta">${a.percent}% used — LKR ${a.total.toFixed(2)} / LKR ${a.budgetAmount.toFixed(2)}</div>
                    </div>
                </div>
                <button class="dismiss">&times;</button>
            `;

            const btn = div.querySelector('.dismiss');
            btn.addEventListener('click', async ()=>{
                // persist dismissal server-side
                try {
                    const r = await fetch('/Expense_Tracker/backend/dismiss_budget_alert.php', {
                                            method: 'POST',
                                            credentials: 'same-origin',
                                            headers: {'Content-Type':'application/json'},
                                            body: JSON.stringify({ category: a.category, month })
                                        });
                    const jr = await r.json();
                    if (jr && jr.success) {
                        div.remove();
                        if (!container.hasChildNodes()) container.innerHTML = '';
                    } else {
                        console.error('Dismiss failed', jr);
                        alert('Failed to persist dismissal');
                    }
                } catch (err) {
                    console.error('Dismiss request failed', err);
                    alert('Network error');
                }
            });

            container.appendChild(div);
        });
    } catch (err) {
        console.error('Failed to fetch dismissed alerts', err);
        // fallback: show all alerts (best-effort)
        alerts.forEach(a => {
            const div = document.createElement('div');
            div.className = 'budget-alert ' + (a.percent >= 100 ? 'exceeded' : 'warning');
            div.innerHTML = `
                <div class="left">
                    <span class="dot"></span>
                    <div>
                        <div class="text">${a.category}</div>
                        <div class="meta">${a.percent}% used — LKR ${a.total.toFixed(2)} / LKR ${a.budgetAmount.toFixed(2)}</div>
                    </div>
                </div>
                <button class="dismiss">&times;</button>
            `;
            div.querySelector('.dismiss').addEventListener('click', ()=>{ div.remove(); if (!container.hasChildNodes()) container.innerHTML = ''; });
            container.appendChild(div);
        });
    }
}

async function loadBudgets(){
    try {
        const res = await fetch('/Expense_Tracker/backend/get_budgets.php', { credentials: 'same-origin' });
        const data = await res.json();
        if (data.success) {
            budgets = data.budgets || {};
        } else {
            budgets = {};
        }
    } catch (err) {
        console.error('Failed to load budgets', err);
        budgets = {};
    }
}

async function loadExpenses(){
    try {
        // cache-bust to avoid 304 Not Modified responses from browser cache
        const res = await fetch('/Expense_Tracker/backend/get_expenses.php?t=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' });
        console.debug('get_expenses status', res.status);
        const text = await res.text();
        console.debug('get_expenses body', text);
        let data = null;
        try { data = JSON.parse(text); } catch (e) { console.error('Failed to parse get_expenses response as JSON', e); }
        if(data && data.success){
            expenses = data.expenses || [];

            // load budgets and compute per-category monthly totals
            await loadBudgets();
            recomputeCategoryMonthTotals();

            displayTransactions(expenses);
            updateSummary();
            renderBudgetAlerts();

            // If q param present, filter
            const q = getQueryParam('q');
            if (q && q.trim().length > 0) {
                searchInput.value = q;
                const value = q.toLowerCase();
                const filtered = expenses.filter(expense =>
                    (expense.title || '').toLowerCase().includes(value) ||
                    (expense.category || '').toLowerCase().includes(value)
                );
                displayTransactions(filtered);
                updateSummary();
                renderBudgetAlerts();
            }
        } else {
            // show server error message if provided
            const msg = (data && data.error) ? data.error : 'Not authenticated or failed to load expenses';
            expenses = [];
            transactionTable.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;color:#ef4444;">${msg}</td></tr>`;
            updateSummary();
            renderBudgetAlerts();
        }
    } catch (err) {
        console.error(err);
        // fallback to empty
        expenses = [];
        transactionTable.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;color:#ef4444;">Network or server error</td></tr>`;
        updateSummary();
        renderBudgetAlerts();
    }
}

// ---------------- BUDGETS: modal and handlers ----------------

function addBudgetRow(container, category = '', amount = ''){
    const row = document.createElement('div');
    row.className = 'budget-row';
    row.innerHTML = `
        <input type="text" placeholder="Category" class="budget-cat" value="${(category||'')}">
        <input type="number" placeholder="Amount" step="0.01" class="budget-amt" value="${amount !== '' ? Number(amount).toFixed(2) : ''}">
        <button type="button" class="btn-budget-remove" style="background:#ef4444;color:#fff;border:none;padding:6px 8px;border-radius:6px;cursor:pointer">Remove</button>
    `;
    const removeBtn = row.querySelector('.btn-budget-remove');
    removeBtn.addEventListener('click', ()=>{ row.remove(); });
    container.appendChild(row);
}

async function openBudgetModal(){
    // build overlay
    const overlay = document.createElement('div');
    overlay.id = 'budgetModalOverlay';

    const modal = document.createElement('div');
    modal.id = 'budgetModal';
    modal.innerHTML = `
        <h3>Manage Monthly Budgets</h3>
        <p style="color:#475569;margin-top:6px;margin-bottom:12px">Set a monthly budget per category. Values are in LKR.</p>
        <div id="budgetRows"></div>
        <div style="margin-top:6px"><span id="addBudgetRow" class="add-budget-row">+ Add category</span></div>
        <div class="budget-actions">
            <button id="budgetCancel" class="btn-budget-cancel">Cancel</button>
            <button id="budgetSave" class="btn-budget-save">Save</button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const rowsContainer = modal.querySelector('#budgetRows');
    const addLink = modal.querySelector('#addBudgetRow');
    const btnCancel = modal.querySelector('#budgetCancel');
    const btnSave = modal.querySelector('#budgetSave');

    // prepare list of categories to show: union of existing budgets and expense categories
    const seen = new Set();
    Object.keys(budgets || {}).forEach(c => { if (c) seen.add(c); });
    expenses.forEach(e => { if (e.category) seen.add(e.category); });

    if (seen.size === 0) {
        addBudgetRow(rowsContainer, '', '');
    } else {
        Array.from(seen).forEach(cat => {
            addBudgetRow(rowsContainer, cat, budgets[cat] || '');
        });
    }

    addLink.addEventListener('click', ()=> addBudgetRow(rowsContainer, '', ''));
    btnCancel.addEventListener('click', ()=> { document.body.removeChild(overlay); });

    btnSave.addEventListener('click', async ()=>{
        // collect rows into an array for bulk save
        const rows = Array.from(rowsContainer.querySelectorAll('.budget-row'));
        const payload = [];
        for (const r of rows){
            const cat = (r.querySelector('.budget-cat').value || '').trim();
            const amtRaw = r.querySelector('.budget-amt').value;
            if (!cat) continue; // skip empty category
            const amt = amtRaw === '' ? 0 : Number(amtRaw);
            payload.push({ category: cat, amount: amt });
        }

        try {
            const res = await fetch('/Expense_Tracker/backend/set_budgets_bulk.php', {
                method: 'POST',
                            credentials: 'same-origin',
                            headers: {'Content-Type': 'application/json'},
                            body: JSON.stringify({ budgets: payload })
                        });
            const result = await res.json();
            if (!result || result.success === false) {
                console.error('Bulk save failed', result);
                alert('Failed to save budgets. See console for details.');
                return;
            }
            // reload budgets and refresh UI
            await loadBudgets();
            recomputeCategoryMonthTotals();
            displayTransactions(expenses);
            renderBudgetAlerts();
            alert('Budgets saved');
            document.body.removeChild(overlay);
        } catch (err) {
            console.error('Saving budgets failed', err);
            alert('Network or server error while saving budgets');
        }
    });
}

// attach button handler after DOM available
try{
    const mb = document.getElementById('manageBudgetsBtn');
    if (mb) mb.addEventListener('click', openBudgetModal);
} catch (e){ /* ignore in non-browser contexts */ }

// initial load
loadExpenses();