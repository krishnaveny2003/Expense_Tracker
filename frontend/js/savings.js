// SAVINGS LINE CHART

const ctx = document.getElementById('savingsChart');

new Chart(ctx, {
    type: 'line',

    data: {
        labels: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'],

        datasets: [{
            label: 'Savings',

            data: [2000, 5000, 7000, 12000, 16000, 17000],

            borderColor: '#15803d',

            backgroundColor: 'rgba(21, 128, 61, 0.15)',

            tension: 0.4,

            fill: true,

            pointBackgroundColor: '#15803d',

            pointRadius: 4
        }]
    },

    options: {
        responsive: true,

        plugins: {
            legend: {
                display: false
            }
        }
    }
});

// DONUT CHART

const donut = document.getElementById('donutChart');

new Chart(donut, {
    type: 'doughnut',

    data: {
        labels: [
            'Emergency Fund',
            'Vacation Fund',
            'Education',
            'Others'
        ],

        datasets: [{
            data: [50, 30, 10, 10],

            backgroundColor: [
                '#15803d',
                '#65a30d',
                '#84cc16',
                '#bbf7d0'
            ],

            borderWidth: 0
        }]
    },

    options: {
        cutout: '65%',

        plugins: {
            legend: {
                position: 'right'
            }
        }
    }
});