document.addEventListener('DOMContentLoaded', () => {
    // Inputs
    const incomeInput = document.getElementById('target-income');
    const overheadInput = document.getElementById('monthly-overhead');
    const billableInput = document.getElementById('billable-percent');
    const taxInput = document.getElementById('tax-rate');
    const vacationInput = document.getElementById('vacation-days');

    // Displays
    const incomeDisplay = document.getElementById('income-display');
    const overheadDisplay = document.getElementById('overhead-display');
    const billableDisplay = document.getElementById('billable-display');
    const taxDisplay = document.getElementById('tax-display');
    const vacationDisplay = document.getElementById('vacation-display');

    // Results
    const hourlyRateResult = document.getElementById('hourly-rate');
    const dailyRateResult = document.getElementById('daily-rate');
    const annualGrossResult = document.getElementById('annual-gross');
    const monthlyNetResult = document.getElementById('monthly-net');
    const billableHoursResult = document.getElementById('billable-hours');
    const salaryEqResult = document.getElementById('salary-equivalent');
    const resultHeader = document.querySelector('.result-header');

    let scanTimeout;

    function formatCurrency(val) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(val);
    }

    function calculate() {
        const netIncome = parseInt(incomeInput.value);
        const monthlyOverhead = parseInt(overheadInput.value);
        const billableEfficiency = parseInt(billableInput.value) / 100;
        const taxRate = parseInt(taxInput.value) / 100;
        const vacationDays = parseInt(vacationInput.value);

        // 1. Calculate Required Gross
        // We need to cover the tax on the net, plus the overhead (which is pre-tax expense usually, but let's keep it simple)
        // Gross = (Net / (1 - TaxRate)) + (Overhead * 12)
        const requiredGross = (netIncome / (1 - taxRate)) + (monthlyOverhead * 12);

        // 2. Calculate Billable Hours
        const weekends = 104;
        const workingDaysInYear = 365 - weekends - vacationDays;
        const totalPotentialHours = workingDaysInYear * 8;
        const billableHours = totalPotentialHours * billableEfficiency;

        // 3. Rates
        const hourlyRate = requiredGross / billableHours;
        const dailyRate = hourlyRate * 8;

        // 4. Employee Equivalent
        // An employee usually gets 30% on top of salary in benefits
        // So Salary * 1.3 = Freelance Gross (roughly, excluding the overhead difference)
        // Salary = (Freelance Gross - Overhead*12) / 1.3
        const salaryEquivalent = (requiredGross - (monthlyOverhead * 12)) / 1.3;

        // Update UI
        incomeDisplay.innerText = formatCurrency(netIncome);
        overheadDisplay.innerText = formatCurrency(monthlyOverhead);
        billableDisplay.innerText = `${billableInput.value}%`;
        taxDisplay.innerText = `${taxInput.value}%`;
        vacationDisplay.innerText = `${vacationDays} Days`;

        // Update Results
        hourlyRateResult.innerHTML = `$${hourlyRate.toFixed(2)}<span>/hr</span>`;
        dailyRateResult.innerText = formatCurrency(dailyRate);
        annualGrossResult.innerText = formatCurrency(requiredGross);
        monthlyNetResult.innerText = formatCurrency(netIncome / 12);
        billableHoursResult.innerText = Math.round(billableHours).toLocaleString();
        salaryEqResult.innerText = formatCurrency(salaryEquivalent);

        // Trigger Scan Animation
        resultHeader.classList.remove('scanner-active');
        void resultHeader.offsetWidth; // Trigger reflow
        resultHeader.classList.add('scanner-active');
    }

    // Event Listeners
    [incomeInput, overheadInput, billableInput, taxInput, vacationInput].forEach(input => {
        input.addEventListener('input', calculate);
    });

    // Modal Logic
    const modal = document.getElementById('report-modal');
    const btn = document.getElementById('get-report');
    const span = document.getElementsByClassName('close')[0];

    btn.onclick = () => modal.style.display = 'block';
    span.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = 'none';
    }

    const leadForm = document.getElementById('lead-form');
    leadForm.onsubmit = (e) => {
        e.preventDefault();
        const submitBtn = leadForm.querySelector('button');
        submitBtn.innerText = 'Sending Report...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            alert('Your intelligence report is on its way! Check your inbox in a few minutes.');
            modal.style.display = 'none';
            submitBtn.innerText = 'Send My Report';
            submitBtn.disabled = false;
        }, 1500);
    };

    // Initial calculation
    calculate();
});
