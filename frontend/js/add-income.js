const savingForm = document.getElementById("savingForm");

// reuse validation helpers similar to add-expense
function setFieldError(el, msg){
    clearFieldError(el);
    const container = el.closest('.input-wrapper') || el.parentElement;
    const err = document.createElement('div');
    err.className = 'input-error';
    err.style.color = '#ef4444';
    err.style.fontSize = '0.9rem';
    err.style.marginTop = '6px';
    err.textContent = msg;
    container.appendChild(err);
}
function clearFieldError(el){
    const container = el.closest('.input-wrapper') || el.parentElement;
    const existing = container.querySelector('.input-error');
    if (existing) existing.remove();
}

function validateTitle(v){
    if (!v) return 'Title is required';
    if (v.length < 2) return 'Title must be at least 2 characters';
    if (v.length > 200) return 'Title too long';
    return null;
}
function validateAmount(v){
    if (v === '' || v === null || typeof v === 'undefined') return 'Amount is required';
    const n = Number(String(v).replace(/,/g,''));
    if (isNaN(n)) return 'Amount must be a number';
    if (n <= 0) return 'Amount must be greater than zero';
    if (!isFinite(n) || Math.abs(n) > 1e12) return 'Amount is out of allowed range';
    return null;
}
function validateCategory(v){
    if (!v) return 'Category is required';
    return null;
}
function validateDate(v){
    if (!v) return 'Date is required';
    const d = new Date(v);
    if (isNaN(d)) return 'Invalid date';
    const today = new Date();
    today.setHours(0,0,0,0);
    d.setHours(0,0,0,0);
    if (d > today) return 'Date cannot be in the future';
    const oldest = new Date(); oldest.setFullYear(oldest.getFullYear() - 10);
    if (d < oldest) return 'Date too old';
    return null;
}
function validateNotes(v){
    if (!v) return null;
    if (v.length > 2000) return 'Notes too long';
    return null;
}

if (savingForm) {
    // wire up realtime validation
    ['title','amount','category','date','notes'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', () => {
            clearFieldError(el);
            let err = null;
            const val = el.value.trim();
            if (id === 'title') err = validateTitle(val);
            if (id === 'amount') err = validateAmount(val);
            if (id === 'category') err = validateCategory(val);
            if (id === 'date') err = validateDate(val);
            if (id === 'notes') err = validateNotes(val);
            if (err) setFieldError(el, err);
        });
    });

    savingForm.addEventListener("submit", async function(e){
        e.preventDefault();

        const titleEl = document.getElementById('title');
        const amountEl = document.getElementById('amount');
        const categoryEl = document.getElementById('category');
        const dateEl = document.getElementById('date');
        const notesEl = document.getElementById('notes');

        const title = titleEl.value.trim();
        const amountRaw = amountEl.value.trim();
        const category = (categoryEl.value || '').trim();
        const date = dateEl.value.trim();
        const notes = notesEl.value.trim();

        clearFieldError(titleEl); clearFieldError(amountEl); clearFieldError(categoryEl); clearFieldError(dateEl); clearFieldError(notesEl);
        let hasError = false;
        const tErr = validateTitle(title); if (tErr){ setFieldError(titleEl, tErr); hasError = true; }
        const aErr = validateAmount(amountRaw); if (aErr){ setFieldError(amountEl, aErr); hasError = true; }
        const cErr = validateCategory(category); if (cErr){ setFieldError(categoryEl, cErr); hasError = true; }
        const dErr = validateDate(date); if (dErr){ setFieldError(dateEl, dErr); hasError = true; }
        const nErr = validateNotes(notes); if (nErr){ setFieldError(notesEl, nErr); hasError = true; }
        if (hasError) return;

        const amount = Number(String(amountRaw).replace(/,/g,''));
        const savingData = { title, amount, category, date, notes };

        try {
            const res = await fetch('/Expense_Tracker/backend/add_saving.php', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(savingData)
            });
            const data = await res.json();
            if(data && data.success){
                // redirect to income page so recent list shows the new entry
                window.location.href = '/Expense_Tracker/frontend/html/income.html';
            } else {
                alert((data && data.error) || 'Failed to add income');
            }
        } catch (err) {
            console.error(err);
            alert('Network error');
        }
    });
}