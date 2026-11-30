let transactions = [];

const transactionForm = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");
const openFormBtn = document.getElementById("open-transaction-form");
const closeFormBtn = document.getElementById("cancel-transaction-form");
const transactionSection = document.getElementById("transaction-section");

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

// CATEGORY OPTIONS

const incomeCategories = [
  "Salary",
  "Freelance",
  "Investment",
  "Business",
  "Other Income",
];

const expenseCategories = [
  "Food",
  "Transportation",
  "Utilities",
  "Rent",
  "Shopping",
  "Healthcare",
  "Other Expense",
];

const transactionType = document.getElementById("transaction-type");
const categoryDropdown = document.getElementById("category");

// Update categories based on transaction type
function updateCategories() {
  const selected = transactionType.value;

  categoryDropdown.innerHTML = "";

  const categories =
    selected === "income" ? incomeCategories : expenseCategories;

  categories.forEach((category) => {
    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    categoryDropdown.appendChild(option);
  });
}

transactionType.addEventListener("change", updateCategories);

// Populate categories when the page loads
updateCategories();

// OPEN AND CLOSE TRANSACTION FORM

openFormBtn.addEventListener("click", () => {
  transactionSection.hidden = !transactionSection.hidden;
});

closeFormBtn.addEventListener("click", () => {
  transactionSection.hidden = true;
});

// ADD TRANSACTION

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const descriptionInput = document.getElementById("description").value;
  const amountInput = document.getElementById("amount").value;
  const amount = Number(amountInput);
  const type = transactionType.value;
  const category = categoryDropdown.value;
  const date = document.getElementById("date").value;

  const transaction = {
    description: descriptionInput,
    amount: amount,
    type: type,
    category: category,
    date: date,
    id: Date.now(),
  };

  transactions.push(transaction);

  updateDashboard();

  // CREATE TABLE ROW

  const newRow = document.createElement("tr");

  const dateCell = document.createElement("td");
  const descriptionCell = document.createElement("td");
  const categoryCell = document.createElement("td");
  const typeCell = document.createElement("td");
  const amountCell = document.createElement("td");
  const actionCell = document.createElement("td");

  const deleteButton = document.createElement("button");

  dateCell.textContent = transaction.date;
  descriptionCell.textContent = transaction.description;
  categoryCell.textContent = transaction.category;
  typeCell.textContent = transaction.type;

  if (transaction.type === "income") {
    typeCell.classList.add("income-badge");
  } else {
    typeCell.classList.add("expense-badge");
  }

  const sign = transaction.type === "income" ? "+" : "−";

  amountCell.textContent = `${sign}${currencyFormatter.format(transaction.amount)}`;

  if (transaction.type === "income") {
    amountCell.classList.add("income-amount");
  } else {
    amountCell.classList.add("expense-amount");
  }

  deleteButton.textContent = "Delete";
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");

  newRow.appendChild(dateCell);
  newRow.appendChild(descriptionCell);
  newRow.appendChild(categoryCell);
  newRow.appendChild(typeCell);
  newRow.appendChild(amountCell);
  newRow.appendChild(actionCell);

  actionCell.appendChild(deleteButton);

  transactionList.appendChild(newRow);

  // DELETE TRANSACTION

  deleteButton.addEventListener("click", () => {
    transactions = transactions.filter((trans) => {
      return trans.id !== transaction.id;
    });

    updateDashboard();

    transactionList.removeChild(newRow);
  });

  transactionForm.reset();
  updateCategories();

  transactionSection.hidden = true;
});

// UPDATE DASHBOARD

function updateDashboard() {
  const incomeTotal = document.getElementById("total-income");
  const incomeExpense = document.getElementById("total-expense");
  const total = document.getElementById("total-balance");

  const totalIncome = transactions
    .filter((transaction) => {
      return transaction.type === "income";
    })
    .reduce((total, transaction) => {
      return total + transaction.amount;
    }, 0);

  const totalExpense = transactions
    .filter((transaction) => {
      return transaction.type === "expense";
    })
    .reduce((total, transaction) => {
      return total + transaction.amount;
    }, 0);

  const totalBalance = totalIncome - totalExpense;

  incomeTotal.textContent = currencyFormatter.format(totalIncome);
  incomeExpense.textContent = currencyFormatter.format(totalExpense);
  total.textContent = currencyFormatter.format(totalBalance);

  // EMPTY TRANSACTION STATE

  const emptyMessage = document.getElementById("empty-message");
  const transactionTable = document.querySelector(".transaction-history table");

  emptyMessage.hidden = transactions.length > 0;
  transactionTable.hidden = transactions.length === 0;

  // UPDATE SPENDING SUMMARY

  updateSpendingSummary();
}

// SPENDING SUMMARY

function updateSpendingSummary() {
  const expenses = transactions.filter((transaction) => {
    return transaction.type === "expense";
  });

  // GROUP EXPENSES BY CATEGORY

  const categoryTotals = expenses.reduce((totals, transaction) => {
    const category = transaction.category;

    totals[category] = (totals[category] || 0) + transaction.amount;

    return totals;
  }, {});

  const spendingBreakdown = document.getElementById("spending-breakdown");

  spendingBreakdown.innerHTML = "";

  // FIND HIGHEST CATEGORY SPENDING

  const highestSpending = Math.max(0, ...Object.values(categoryTotals));

  // DISPLAY CATEGORY TOTALS AND PROGRESS BARS

  Object.entries(categoryTotals).forEach(([category, amount]) => {
    const spendingItem = document.createElement("div");
    spendingItem.classList.add("spending-item");

    const categoryDetails = document.createElement("div");
    categoryDetails.classList.add("category-details");

    const categoryName = document.createElement("span");
    const categoryAmount = document.createElement("span");

    categoryName.textContent = category;
    categoryAmount.textContent = currencyFormatter.format(amount);

    categoryDetails.appendChild(categoryName);
    categoryDetails.appendChild(categoryAmount);

    // PROGRESS BAR

    const progressContainer = document.createElement("div");
    progressContainer.classList.add("progress-container");

    const progressBar = document.createElement("div");
    progressBar.classList.add("progress-bar");

    const percentage =
      highestSpending > 0 ? (amount / highestSpending) * 100 : 0;

    progressBar.style.width = `${percentage}%`;

    progressContainer.appendChild(progressBar);

    spendingItem.appendChild(categoryDetails);
    spendingItem.appendChild(progressContainer);

    spendingBreakdown.appendChild(spendingItem);
  });
}

// INITIAL DASHBOARD UPDATE

updateDashboard();

const menuToggle = document.getElementById("menu-toggle");
const sidebar = document.querySelector(".sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");

menuToggle.addEventListener("click", () => {
  sidebar.classList.toggle("active");
  sidebarOverlay.classList.toggle("active");
});

sidebarOverlay.addEventListener("click", () => {
  sidebar.classList.remove("active");
  sidebarOverlay.classList.remove("active");
});
