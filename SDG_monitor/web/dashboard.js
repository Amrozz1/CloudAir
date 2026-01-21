// /* ==========================================
//    CLOUD AIR - DASHBOARD JAVASCRIPT
//    Handles real-time data updates and charts
//    ========================================== */

// /* ==========================================
//    GLOBAL VARIABLES
//    ========================================== */
// // Store current sensor readings
// let currentData = {
//     temperature: 22.5,
//     humidity: 55,
//     fire: 0,
//     alcohol: 12.3,
//     pollution: 45,
//     filter: 85,
//     aqi: 68,
//     OuterAqi: 72,
//     timestamp: new Date().toLocaleTimeString()
// };

// // Store historical data for charts (last 20 readings)
// let historicalData = [
//     { time: '10:00', temperature: 21, humidity: 50, fire: 0, alcohol: 10, pollution: 40, filter: 88, aqi: 55, OuterAqi: 58 },
//     { time: '10:15', temperature: 21.5, humidity: 52, fire: 0, alcohol: 11, pollution: 42, filter: 87, aqi: 60, OuterAqi: 63 },
//     { time: '10:30', temperature: 22, humidity: 53, fire: 0, alcohol: 11.5, pollution: 44, filter: 86, aqi: 65, OuterAqi: 68 },
//     { time: '10:45', temperature: 22.5, humidity: 55, fire: 0, alcohol: 12.3, pollution: 45, filter: 85, aqi: 68, OuterAqi: 72 }
// ];

// // Store system alerts
// let alerts = [
//     { id: 1, type: 'info', message: 'System operating normally', time: '10:30' }
// ];

// // Store chart instances for updates
// let environmentalChart;
// let aqiTrendChart;
// let OuterAqiChart;
// let alcoholFireChart;
// let filterChart;

// /* ==========================================
//    INITIALIZATION FUNCTION
//    Called when page loads
//    ========================================== */
// document.addEventListener('DOMContentLoaded', function() {
//     // Load and display user location
//     loadUserLocation();
    
//     // Initialize all charts
//     initializeCharts();
    
//     // Update display with initial data
//     updateDisplay();
    
//     // Start real-time data simulation
//     startDataSimulation();
// });

// /* ==========================================
//    LOCATION MANAGEMENT
//    ========================================== */
// /**
//  * Function: loadUserLocation
//  * Purpose: Retrieve and display user's location from localStorage
//  */
// function loadUserLocation() {
//     // Try to get location from localStorage (set on home page)
//     const savedLocation = localStorage.getItem('userLocation');
    
//     // Get the location display element
//     const locationDisplay = document.getElementById('locationDisplay');
    
//     // If location was saved, display it; otherwise use default
//     if (savedLocation) {
//         locationDisplay.textContent = savedLocation;
//     } else {
//         // Default location if none was set
//         locationDisplay.textContent = 'Alexandria, Egypt';
//     }
// }

// /* ==========================================
//    DATA GENERATION AND UPDATES
//    ========================================== */
// /**
//  * Function: generateRandomData
//  * Purpose: Simulate sensor readings with random values
//  * Returns: Object with sensor readings
//  */
// function generateRandomData() {
//     const newTime = new Date().toLocaleTimeString();
    
//     return {
//         // Temperature: Random value between 18 and 28°C
//         temperature: (Math.random() * 10 + 18).toFixed(1),
//         // Humidity: Random value between 40 and 70%
//         humidity: Math.floor(Math.random() * 30 + 40),
//         // Fire: Random value between 0 and 3 (low risk)
//         fire: Math.floor(Math.random() * 4),
//         // Alcohol: Random value between 8 and 20 ppm
//         alcohol: (Math.random() * 12 + 8).toFixed(1),
//         // Pollution: Random value between 30 and 80 ppm
//         pollution: Math.floor(Math.random() * 50 + 30),
//         // Filter: Random value between 75 and 95%
//         filter: Math.floor(Math.random() * 20 + 75),
//         // AQI: Random value between 50 and 100
//         aqi: Math.floor(Math.random() * 50 + 50),
//         // Outer AQI: Similar to current AQI with slight variation
//         OuterAqi: Math.floor(Math.random() * 50 + 52),
//         timestamp: newTime
//     };
// }

// /**
//  * Function: startDataSimulation
//  * Purpose: Start interval that updates data every 3 seconds
//  */
// function startDataSimulation() {
//     // setInterval runs a function repeatedly at specified interval
//     setInterval(function() {
//         // Generate new random data
//         const newData = generateRandomData();
        
//         // Update current data
//         currentData = newData;
        
//         // Add to historical data for charts
//         historicalData.push({
//             time: newData.timestamp,
//             temperature: parseFloat(newData.temperature),
//             humidity: newData.humidity,
//             fire: newData.fire,
//             alcohol: parseFloat(newData.alcohol),
//             pollution: newData.pollution,
//             filter: newData.filter,
//             aqi: newData.aqi,
//             OuterAqi: newData.OuterAqi
//         });
        
//         // Keep only last 10 readings to prevent memory issues
//         if (historicalData.length > 10) {
//             historicalData.shift(); // Remove oldest reading
//         }
        
//         // Update all displays and charts
//         updateDisplay();
//         updateCharts();
        
//         // Check if any alerts should be triggered
//         checkAlerts(newData);
        
//     }, 3000); // 3000 milliseconds = 3 seconds
// }

// /* ==========================================
//    DISPLAY UPDATE FUNCTIONS
//    ========================================== */
// /**
//  * Function: updateDisplay
//  * Purpose: Update all sensor values and status on the page
//  */
// function updateDisplay() {
//     // Update timestamp
//     document.getElementById('lastUpdate').textContent = currentData.timestamp;
    
//     // Update AQI value and status
//     document.getElementById('aqiValue').textContent = currentData.aqi;
    
//     // Get AQI status (Good, Moderate, etc.) and color
//     const aqiStatus = getAQIStatus(currentData.aqi);
//     const aqiStatusElement = document.getElementById('aqiStatus');
//     aqiStatusElement.textContent = aqiStatus.text;
//     aqiStatusElement.style.color = aqiStatus.color;
    
//     // Also color the AQI value
//     document.getElementById('aqiValue').style.color = aqiStatus.color;
    
//     // Update individual sensor values
//     document.getElementById('tempValue').textContent = currentData.temperature;
//     document.getElementById('humidityValue').textContent = currentData.humidity;
//     document.getElementById('fireValue').textContent = currentData.fire;
//     document.getElementById('alcoholValue').textContent = currentData.alcohol;
//     document.getElementById('pollutionValue').textContent = currentData.pollution;
//     document.getElementById('filterValue').textContent = currentData.filter;
// }

// /**
//  * Function: getAQIStatus
//  * Purpose: Determine AQI status and color based on value
//  * Parameters: aqi - Air Quality Index number
//  * Returns: Object with text and color
//  */
// function getAQIStatus(aqi) {
//     // AQI ranges based on EPA standards
//     if (aqi <= 50) {
//         return { text: 'Good', color: '#10b981' }; // Green
//     } else if (aqi <= 100) {
//         return { text: 'Moderate', color: '#f59e0b' }; // Yellow
//     } else if (aqi <= 150) {
//         return { text: 'Unhealthy for Sensitive', color: '#f97316' }; // Orange
//     } else {
//         return { text: 'Unhealthy', color: '#ef4444' }; // Red
//     }
// }

// /* ==========================================
//    ALERT SYSTEM
//    ========================================== */
// /**
//  * Function: checkAlerts
//  * Purpose: Check if sensor values exceed thresholds and create alerts
//  * Parameters: data - Current sensor readings
//  */
// function checkAlerts(data) {
//     // Check if temperature exceeds threshold (27°C)
//     if (data.temperature > 27) {
//         addAlert('warning', `High temperature detected: ${data.temperature}°C`, data.timestamp);
//     }
    
//     // Check if humidity exceeds threshold (65%)
//     if (data.humidity > 65) {
//         addAlert('warning', `High humidity detected: ${data.humidity}%`, data.timestamp);
//     }
    
//     // Check if fire level is detected (> 2) butt i have a decimal values so >150 means unhealthy
//     if (data.fire >= 100 && data.fire <= 200) {
        
//         addAlert('critical', `smoke detected ! concentration(slight): ${data.fire}`, data.timestamp);
//     }
//     if (data.fire > 200 && data.fire < 400) {
        
//         addAlert('critical', `smoke detected ! concentration(high): ${data.fire}`, data.timestamp);
//     }
//     if (data.fire > 400) {
        
//         addAlert('critical', `Fire detected ! sensor value : ${data.fire}`, data.timestamp);
//     }
    
//     // Check if alcohol exceeds threshold (~40 ppm)
//     if (data.alcohol > 40) {
//         addAlert('warning', `High alcohol level detected: ${data.alcohol} ppm`, data.timestamp);
//     }
    
//     // Check if pollution exceeds threshold (70 ppm)
//     if (data.pollution > 70) {
//         addAlert('warning', `High pollution detected: ${data.pollution} ppm`, data.timestamp);
//     }
    
//     // Check if filter needs attention (< 80%)
//     if (data.filter < 80) {
//         addAlert('info', `Filter efficiency low: ${data.filter}% - Consider maintenance`, data.timestamp);
//     }
// }

// /**
//  * Function: addAlert
//  * Purpose: Add a new alert to the system
//  * Parameters: type - 'critical', 'warning' or 'info', message - Alert text, time - Timestamp
//  */
// function addAlert(type, message, time) {
//     // Create new alert object
//     const newAlert = {
//         id: Date.now(), // Use timestamp as unique ID
//         type: type,
//         message: message,
//         time: time
//     };
    
//     // Add to beginning of alerts array
//     alerts.unshift(newAlert);
    
//     // Keep only last 5 alerts
//     if (alerts.length > 5) {
//         alerts.pop(); // Remove oldest alert
//     }
    
//     // Update alerts display
//     displayAlerts();
// }

// /**
//  * Function: displayAlerts
//  * Purpose: Render all alerts to the page
//  */
// function displayAlerts() {
//     // Get the alerts container element
//     const alertsContainer = document.getElementById('alertsContainer');
    
//     // Clear existing alerts
//     alertsContainer.innerHTML = '';
    
//     // Loop through each alert and create HTML
//     alerts.forEach(function(alert) {
//         // Create alert div element
//         const alertDiv = document.createElement('div');
        
//         // Set styles based on alert type
//         let bgColor, borderColor;
//         if (alert.type === 'critical') {
//             bgColor = 'rgba(239, 68, 68, 0.2)';
//             borderColor = 'rgba(239, 68, 68, 0.4)';
//         } else if (alert.type === 'warning') {
//             bgColor = 'rgba(245, 158, 11, 0.2)';
//             borderColor = 'rgba(245, 158, 11, 0.4)';
//         } else {
//             bgColor = 'rgba(59, 130, 246, 0.2)';
//             borderColor = 'rgba(59, 130, 246, 0.4)';
//         }
        
//         // Apply styles to alert div
//         alertDiv.style.cssText = `
//             padding: 1rem;
//             background: ${bgColor};
//             backdrop-filter: blur(10px);
//             border-radius: 15px;
//             border: 1px solid ${borderColor};
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//         `;
        
//         // Set alert HTML content
//         alertDiv.innerHTML = `
//             <span style="font-weight: 500;">${alert.message}</span>
//             <span style="font-size: 0.85rem; color: rgba(255, 255, 255, 0.7);">${alert.time}</span>
//         `;
        
//         // Add alert to container
//         alertsContainer.appendChild(alertDiv);
//     });
// }

// /* ==========================================
//    CHART INITIALIZATION
//    Using Chart.js library
//    ========================================== */
// /**
//  * Function: initializeCharts
//  * Purpose: Create all charts on the dashboard
//  */
// function initializeCharts() {
//     // Initialize Environmental Conditions Chart
//     initEnvironmentalChart();
    
//     // Initialize AQI Trend Chart
//     initAQITrendChart();
    
//     // Initialize Outer AQI Chart
//     initOuterAQIChart();
    
//     // Initialize Alcohol & Fire Chart
//     initAlcoholFireChart();
    
//     // Initialize Filter Chart
//     initFilterChart();
// }

// /**
//  * Function: initEnvironmentalChart
//  * Purpose: Create multi-line chart for Temperature, Humidity, and Pollution
//  */
// function initEnvironmentalChart() {
//     // Get canvas element
//     const ctx = document.getElementById('environmentalChart').getContext('2d');
    
//     // Create chart with Chart.js
//     environmentalChart = new Chart(ctx, {
//         type: 'line', // Line chart type
//         data: {
//             // X-axis labels (time)
//             labels: historicalData.map(d => d.time),
//             // Multiple datasets for different sensors
//             datasets: [
//                 {
//                     label: 'Temperature (°C)',
//                     data: historicalData.map(d => d.temperature),
//                     borderColor: '#ef4444', // Red
//                     backgroundColor: 'rgba(239, 68, 68, 0.1)',
//                     borderWidth: 2,
//                     tension: 0.4, // Curved lines
//                     yAxisID: 'y'
//                 },
//                 {
//                     label: 'Humidity (%)',
//                     data: historicalData.map(d => d.humidity),
//                     borderColor: '#3b82f6', // Blue
//                     backgroundColor: 'rgba(59, 130, 246, 0.1)',
//                     borderWidth: 2,
//                     tension: 0.4,
//                     yAxisID: 'y'
//                 },
//                 {
//                     label: 'Pollution (ppm)',
//                     data: historicalData.map(d => d.pollution),
//                     borderColor: '#10b981', // Green
//                     backgroundColor: 'rgba(16, 185, 129, 0.1)',
//                     borderWidth: 2,
//                     tension: 0.4,
//                     yAxisID: 'y'
//                 }
//             ]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     labels: { color: 'rgba(255, 255, 255, 0.9)' }
//                 }
//             },
//             scales: {
//                 x: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 },
//                 y: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 }
//             }
//         }
//     });
// }

// /**
//  * Function: initAQITrendChart
//  * Purpose: Create area chart for AQI values
//  */
// function initAQITrendChart() {
//     const ctx = document.getElementById('aqiTrendChart').getContext('2d');
    
//     aqiTrendChart = new Chart(ctx, {
//         type: 'line',
//         data: {
//             labels: historicalData.map(d => d.time),
//             datasets: [{
//                 label: 'Current AQI',
//                 data: historicalData.map(d => d.aqi),
//                 borderColor: '#8b5cf6', // Purple
//                 backgroundColor: 'rgba(139, 92, 246, 0.3)',
//                 borderWidth: 2,
//                 fill: true, // Fill area under line
//                 tension: 0.4
//             }]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     labels: { color: 'rgba(255, 255, 255, 0.9)' }
//                 }
//             },
//             scales: {
//                 x: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 },
//                 y: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 }
//             }
//         }
//     });
// }

// /**
//  * Function: initOuterAQIChart
//  * Purpose: Create chart comparing current and Outer AQI
//  */
// function initOuterAQIChart() {
//     const ctx = document.getElementById('OuterAqiChart').getContext('2d');
    
//     OuterAqiAqiChart = new Chart(ctx, {
//         type: 'line',
//         data: {
//             labels: historicalData.map(d => d.time),
//             datasets: [
//                 // {
//                 //     label: 'Current AQI',
//                 //     data: historicalData.map(d => d.aqi),
//                 //     borderColor: '#8b5cf6', // Purple
//                 //     backgroundColor: 'rgba(139, 92, 246, 0.1)',
//                 //     borderWidth: 2,
//                 //     tension: 0.4
//                 // },
//                 {
//                     label: 'Outer AQI',
//                     data: historicalData.map(d => d.OuterAqi),
//                     borderColor: '#ec4899', // Pink
//                     backgroundColor: 'rgba(236, 72, 153, 0.1)',
//                     borderWidth: 2,
//                     borderDash: [5, 5], // Dashed line
//                     tension: 0.4
//                 }
//             ]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     labels: { color: 'rgba(255, 255, 255, 0.9)' }
//                 }
//             },
//             scales: {
//                 x: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 },
//                 y: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 }
//             }
//         }
//     });
// }

// /**
//  * Function: initAlcoholFireChart
//  * Purpose: Create dual-axis chart for Alcohol and Fire levels
//  */
// function initAlcoholFireChart() {
//     const ctx = document.getElementById('alcoholFireChart').getContext('2d');
    
//     alcoholFireChart = new Chart(ctx, {
//         type: 'line',
//         data: {
//             labels: historicalData.map(d => d.time),
//             datasets: [
//                 {
//                     label: 'Alcohol (ppm)',
//                     data: historicalData.map(d => d.alcohol),
//                     borderColor: '#f59e0b', // Orange
//                     backgroundColor: 'rgba(245, 158, 11, 0.1)',
//                     borderWidth: 2,
//                     yAxisID: 'y',
//                     tension: 0.4
//                 },
//                 {
//                     label: 'Fire Level',
//                     data: historicalData.map(d => d.fire),
//                     borderColor: '#ef4444', // Red
//                     backgroundColor: 'rgba(239, 68, 68, 0.1)',
//                     borderWidth: 2,
//                     yAxisID: 'y1',
//                     tension: 0.4
//                 }
//             ]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             interaction: {
//                 mode: 'index',
//                 intersect: false
//             },
//             plugins: {
//                 legend: {
//                     labels: { color: 'rgba(255, 255, 255, 0.9)' }
//                 }
//             },
//             scales: {
//                 x: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 },
//                 y: {
//                     type: 'linear',
//                     position: 'left',
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' },
//                     title: {
//                         display: true,
//                         text: 'Alcohol (ppm)',
//                         color: 'rgba(255, 255, 255, 0.7)'
//                     }
//                 },
//                 y1: {
//                     type: 'linear',
//                     position: 'right',
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { display: false },
//                     title: {
//                         display: true,
//                         text: 'Fire Level',
//                         color: 'rgba(255, 255, 255, 0.7)'
//                     }
//                 }
//             }
//         }
//     });
// }

// /**
//  * Function: initFilterChart
//  * Purpose: Create line chart showing filter performance over time
//  */
// function initFilterChart() {
//     const ctx = document.getElementById('filterChart').getContext('2d');
    
//     filterChart = new Chart(ctx, {
//         type: 'line',
//         data: {
//             labels: historicalData.map(d => d.time),
//             datasets: [{
//                 label: 'Filter Efficiency (%)',
//                 data: historicalData.map(d => d.filter),
//                 borderColor: '#10b981', // Green
//                 backgroundColor: 'rgba(16, 185, 129, 0.3)',
//                 borderWidth: 2,
//                 fill: true,
//                 tension: 0.4
//             }]
//         },
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     labels: { color: 'rgba(255, 255, 255, 0.9)' }
//                 }
//             },
//             scales: {
//                 x: {
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 },
//                 y: {
//                     min: 0,
//                     max: 100,
//                     ticks: { color: 'rgba(255, 255, 255, 0.7)' },
//                     grid: { color: 'rgba(255, 255, 255, 0.1)' }
//                 }
//             }
//         }
//     });
// }

// /* ==========================================
//    CHART UPDATE FUNCTIONS
//    ========================================== */
// /**
//  * Function: updateCharts
//  * Purpose: Update all charts with new data
//  */
// function updateCharts() {
//     // Update Environmental Chart
//     updateEnvironmentalChart();
    
//     // Update AQI Trend Chart
//     updateAQITrendChart();
    
//     // Update Outer AQI Chart
//     updateOuterAQIChart();
    
//     // Update Alcohol & Fire Chart
//     updateAlcoholFireChart();
    
//     // Update Filter Chart
//     updateFilterChart();
// }

// /**
//  * Function: updateEnvironmentalChart
//  * Purpose: Update environmental conditions chart with latest data
//  */
// function updateEnvironmentalChart() {
//     // Update labels (time values)
//     environmentalChart.data.labels = historicalData.map(d => d.time);
    
//     // Update Temperature dataset
//     environmentalChart.data.datasets[0].data = historicalData.map(d => d.temperature);
    
//     // Update Humidity dataset
//     environmentalChart.data.datasets[1].data = historicalData.map(d => d.humidity);
    
//     // Update Pollution dataset
//     environmentalChart.data.datasets[2].data = historicalData.map(d => d.pollution);
    
//     // Redraw chart with animation
//     environmentalChart.update('none'); // 'none' for no animation, smoother updates
// }

// /**
//  * Function: updateAQITrendChart
//  * Purpose: Update AQI trend chart with latest data
//  */
// function updateAQITrendChart() {
//     aqiTrendChart.data.labels = historicalData.map(d => d.time);
//     aqiTrendChart.data.datasets[0].data = historicalData.map(d => d.aqi);
//     aqiTrendChart.update('none');
// }

// /**
//  * Function: updateOuterAQIChart
//  * Purpose: Update Outer AQI chart with latest data
//  */
// function updateOuterAQIChart() {
//     OuterAqiChart.data.labels = historicalData.map(d => d.time);
//     OuterAqiChart.data.datasets[0].data = historicalData.map(d => d.aqi);
//     OuterAqiChart.data.datasets[1].data = historicalData.map(d => d.OuterAqi);
//     OuterAqiChart.update('none');
// }

// /**
//  * Function: updateAlcoholFireChart
//  * Purpose: Update alcohol and fire chart with latest data
//  */
// function updateAlcoholFireChart() {
//     alcoholFireChart.data.labels = historicalData.map(d => d.time);
//     alcoholFireChart.data.datasets[0].data = historicalData.map(d => d.alcohol);
//     alcoholFireChart.data.datasets[1].data = historicalData.map(d => d.fire);
//     alcoholFireChart.update('none');
// }

// /**
//  * Function: updateFilterChart
//  * Purpose: Update filter performance chart with latest data
//  */
// function updateFilterChart() {
//     filterChart.data.labels = historicalData.map(d => d.time);
//     filterChart.data.datasets[0].data = historicalData.map(d => d.filter);
//     filterChart.update('none');
// }

// // Initialize alerts display when page loads
// displayAlerts();



// dashboard.js
const API_BASE = 'http://CLOUDHOST:3000/api'; // replace huawei cloud api URL
const deviceId = localStorage.getItem('deviceId') || 'your_device_id_here';

document.getElementById('deviceId').textContent = deviceId;

let chartMq2, chartMq3, chartMq135, chartTemp;
let timeWindow = []; // timestamps
let mq2Series = [], mq3Series = [], mq135Series = [], tempSeries = [];

function createCharts() {
  const common = (ctx, label) => new Chart(ctx, {
    type: 'line',
    data: { labels: timeWindow, datasets: [{ label, data: [] }] },
    options: { animation: false, scales: { x: { display: true }, y: { beginAtZero: true } } }
  });

  chartMq2 = common(document.getElementById('chartMq2').getContext('2d'), 'MQ2 ppm');
  chartMq3 = common(document.getElementById('chartMq3').getContext('2d'), 'MQ3 ppm');
  chartMq135 = common(document.getElementById('chartMq135').getContext('2d'), 'MQ135 ppm (in/out combined)');
  chartTemp = common(document.getElementById('chartTemp').getContext('2d'), 'Temperature °C');
}

function updateCharts() {
  // limit shown points to 60
  const maxPoints = 200;
  chartMq2.data.labels = timeWindow.slice(-maxPoints);
  chartMq2.data.datasets[0].data = mq2Series.slice(-maxPoints);
  chartMq2.update('none');

  chartMq3.data.labels = timeWindow.slice(-maxPoints);
  chartMq3.data.datasets[0].data = mq3Series.slice(-maxPoints);
  chartMq3.update('none');

  chartMq135.data.labels = timeWindow.slice(-maxPoints);
  // represent MQ135 as "in - out" or show in series combined
  // we'll push in as positive values (in) and out as negative small to visualize
  chartMq135.data.datasets[0].data = mq135Series.slice(-maxPoints);
  chartMq135.update('none');

  chartTemp.data.labels = timeWindow.slice(-maxPoints);
  chartTemp.data.datasets[0].data = tempSeries.slice(-maxPoints);
  chartTemp.update('none');
}

function addReadingToTable(r) {
  const tbody = document.querySelector('#readingsTable tbody');
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${r.ts}</td>
    <td>${r.mq2_ppm}</td>
    <td>${r.mq3_ppm}</td>
    <td>${r.mq135_in_ppm}</td>
    <td>${r.mq135_out_ppm}</td>
    <td>${r.temperature_c ?? '-'}</td>
    <td>${r.humidity_pct ?? '-'}</td>
    <td>${r.condition}</td>
    <td>${r.efficiency_percent}</td>`;
  // insert at top
  tbody.insertBefore(tr, tbody.firstChild);
  // limit rows
  while (tbody.children.length > 100) tbody.removeChild(tbody.lastChild);
}

function showAlerts(reading) {
  const box = document.getElementById('alertsBox');
  box.innerHTML = '';
  const alerts = [];
  if (reading.mq2_ppm > 300) alerts.push('MQ2 level high');
  if (reading.mq3_ppm > 200) alerts.push('MQ3 level high');
  if (reading.mq135_in_ppm > 150) alerts.push('MQ135 level high (inlet)');
  if (reading.temperature_c && reading.temperature_c > 45) alerts.push('Temperature high');
  if (reading.humidity_pct && reading.humidity_pct > 85) alerts.push('Humidity high');

  if (alerts.length) {
    box.innerHTML = alerts.join(' • ');
  } else {
    box.innerHTML = 'No alerts';
  }
}

async function fetchLatest() {
  try {
    const res = await fetch(`${API_BASE}/readings/latest?deviceId=${encodeURIComponent(deviceId)}`);
    if (!res.ok) { console.warn('latest fetch failed', res.status); return; }
    const json = await res.json();
    // json is the full reading as written by FunctionGraph
    const c = json.calibrated;
    const metrics = json.metrics || {};
    const ts = json.ts;

    // update summary
    document.getElementById('condition').textContent = json.condition;
    document.getElementById('efficiency').textContent = (metrics.efficiency ?? '-') + '%';

    // append to series
    timeWindow.push(ts);
    mq2Series.push(c.mq2_ppm);
    mq3Series.push(c.mq3_ppm);
    // for mq135 series we show IN value
    mq135Series.push(c.mq135_in_ppm);
    tempSeries.push(c.temperature_c ?? 0);

    // update charts and table
    updateCharts();
    addReadingToTable({
      ts,
      mq2_ppm: c.mq2_ppm,
      mq3_ppm: c.mq3_ppm,
      mq135_in_ppm: c.mq135_in_ppm,
      mq135_out_ppm: c.mq135_out_ppm,
      temperature_c: c.temperature_c,
      humidity_pct: c.humidity_pct,
      condition: json.condition,
      efficiency_percent: metrics.efficiency
    });

    showAlerts(c);
  } catch (err) {
    console.error('fetchLatest error', err);
  }
}

// load history (small)
async function loadHistory() {
  try {
    const res = await fetch(`${API_BASE}/readings/history?deviceId=${encodeURIComponent(deviceId)}&limit=50`);
    if (!res.ok) return;
    const j = await res.json();
    if (!j.readings) return;
    // populate arrays from oldest -> newest
    for (const r of j.readings) {
      timeWindow.push(r.ts);
      mq2Series.push(r.mq2_ppm);
      mq3Series.push(r.mq3_ppm);
      mq135Series.push(r.mq135_in_ppm);
      tempSeries.push(r.temperature_c ?? 0);
      addReadingToTable({
        ts: r.ts,
        mq2_ppm: r.mq2_ppm,
        mq3_ppm: r.mq3_ppm,
        mq135_in_ppm: r.mq135_in_ppm,
        mq135_out_ppm: r.mq135_out_ppm,
        temperature_c: r.temperature_c,
        humidity_pct: r.humidity_pct,
        condition: r.condition,
        efficiency_percent: r.efficiency_percent
      });
    }
    updateCharts();
  } catch (err) {
    console.error('loadHistory error', err);
  }
}

// init
createCharts();
loadHistory().then(() => {
  fetchLatest();
  // poll every 3 seconds
  setInterval(fetchLatest, 3000);
});
