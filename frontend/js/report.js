/* MAIN REPORT CHART */

const mainReportChart = document.getElementById('mainReportChart');

new Chart(mainReportChart, {

    type:'line',

    data:{
        labels:['Jan','Feb','Mar','Apr','May','Jun'],

        datasets:[

            {
                label:'Income',

                data:[90000,100000,120000,110000,130000,140000],

                borderColor:'#16a34a',

                backgroundColor:'rgba(22,163,74,0.08)',

                fill:true,

                tension:0.4,

                borderWidth:3
            },

            {
                label:'Expenses',

                data:[70000,85000,90000,95000,100000,92000],

                borderColor:'#ef4444',

                backgroundColor:'rgba(239,68,68,0.08)',

                fill:true,

                tension:0.4,

                borderWidth:3
            }

        ]
    },

    options:{
        responsive:true,

        plugins:{
            legend:{
                position:'top'
            }
        }
    }
});

/* PIE CHART */

const expensePieChart = document.getElementById('expensePieChart');

new Chart(expensePieChart, {

    type:'doughnut',

    data:{

        labels:['Food','Travel','Shopping','Bills','Entertainment'],

        datasets:[{

            data:[30,20,18,22,10],

            backgroundColor:[
                '#16a34a',
                '#0ea5e9',
                '#8b5cf6',
                '#f97316',
                '#ef4444'
            ],

            borderWidth:0
        }]
    },

    options:{
        responsive:true,

        cutout:'70%',

        plugins:{
            legend:{
                position:'bottom'
            }
        }
    }
});

/* SAVINGS BAR CHART */

const savingChart = document.getElementById('savingChart');

new Chart(savingChart, {

    type:'bar',

    data:{

        labels:['Jan','Feb','Mar','Apr','May','Jun'],

        datasets:[{

            label:'Savings',

            data:[15000,25000,30000,18000,35000,50000],

            backgroundColor:'#16a34a',

            borderRadius:10
        }]
    },

    options:{
        responsive:true,

        plugins:{
            legend:{
                display:false
            }
        }
    }
});

/* EXPORT BUTTON */

const exportBtn = document.querySelector('.export-btn');

exportBtn.addEventListener('click',function(){

    alert('Financial Report Exported Successfully!');
});