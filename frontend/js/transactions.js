const transactionTable =
document.getElementById("transactionTable");

const totalTransactions =
document.getElementById("totalTransactions");

const totalExpense =
document.getElementById("totalExpense");

const highestExpense =
document.getElementById("highestExpense");

const searchInput =
document.getElementById("searchInput");

localStorage.clear();
const transactionsTable =
document.getElementById("transactionTable");

// ================= GET DATA =================

let expenses =
JSON.parse(localStorage.getItem("expenses")) || [

    {
        title:"KFC Dinner",
        category:"Food",
        amount:3500,
        date:"2026-05-21",
        payment:"Cash"
    },

    {
        title:"Bus Transport",
        category:"Transport",
        amount:1200,
        date:"2026-05-20",
        payment:"Debit Card"
    },

    {
        title:"Shopping Mall",
        category:"Shopping",
        amount:15000,
        date:"2026-05-18",
        payment:"Credit Card"
    },

    {
        title:"Electricity Bill",
        category:"Bills",
        amount:8200,
        date:"2026-05-15",
        payment:"Bank Transfer"
    }

];

// ================= DISPLAY =================

function displayTransactions(data){

    transactionTable.innerHTML = "";

    if(data.length === 0){

        transactionTable.innerHTML = `

        <tr>

            <td colspan="6"
            style="
            text-align:center;
            padding:30px;
            color:#64748b;">

            📭 No Transactions Found

            </td>

        </tr>

        `;

        return;
    }

    data.forEach((expense,index)=>{

        let categoryClass =
        expense.category.toLowerCase();

        transactionTable.innerHTML += `

        <tr>

            <td>${expense.title}</td>

            <td>

                <span class="category-badge ${categoryClass}">

                    ${expense.category}

                </span>

            </td>

            <td>

                LKR ${expense.amount}

            </td>

            <td>${expense.date}</td>

            <td>${expense.payment}</td>

            <td>

                <button
                class="delete-btn"
                onclick="deleteTransaction(${index})">

                Delete

                </button>

            </td>

        </tr>

        `;
    });

}

// ================= SUMMARY =================

function updateSummary(){

    totalTransactions.innerText =
    expenses.length;

    let total = 0;

    let highest = 0;

    expenses.forEach(expense=>{

        const amount =
        Number(expense.amount);

        total += amount;

        if(amount > highest){

            highest = amount;
        }

    });

    totalExpense.innerText =
    "LKR " + total;

    highestExpense.innerText =
    "LKR " + highest;
}

// ================= DELETE =================

function deleteTransaction(index){

    const confirmDelete =
    confirm("Delete this transaction?");

    if(confirmDelete){

        expenses.splice(index,1);

        localStorage.setItem(
            "expenses",
            JSON.stringify(expenses)
        );

        displayTransactions(expenses);

        updateSummary();
    }

}

// ================= SEARCH =================

searchInput.addEventListener("keyup", ()=>{

    const value =
    searchInput.value.toLowerCase();

    const filtered =
    expenses.filter(expense =>

        expense.title.toLowerCase().includes(value) ||

        expense.category.toLowerCase().includes(value)

    );

    displayTransactions(filtered);

});

// ================= LOAD =================

displayTransactions(expenses);

updateSummary();