const expenseForm = document.getElementById("expenseForm");

expenseForm.addEventListener("submit", async function(e){
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const amount = document.getElementById("amount").value.trim();
    const category = document.getElementById("category").value.trim();
    const date = document.getElementById("date").value.trim();
    const notes = document.getElementById("notes").value.trim();

    if(title === "" || amount === "" || category === "" || date === ""){
        alert("Please fill all required fields!");
        return;
    }

    const expenseData = { title, amount, category, date, notes };

    try {
        const res = await fetch('/Expense_Tracker/backend/add_expense.php', {
            method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(expenseData)
                });
        const data = await res.json();
        if(data.success){
            alert('Expense Added Successfully!');
            expenseForm.reset();
        } else {
            alert(data.error || 'Failed to add expense');
        }
    } catch (err) {
        console.error(err);
        alert('Network error');
    }
});