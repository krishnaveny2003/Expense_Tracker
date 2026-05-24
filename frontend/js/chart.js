const expenseChart = document.getElementById('expenseChart');

new Chart(expenseChart, {
    type: 'line',

    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],

        datasets: [
            {
                label: 'Expenses',
                data: [900, 1200, 1500, 1100, 1700, 2450],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99,102,241,0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 4,
                pointBackgroundColor: '#6366f1',
                pointRadius: 5
            },
            {
                label: 'Savings',
                data: [500, 700, 850, 920, 1050, 1120],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16,185,129,0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 4,
                pointBackgroundColor: '#10b981',
                pointRadius: 5
            }
        ]
    },

    options: {
        responsive: true,
        plugins: {
            legend: {
                position: 'top'
            }
        }
    }
});

const pieChart = document.getElementById('pieChart');

new Chart(pieChart, {
    type: 'doughnut',

    data: {
        labels: ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment'],

        datasets: [{
            data: [25, 20, 18, 22, 15],
            backgroundColor: [
                '#6366f1',
                '#06b6d4',
                '#8b5cf6',
                '#10b981',
                '#f97316'
            ],
            borderWidth: 0
        }]
    },

    options: {
        responsive: true,
        cutout: '70%',
        plugins: {
            legend: {
                position: 'bottom'
            }
        }
    }
});

