const BASE_URL = 'http://localhost:8082/api';
let editMode = false;
let editId = null;
let myChart = null;
let isSignUpMode = false;

document.addEventListener('DOMContentLoaded', () => {
    checkTokenSession();
    document.getElementById('auth-form').addEventListener('submit', handleAuthSubmit);
    document.getElementById('transaction-form').addEventListener('submit', handleFormSubmit);

    // Live NLP Engine Listener (Description Blurring Event)
    document.getElementById('description').addEventListener('blur', (e) => {
        const text = e.target.value;
        if(text.trim().length > 2) {
            fetchWithAuth(`${BASE_URL}/ai-planner/auto-categorize?description=${encodeURIComponent(text)}`)
                .then(res => res.json())
                .then(data => {
                    document.getElementById('category').value = data.category;
                });
        }
    });
});

// Helper function to hit secure APIs using intercept bearer token context
function fetchWithAuth(url, options = {}) {
    const token = localStorage.getItem('token');
    if (!options.headers) {
        options.headers = {};
    }
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }
    return fetch(url, options).then(response => {
        if (response.status === 401) {
            handleLogout(); 
            throw new Error("Unauthorized Token Context! Redirecting to auth routing...");
        }
        return response;
    });
}

// Session profile tracking validation anchor
function checkTokenSession() {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    if (token && username) {
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('dashboard-container').style.display = 'block';
        document.getElementById('welcome-user').innerText = `| Welcome, ${username}`;
        fetchTransactions();
    } else {
        document.getElementById('auth-container').style.display = 'flex';
        document.getElementById('dashboard-container').style.display = 'none';
    }
}

// Dynamic display fields shifter rule
function toggleAuthMode() {
    isSignUpMode = !isSignUpMode;
    const emailGroup = document.getElementById('email-group');
    const subtitle = document.getElementById('auth-subtitle');
    const btn = document.getElementById('auth-btn');
    const toggleText = document.getElementById('auth-toggle-text');
    const toggleBtn = document.getElementById('auth-toggle-btn');

    if (isSignUpMode) {
        emailGroup.style.display = 'block';
        subtitle.innerText = "Create a secure investor profile to get started.";
        btn.innerText = "Sign Up";
        toggleText.innerText = "Already have an account?";
        toggleBtn.innerText = "Sign In";
    } else {
        emailGroup.style.display = 'none';
        subtitle.innerText = "Welcome back! Please login to your wealth dashboard.";
        btn.innerText = "Sign In";
        toggleText.innerText = "Don't have an account?";
        toggleBtn.innerText = "Sign Up";
    }
}

// Security dispatch caller
function handleAuthSubmit(e) {
    e.preventDefault();
    const username = document.getElementById('auth-username').value;
    const password = document.getElementById('auth-password').value;
    
    if (isSignUpMode) {
        const email = document.getElementById('auth-email').value;
        fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password, email })
        }).then(res => {
            if (res.ok) {
                alert("Registration successful! Sign In now.");
                toggleAuthMode();
            } else { res.text().then(txt => alert(txt)); }
        });
    } else {
        fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        })
        .then(res => {
            if (res.ok) return res.json();
            else throw new Error("Invalid credentials passed!");
        })
        .then(data => {
            localStorage.setItem('token', data.token);
            localStorage.setItem('username', data.username);
            checkTokenSession();
        })
        .catch(err => alert(err.message));
    }
}

function handleLogout() {
    localStorage.clear();
    checkTokenSession();
}

function fetchTransactions() {
    fetchWithAuth(`${BASE_URL}/transactions`)
        .then(res => res.json())
        .then(data => updateDashboard(data))
        .catch(err => console.error(err));
}

// Integrated Math Metrics Aggregator Block
function updateDashboard(transactions) {
    const tableBody = document.getElementById('transaction-table-body');
    tableBody.innerHTML = '';

    let income = 0, expense = 0;
    let categoryData = {};

    transactions.forEach(t => {
        const amt = parseFloat(t.amount);
        if (t.type === 'INCOME') {
            income += amt;
        } else {
            expense += amt;
            categoryData[t.category] = (categoryData[t.category] || 0) + amt;
        }

        const badgeClass = t.type === 'INCOME' ? 'badge-income' : 'badge-expense';
        
        const row = `
            <tr class="border-bottom">
                <td><strong>${t.category}</strong><br><small class="text-muted">${t.description || ''}</small></td>
                <td><span class="badge ${badgeClass}">${t.type}</span></td>
                <td class="${t.type === 'INCOME' ? 'text-success fw-bold' : 'text-danger fw-bold'}">₹${amt.toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-light border me-1" onclick="prepareEdit(${t.id}, '${t.category}', '${t.type}', ${t.amount}, '${t.description || ''}')">✏️</button>
                    <button class="btn btn-sm btn-light border text-danger" onclick="deleteTransaction(${t.id})">🗑️</button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });

    document.getElementById('total-income').innerText = `₹${income.toFixed(2)}`;
    document.getElementById('total-expense').innerText = `₹${expense.toFixed(2)}`;
    document.getElementById('net-balance').innerText = `₹${(income - expense).toFixed(2)}`;

    // Analytics Percentage Logic Core
    const displayIncome = income > 0 ? income : 60000; 
    const burnRate = Math.min((expense / displayIncome) * 100, 100);
    const savingsRate = Math.max(((displayIncome - expense) / displayIncome) * 100, 0);

    if (document.getElementById('burn-rate-text')) {
        document.getElementById('burn-rate-text').innerText = `${burnRate.toFixed(1)}%`;
        document.getElementById('burn-rate-bar').style.width = `${burnRate}%`;
    }
    if (document.getElementById('savings-rate-text')) {
        document.getElementById('savings-rate-text').innerText = `${savingsRate.toFixed(1)}%`;
        document.getElementById('savings-rate-bar').style.width = `${savingsRate}%`;
    }

    const healthBadge = document.getElementById('health-badge');
    if (healthBadge) {
        if (burnRate >= 80) {
            healthBadge.innerText = "🚨 CRITICAL STATUS: High Burn Velocity!";
            healthBadge.style.background = "#fee2e2"; healthBadge.style.color = "#991b1b";
        } else if (burnRate >= 50 && burnRate < 80) {
            healthBadge.innerText = "⚠️ WARNING STATUS: Moderate Budget Leak.";
            healthBadge.style.background = "#fef3c7"; healthBadge.style.color = "#92400e";
        } else {
            healthBadge.innerText = "🟢 EXCELLENT STATUS: Wealth Growth Optimized!";
            healthBadge.style.background = "#d1e7dd"; healthBadge.style.color = "#0f5132";
        }
    }

    renderChart(categoryData);
}

function renderChart(categoryData) {
    const ctx = document.getElementById('analyticsChart').getContext('2d');
    const labels = Object.keys(categoryData);
    const dataValues = Object.values(categoryData);

    if (myChart) { myChart.destroy(); }
    if(labels.length === 0) { labels.push("No Expenses"); dataValues.push(1); }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: dataValues,
                backgroundColor: ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'],
                borderWidth: 2, borderColor: '#ffffff'
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            responsive: true, maintainAspectRatio: false
        }
    });
}

function analyzeGoal() {
    const cost = document.getElementById('target-cost').value;
    const months = document.getElementById('target-time').value;
    const item = document.getElementById('target-item').value;

    if (!cost || !months || !item) {
        alert("Bhai pehle details daalo!"); return;
    }

    fetchWithAuth(`${BASE_URL}/ai-planner/affordability?targetAmount=${cost}&months=${months}`)
        .then(res => res.json())
        .then(data => {
            const outputDiv = document.getElementById('ai-output');
            const list = document.getElementById('ai-insights-list');
            list.innerHTML = '';
            
            data.insights.forEach(insight => {
                let formattedText = insight.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                list.innerHTML += `<div class="ai-bullet">🔷 ${formattedText}</div>`;
            });
            outputDiv.style.display = 'block';
        })
        .catch(error => console.error('Error:', error));
}

function handleFormSubmit(e) {
    e.preventDefault();
    const transactionData = {
        userId: 1, 
        type: document.getElementById('type').value,
        category: document.getElementById('category').value,
        amount: parseFloat(document.getElementById('amount').value),
        description: document.getElementById('description').value,
        date: new Date().toISOString().split('T')[0]
    };

    let url = `${BASE_URL}/transactions`; 
    let method = 'POST';
    if (editMode) { url = `${BASE_URL}/transactions/${editId}`; method = 'PUT'; }

    fetchWithAuth(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transactionData)
    }).then(response => {
        if (response.ok) { resetForm(); fetchTransactions(); }
    });
}

function deleteTransaction(id) {
    if (confirm('Delete karein?')) {
        fetchWithAuth(`${BASE_URL}/transactions/${id}`, { method: 'DELETE' }).then(response => {
            if (response.ok) fetchTransactions();
        });
    }
}

function prepareEdit(id, category, type, amount, description) {
    document.getElementById('type').value = type;
    document.getElementById('category').value = category;
    document.getElementById('amount').value = amount;
    document.getElementById('description').value = description;
    document.querySelector('#transaction-form button').innerText = "Update Data";
    editMode = true; editId = id;
}

function resetForm() {
    document.getElementById('transaction-form').reset();
    document.querySelector('#transaction-form button').innerText = "Save Data";
    editMode = false; editId = null;
}