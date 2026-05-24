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
        labels: [
            'Education',
            'Food',
            'Transportation',
            'Health',
            'Entertainment'
        ],

        datasets: [{
            data: [20, 25, 18, 22, 15],

            backgroundColor: [
                '#3b82f6', // Education - Blue
                '#f97316', // Food - Orange
                '#06b6d4', // Transportation - Cyan
                '#10b981', // Health - Green
                '#8b5cf6'  // Entertainment - Purple
            ],

            borderWidth: 0
        }]
    },

    options: {
        responsive: true,

        plugins: {
            legend: {
                position: 'bottom'
            }
        },

        cutout: '70%'
    }
});
