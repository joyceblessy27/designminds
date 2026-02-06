window.addEventListener('load', () => {
    // Only run when dashboard elements are present
    const gasEl = document.getElementById('gasValue');
    if (!gasEl) return;

    // Simulated gas history (replace with ESP data later)
    const gasData = [
        { time: '10:00', gas: 180 },
        { time: '10:10', gas: 260 },
        { time: '10:20', gas: 520 },
        { time: '10:30', gas: 610 }
    ];

    const latest = gasData[gasData.length - 1].gas;

    const statusEl = document.getElementById('status');
    const alertBox = document.getElementById('alertBox');
    const analysisEl = document.getElementById('analysis');
    const lastAlertText = document.getElementById('lastAlertText');
    const ackBtn = document.getElementById('acknowledgeBtn');

    gasEl.textContent = `${latest} ppm`;

    // STATUS + ALERT
    if (latest < 400) {
        statusEl.textContent = 'SAFE';
        statusEl.className = 'status safe';
        if (alertBox) alertBox.style.display = 'none';
        if (lastAlertText) lastAlertText.textContent = 'No alerts detected';
    } else {
        statusEl.textContent = 'DANGER';
        statusEl.className = 'status danger';
        if (alertBox) alertBox.style.display = 'block';
        if (lastAlertText) lastAlertText.textContent = 'Dangerous level detected';

        // Browser notification (request permission when needed)
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification('Gas Leak Alert!', { body: 'Dangerous gas level detected.' });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission();
            }
        }
    }

    // GRAPH
    const times = gasData.map(d => d.time);
    const values = gasData.map(d => d.gas);

    try {
        const ctx = document.getElementById('gasChart');
        if (ctx && window.Chart) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: times,
                    datasets: [{
                        label: 'Gas Level (ppm)',
                        data: values,
                        borderWidth: 2,
                        tension: 0.4,
                        backgroundColor: 'rgba(99,102,241,0.05)',
                        borderColor: 'rgba(99,102,241,1)'
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }
    } catch (e) {
        console.warn('Chart render failed', e);
    }

    // ANALYSIS (rule-based)
    const maxGas = Math.max(...values);
    const avgGas = values.reduce((a, b) => a + b) / values.length;

    const riskText = maxGas > 500
        ? 'High risk detected due to repeated gas spikes.'
        : 'Gas usage within safe operating limits.';

    if (analysisEl) {
        analysisEl.textContent = `Maximum Gas: ${maxGas} ppm\nAverage Gas: ${avgGas.toFixed(1)} ppm\nStatus: ${riskText}`;
    }

    if (ackBtn) {
        ackBtn.addEventListener('click', () => {
            if (alertBox) alertBox.style.display = 'none';
            if (lastAlertText) lastAlertText.textContent = 'Alert acknowledged';
        });
    }
});
