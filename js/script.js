// ========== DATA ==========
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let spendingLimit = parseFloat(localStorage.getItem('spendingLimit')) || 0;

// ========== SAVE TO LOCALSTORAGE ==========
function saveToStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// ========== DARK/LIGHT MODE ==========
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
  document.body.classList.add('dark');
  themeToggle.textContent = '☀️ Light Mode';
}

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// ========== SPENDING LIMIT ==========
const limitInput = document.getElementById('spending-limit');
const limitWarning = document.getElementById('limit-warning');

if (spendingLimit > 0) {
  limitInput.value = spendingLimit;
}

document.getElementById('set-limit-btn').addEventListener('click', () => {
  const val = parseFloat(limitInput.value);
  if (!val || val <= 0) {
    alert('Please enter a valid limit!');
    return;
  }
  spendingLimit = val;
  localStorage.setItem('spendingLimit', spendingLimit);
  renderAll();
});

function checkLimit() {
  const total = transactions.reduce((sum, item) => sum + item.amount, 0);
  if (spendingLimit > 0 && total > spendingLimit) {
    limitWarning.textContent = `⚠️ Warning! You have exceeded your spending limit of $${spendingLimit.toFixed(2)}!`;
  } else {
    limitWarning.textContent = '';
  }
}

// ========== RENDER BALANCE ==========
function renderBalance() {
  const total = transactions.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById('total-balance').textContent = '$' + total.toFixed(2);
}

// ========== SORT TRANSACTIONS ==========
function getSortedTransactions() {
  const sortBy = document.getElementById('sort-by').value;
  const sorted = [...transactions];

  if (sortBy === 'amount-asc') {
    sorted.sort((a, b) => a.amount - b.amount);
  } else if (sortBy === 'amount-desc') {
    sorted.sort((a, b) => b.amount - a.amount);
  } else if (sortBy === 'category') {
    sorted.sort((a, b) => a.category.localeCompare(b.category));
  }

  return sorted;
}

// ========== RENDER TRANSACTION LIST ==========
function renderList() {
  const list = document.getElementById('transaction-list');
  list.innerHTML = '';

  const sorted = getSortedTransactions();

  sorted.forEach((item) => {
    const isOverLimit = spendingLimit > 0 && item.amount > spendingLimit;
    const li = document.createElement('li');
    if (isOverLimit) li.classList.add('over-limit');

    li.innerHTML = `
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-amount">$${item.amount.toFixed(2)}</div>
        <span class="item-category">${item.category}</span>
      </div>
      <button class="delete-btn" onclick="deleteTransaction('${item.name}', ${item.amount}, '${item.category}')">Delete</button>
    `;
    list.appendChild(li);
  });
}

// ========== RENDER CHART ==========
let chart = null;

function renderChart() {
  const categories = ['Food', 'Transport', 'Fun'];
  const totals = categories.map(cat =>
    transactions
      .filter(item => item.category === cat)
      .reduce((sum, item) => sum + item.amount, 0)
  );

  const ctx = document.getElementById('spending-chart').getContext('2d');
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: categories,
      datasets: [{
        data: totals,
        backgroundColor: ['#2ecc71', '#4a90e2', '#f39c12'],
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

// ========== RENDER ALL ==========
function renderAll() {
  renderBalance();
  renderList();
  renderChart();
  checkLimit();
}

// ========== ADD TRANSACTION ==========
document.getElementById('add-btn').addEventListener('click', () => {
  const name = document.getElementById('item-name').value.trim();
  const amount = parseFloat(document.getElementById('item-amount').value);
  const category = document.getElementById('item-category').value;

  // Validasi
  if (!name) {
    alert('Please enter item name!');
    return;
  }
  if (!amount || amount <= 0) {
    alert('Please enter a valid amount!');
    return;
  }

  transactions.push({ name, amount, category });
  saveToStorage();
  renderAll();

  // Reset form
  document.getElementById('item-name').value = '';
  document.getElementById('item-amount').value = '';
  document.getElementById('item-category').value = 'Food';
});

// ========== DELETE TRANSACTION ==========
function deleteTransaction(name, amount, category) {
  const index = transactions.findIndex(
    item => item.name === name && item.amount === amount && item.category === category
  );
  if (index !== -1) {
    transactions.splice(index, 1);
    saveToStorage();
    renderAll();
  }
}

// ========== SORT CHANGE ==========
document.getElementById('sort-by').addEventListener('change', () => {
  renderList();
});

// ========== INIT ==========
renderAll();