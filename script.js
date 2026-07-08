const STORAGE_KEY = "expense-tracker-data";
const expenseForm = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const messageEl = document.getElementById("message");
const categoryFilter = document.getElementById("category-filter");
const startDateInput = document.getElementById("start-date");
const endDateInput = document.getElementById("end-date");
const resetFiltersButton = document.getElementById("reset-filters");
const totalExpensesEl = document.getElementById("total-expenses");
const expenseCountEl = document.getElementById("expense-count");
const categorySummaryList = document.getElementById("category-summary-list");
const expenseList = document.getElementById("expense-list");

let expenses = loadExpenses();
let currentFilters = { category: "all", startDate: "", endDate: "" };

initialize();

function initialize() {
  dateInput.value = todayString();
  populateCategoryFilter();
  attachEvents();
  render();
}

function attachEvents() {
  expenseForm.addEventListener("submit", handleAddExpense);
  categoryFilter.addEventListener("change", () => {
    currentFilters.category = categoryFilter.value;
    render();
  });
  startDateInput.addEventListener("change", () => {
    currentFilters.startDate = startDateInput.value;
    render();
  });
  endDateInput.addEventListener("change", () => {
    currentFilters.endDate = endDateInput.value;
    render();
  });
  resetFiltersButton.addEventListener("click", resetFilters);
  expenseList.addEventListener("click", handleExpenseListClick);
}

function handleAddExpense(event) {
  event.preventDefault();

  const amount = parseFloat(amountInput.value);
  const description = descriptionInput.value.trim();
  const category = categoryInput.value.trim() || "Uncategorized";
  const date = dateInput.value || todayString();

  if (!description || Number.isNaN(amount) || amount <= 0) {
    setMessage("Please enter a valid amount and description.");
    return;
  }

  const expense = {
    id: crypto.randomUUID(),
    amount,
    description,
    category: capitalize(category),
    date,
  };

  expenses.unshift(expense);
  saveExpenses();
  populateCategoryFilter();
  resetForm();
  render();
  setMessage(`${expense.description} added successfully.`);
}

function handleExpenseListClick(event) {
  const deleteButton = event.target.closest(".delete-btn");
  if (!deleteButton) return;

  const id = deleteButton.dataset.id;
  expenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses();
  populateCategoryFilter();
  render();
  setMessage("Expense removed.");
}

function resetFilters() {
  currentFilters = { category: "all", startDate: "", endDate: "" };
  categoryFilter.value = "all";
  startDateInput.value = "";
  endDateInput.value = "";
  render();
}

function resetForm() {
  expenseForm.reset();
  dateInput.value = todayString();
  amountInput.focus();
}

function render() {
  const filteredExpenses = getFilteredExpenses();
  renderSummary(filteredExpenses);
  renderExpenseList(filteredExpenses);
}

function getFilteredExpenses() {
  return expenses.filter((expense) => {
    const matchesCategory = currentFilters.category === "all" || expense.category.toLowerCase() === currentFilters.category.toLowerCase();
    const matchesStartDate = !currentFilters.startDate || expense.date >= currentFilters.startDate;
    const matchesEndDate = !currentFilters.endDate || expense.date <= currentFilters.endDate;

    return matchesCategory && matchesStartDate && matchesEndDate;
  });
}

function renderSummary(filteredExpenses) {
  const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const summaryByCategory = filteredExpenses.reduce((summary, expense) => {
    summary[expense.category] = (summary[expense.category] || 0) + expense.amount;
    return summary;
  }, {});

  totalExpensesEl.textContent = formatCurrency(total);
  expenseCountEl.textContent = filteredExpenses.length;

  const categoryEntries = Object.entries(summaryByCategory).sort((a, b) => b[1] - a[1]);
  if (!categoryEntries.length) {
    categorySummaryList.innerHTML = "<li class=\"empty-state\">No expenses match the current filters.</li>";
    return;
  }

  categorySummaryList.innerHTML = categoryEntries
    .map(([name, value]) => `<li><span>${name}</span><strong>${formatCurrency(value)}</strong></li>`)
    .join("");
}

function renderExpenseList(filteredExpenses) {
  if (!filteredExpenses.length) {
    expenseList.innerHTML = '<p class="empty-state">No expenses yet. Add one above to get started.</p>';
    return;
  }

  expenseList.innerHTML = `
    <table class="expense-table">
      <thead>
        <tr>
          <th>Description</th>
          <th>Category</th>
          <th>Date</th>
          <th>Amount</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${filteredExpenses
          .map(
            (expense) => `
              <tr>
                <td>${expense.description}</td>
                <td>${expense.category}</td>
                <td>${expense.date}</td>
                <td>${formatCurrency(expense.amount)}</td>
                <td><button class="delete-btn" data-id="${expense.id}" type="button">Delete</button></td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function populateCategoryFilter() {
  const categories = [...new Set(expenses.map((expense) => expense.category))].sort();
  const currentSelection = categoryFilter.value;
  categoryFilter.innerHTML = '<option value="all">All</option>';

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.toLowerCase();
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  if (currentSelection && currentSelection !== "all") {
    categoryFilter.value = currentSelection;
  }
}

function loadExpenses() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load expenses", error);
    return [];
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function setMessage(text) {
  messageEl.textContent = text;
  window.setTimeout(() => {
    messageEl.textContent = "";
  }, 2200);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-UG", {
    style: "currency",
    currency: "UGX",
    maximumFractionDigits: 0,
  }).format(value);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function todayString() {
  return new Date().toISOString().split("T")[0];
}
