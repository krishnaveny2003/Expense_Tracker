const expenseForm = document.getElementById("expenseForm");

expenseForm.addEventListener("submit", function(e){

    e.preventDefault();

    const title = document.getElementById("title").value;
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const notes = document.getElementById("notes").value;

    if(title === "" || amount === "" || category === "" || date === ""){

        alert("Please fill all required fields!");
        return;
    }

    const expenseData = {
        title,
        amount,
        category,
        date,
        notes
    };

    console.log(expenseData);

    alert("Expense Added Successfully!");

    expenseForm.reset();
});