const savingForm = document.getElementById("savingForm");

if (savingForm) {
    savingForm.addEventListener("submit", async function(e){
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