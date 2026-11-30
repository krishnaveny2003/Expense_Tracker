const savingsTable = document.getElementById("savingsTable");

let savings = [];

function displaySavings() {
  if (!savingsTable) return;
  savingsTable.innerHTML = "";
  if (!savings || savings.length === 0) {
    savingsTable.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:20px;color:#64748b;">No income found</td></tr>`;
    return;
  }

  savings.forEach((s, idx) => {
    const rawCat = (s.category || "").toLowerCase().trim();
    const norm = rawCat.replace(/\s+/g, "");
    const catMap = {
      education: "education",
      food: "food",
      meals: "food",
      eat: "food",
      transport: "transportation",
      transportation: "transportation",
      travel: "transportation",
      shopping: "shopping",
      shop: "shopping",
      bills: "bills",
      utilities: "bills",
      health: "health",
      medical: "health",
      entertainment: "entertainment",
      fun: "entertainment",
      salary: "salary",
      bonus: "bonus",
      freelance: "freelance",
      investment: "investment",
      retirement: "retirement",
      vacation: "vacation",
      emergency: "emergency",
    };
    // flexible matching: prefer exact normalized match, otherwise substring match
    let cls = catMap[norm];
    if (!cls) {
      for (const key in catMap) {
        if (key && rawCat.includes(key)) { cls = catMap[key]; break; }
      }
    }
    if (!cls) cls = 'other';
    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${(s.title || "").replace(/</g, "&lt;")}</td>
            <td><span class="category-badge ${cls}">${(s.category || "").replace(/</g, "&lt;")}</span></td>
            <td>LKR ${Number(s.amount || 0).toLocaleString()}</td>
            <td>${s.date || ""}</td>
            <td>${(s.payment || "").replace(/</g, "&lt;")}</td>
            <td>
                <button class="edit-btn" data-idx="${idx}">Edit</button>
                <button class="delete-btn" data-idx="${idx}">Delete</button>
            </td>
        `;
    savingsTable.appendChild(tr);
  });

  // attach handlers
  Array.from(document.querySelectorAll("#savingsTable .delete-btn")).forEach(
    (btn) => {
      btn.addEventListener("click", async (e) => {
        const idx = Number(e.currentTarget.getAttribute("data-idx"));
        const item = savings[idx];
        if (!item || !item.id) return alert("Invalid item");
        if (!confirm("Delete this income?")) return;
        try {
          const res = await fetch(
                      "/Expense_Tracker/backend/delete_saving.php",
                      {
                        method: "POST",
                        credentials: 'same-origin',
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: item.id }),
                      }
                    );
          const data = await res.json();
          if (data.success) {
            savings.splice(idx, 1);
            displaySavings();
          } else alert(data.error || "Failed to delete");
        } catch (err) {
          console.error(err);
          alert("Network error");
        }
      });
    },
  );

  Array.from(document.querySelectorAll("#savingsTable .edit-btn")).forEach(
    (btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number(e.currentTarget.getAttribute("data-idx"));
        const item = savings[idx];
        if (!item) return;
        openEditModal(item, idx);
      });
    },
  );
}

function openEditModal(item, idx) {
  const overlay = document.createElement("div");
  overlay.style =
    "position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999;";
  overlay.innerHTML = `
        <div style="background:#fff;padding:20px;border-radius:8px;max-width:480px;width:100%;box-shadow:0 6px 24px rgba(0,0,0,0.2);">
            <h3 style="margin-top:0">Edit Income</h3>
            <div style="display:flex;flex-direction:column;gap:8px">
                <input id="edit_title" placeholder="Title" style="padding:8px" value="${(item.title || "").replace(/"/g, "&quot;")}">
                <input id="edit_amount" placeholder="Amount" type="number" step="0.01" style="padding:8px" value="${item.amount || ""}">
               
                <input id="edit_date" placeholder="Date" type="date" style="padding:8px" value="${item.date || ""}">
                <input id="edit_payment" placeholder="Payment" style="padding:8px" value="${(item.payment || "").replace(/"/g, "&quot;")}">
                <textarea id="edit_notes" placeholder="Notes" style="padding:8px">${(item.notes || "").replace(/</g, "&lt;")}</textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
                <button id="editCancel" style="padding:8px 12px">Cancel</button>
                <button id="editSave" style="padding:8px 12px;background:#4f46e5;color:#fff;border:none;border-radius:4px">Save</button>
            </div>
        </div>
    `;
  document.body.appendChild(overlay);
  document
    .getElementById("editCancel")
    .addEventListener("click", () => overlay.remove());
  document.getElementById("editSave").addEventListener("click", async () => {
    const updated = {
      id: item.id,
      title: document.getElementById("edit_title").value.trim(),
      amount: document.getElementById("edit_amount").value.trim(),
      category: document.getElementById("edit_category").value.trim(),
      date: document.getElementById("edit_date").value,
      payment: document.getElementById("edit_payment").value.trim(),
      notes: document.getElementById("edit_notes").value.trim(),
    };
    if (!updated.title || !updated.amount)
      return alert("Title and amount required");
    try {
      const res = await fetch("/Expense_Tracker/backend/update_saving.php", {
        method: "POST",
        credentials: 'same-origin',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (data.success) {
        savings[idx] = Object.assign({}, savings[idx], updated);
        displaySavings();
        overlay.remove();
        alert("Income updated");
      } else alert(data.error || "Failed to update");
    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  });
}

async function loadSavings() {
  try {
    const res = await fetch("/Expense_Tracker/backend/get_income.php", { credentials: 'same-origin' });
    const data = await res.json();
    if (data.success) {
      savings = data.income || [];
      displaySavings();
    } else {
      savings = [];
      displaySavings();
    }
  } catch (err) {
    console.error(err);
    savings = [];
    displaySavings();
  }
}

// add new saving button
try {
  const btn = document.getElementById("btnAddSaving");
  if (btn)
    btn.addEventListener(
      "click",
      () => (window.location.href = "/Expense_Tracker/frontend/html/add-income.html"),
    );
} catch (e) {}

loadSavings();
