let transactions = [];
let showAllTransactions = false;
let balanceVisible = true;

// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const openModalBtn = document.getElementById("open-transaction-modal");
const transactionModal = document.getElementById("transaction-modal");
const closeModalBtn = document.getElementById("close-transaction-modal");
const transactionList = document.querySelector(".transaction-list");
const transactionForm = document.getElementById("transaction-form");

const typeInputs = document.querySelectorAll('input[name="type"]');
const categorySelect = document.getElementById("category");

const totalBalanceEl = document.getElementById("total-balance");
const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");

const viewAllBtn = document.querySelector(".view-all-button");

const monthlySpendingEl = document.getElementById("monthly-spending");
const spendingCategoriesEl = document.getElementById("spending-categories");

const addIncomeBtn = document.querySelector(".income-action");
const addExpenseBtn = document.querySelector(".expense-action");
const balanceToggleBtn = document.querySelector(".balance-toggle");

// ==========================================
// 2. CURRENCY FORMATTER
// ==========================================

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 2,
});

// ==========================================
// 3. TRANSACTION CATEGORIES
// ==========================================

const expenseCategories = [
  "Food",
  "Transportation",
  "Utilities",
  "Rent",
  "Shopping",
  "Healthcare",
  "Other Expense",
];

const incomeCategories = [
  "Salary",
  "Freelance",
  "Investment",
  "Business",
  "Other Income",
];

// ==========================================
// 4. CATEGORY ICONS AND STYLES
// ==========================================

const categoryStyles = {
  Food: { icon: "utensils", className: "food-icon" },
  Transportation: { icon: "car-front", className: "transport-icon" },
  Utilities: { icon: "lightbulb", className: "utility-icon" },
  Rent: { icon: "house", className: "rent-icon" },
  Shopping: { icon: "shopping-bag", className: "shopping-icon" },
  Healthcare: { icon: "heart-pulse", className: "healthcare-icon" },
  "Other Expense": { icon: "wallet", className: "other-expense-icon" },

  Salary: { icon: "briefcase-business", className: "income-icon" },
  Freelance: { icon: "laptop", className: "income-icon" },
  Investment: { icon: "chart-no-axes-combined", className: "income-icon" },
  Business: { icon: "building-2", className: "income-icon" },
  "Other Income": { icon: "wallet", className: "income-icon" },
};

// ==========================================
// 5. MODAL CONTROLS
// ==========================================

function openTransactionModal(type) {
  transactionModal.hidden = false;

  // Select the requested transaction type
  const selectedType = document.querySelector(
    `input[name="type"][value="${type}"]`,
  );

  selectedType.checked = true;

  // Update categories to match the selected type
  updateCategories(type);
}

// Main Add Transaction button
openModalBtn.addEventListener("click", () => {
  openTransactionModal("expense");
});

// Add Income button
addIncomeBtn.addEventListener("click", () => {
  openTransactionModal("income");
});

// Add Expense button
addExpenseBtn.addEventListener("click", () => {
  openTransactionModal("expense");
});

// Close modal
closeModalBtn.addEventListener("click", () => {
  transactionModal.hidden = true;
});

// ==========================================
// 6. BALANCE VISIBILITY
// ==========================================

balanceToggleBtn.addEventListener("click", () => {
  balanceVisible = !balanceVisible;

  updateDashboard();

  const icon = balanceToggleBtn.querySelector("i");

  icon.setAttribute("data-lucide", balanceVisible ? "eye" : "eye-off");

  lucide.createIcons();
});

// ==========================================
// 7. CATEGORY DROPDOWN
// ==========================================

typeInputs.forEach((input) => {
  input.addEventListener("change", () => {
    updateCategories(input.value);
  });
});

function updateCategories(type) {
  const categories = type === "income" ? incomeCategories : expenseCategories;

  categorySelect.innerHTML = '<option value="">Select category</option>';

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;

    categorySelect.appendChild(option);
  });
}

// Initialise dropdown
updateCategories("expense");

// ==========================================
// 8. FORM SUBMISSION
// ==========================================

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = document.getElementById("description").value;
  const amount = Number(document.getElementById("amount").value);
  const type = document.querySelector('input[name="type"]:checked').value;
  const category = categorySelect.value;
  const date = document.getElementById("date").value;

  addTransaction(description, amount, type, category, date);

  transactionForm.reset();
  updateCategories("expense");

  transactionModal.hidden = true;
});

// ==========================================
// 9. ADD TRANSACTION
// ==========================================

function addTransaction(description, amount, type, category, date) {
  const transaction = {
    id: Date.now(),
    description,
    amount,
    type,
    category,
    date,
  };

  transactions.push(transaction);

  renderTransactions();
  updateDashboard();
}

// ==========================================
// 10. DISPLAY TRANSACTIONS
// ==========================================

function renderTransactions() {
  transactionList.innerHTML = "";

  // Sort newest transactions first
  const sortedTransactions = [...transactions].reverse();

  // Show 3 or all transactions
  const displayedTransactions = showAllTransactions
    ? sortedTransactions
    : sortedTransactions.slice(0, 3);

  displayedTransactions.forEach((transaction) => {
    const card = document.createElement("article");
    card.className = "transaction-card";

    // Transaction icon
    const icon = document.createElement("div");
    icon.className = "transaction-icon";

    const style = categoryStyles[transaction.category];

    if (style) {
      icon.classList.add(style.className);

      const iconElement = document.createElement("i");
      iconElement.setAttribute("data-lucide", style.icon);

      icon.append(iconElement);
    }

    // Transaction information
    const info = document.createElement("div");
    info.className = "transaction-info";

    const description = document.createElement("h3");
    description.textContent = transaction.description;

    const details = document.createElement("p");
    details.textContent = `${transaction.category} • ${transaction.date}`;

    info.append(description, details);

    // Transaction amount
    const amount = document.createElement("div");
    amount.className = "transaction-amount";

    if (transaction.type === "income") {
      amount.classList.add("income-text");
      amount.textContent = `+${currencyFormatter.format(transaction.amount)}`;
    } else {
      amount.classList.add("expense-text");
      amount.textContent = `-${currencyFormatter.format(transaction.amount)}`;
    }

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-transaction";
    deleteBtn.setAttribute("aria-label", "Delete transaction");

    const deleteIcon = document.createElement("i");
    deleteIcon.setAttribute("data-lucide", "trash-2");

    deleteBtn.append(deleteIcon);
    deleteBtn.dataset.id = transaction.id;

    // Assemble transaction card
    card.append(icon, info, amount, deleteBtn);
    transactionList.append(card);
  });

  // Update View all button
  viewAllBtn.hidden = transactions.length <= 3;
  viewAllBtn.textContent = showAllTransactions ? "Show recent" : "View all";

  lucide.createIcons();
}

// ==========================================
// 11. VIEW ALL TRANSACTIONS
// ==========================================

viewAllBtn.addEventListener("click", () => {
  showAllTransactions = !showAllTransactions;
  renderTransactions();
});

// ==========================================
// 12. DASHBOARD CALCULATIONS
// ==========================================

function updateDashboard() {
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  // Display or hide dashboard figures
  if (balanceVisible) {
    totalIncomeEl.textContent = currencyFormatter.format(totalIncome);
    totalExpensesEl.textContent = currencyFormatter.format(totalExpenses);
    totalBalanceEl.textContent = currencyFormatter.format(totalBalance);
  } else {
    totalIncomeEl.textContent = "₦••••••";
    totalExpensesEl.textContent = "₦••••••";
    totalBalanceEl.textContent = "₦••••••";
  }

  // Refresh spending overview whenever dashboard updates
  updateSpendingOverview();
}

// ==========================================
// 13. SPENDING OVERVIEW
// ==========================================

function updateSpendingOverview() {
  // Get current month
  const today = new Date();

  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}`;

  // Filter this month's expenses
  const monthlyExpenses = transactions.filter((transaction) => {
    return (
      transaction.type === "expense" &&
      transaction.date.startsWith(currentMonth)
    );
  });

  // Calculate total monthly spending
  const totalSpent = monthlyExpenses.reduce((total, transaction) => {
    return total + transaction.amount;
  }, 0);

  monthlySpendingEl.textContent = currencyFormatter.format(totalSpent);

  // Group expenses by category
  const categoryTotals = monthlyExpenses.reduce((totals, transaction) => {
    const category = transaction.category;

    totals[category] = (totals[category] || 0) + transaction.amount;

    return totals;
  }, {});

  // Clear previous categories
  spendingCategoriesEl.innerHTML = "";

  const categories = Object.entries(categoryTotals);

  // Empty state
  if (categories.length === 0) {
    spendingCategoriesEl.textContent = "No expenses recorded this month.";
    return;
  }

  // Find highest category spending
  const highestSpending = Math.max(
    ...categories.map(([category, amount]) => amount),
  );

  // Sort and display categories
  categories
    .sort((a, b) => b[1] - a[1])
    .forEach(([category, amount]) => {
      const categoryEl = document.createElement("div");
      categoryEl.className = "spending-category";

      // Category name and amount
      const info = document.createElement("div");
      info.className = "category-info";

      const name = document.createElement("span");
      name.textContent = category;

      const value = document.createElement("strong");
      value.textContent = currencyFormatter.format(amount);

      info.append(name, value);

      // Progress bar
      const track = document.createElement("div");
      track.className = "progress-track";

      const fill = document.createElement("div");
      fill.className = "progress-fill";

      fill.style.width = `${(amount / highestSpending) * 100}%`;

      track.append(fill);
      categoryEl.append(info, track);

      spendingCategoriesEl.append(categoryEl);
    });
}

// ==========================================
// 14. DELETE TRANSACTIONS
// ==========================================

transactionList.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-transaction");

  if (!deleteBtn) return;

  const transactionId = Number(deleteBtn.dataset.id);

  transactions = transactions.filter((transaction) => {
    return transaction.id !== transactionId;
  });

  renderTransactions();
  updateDashboard();
});

// ==========================================
// 15. INITIAL DASHBOARD RENDER
// ==========================================

renderTransactions();
updateDashboard();
