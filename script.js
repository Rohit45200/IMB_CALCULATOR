
// Elements
const weightEl = document.getElementById('weight');
const heightEl = document.getElementById('height');
const ageEl = document.getElementById('age');
const sexEl = document.getElementById('sex');
const bmiEl = document.getElementById('bmi');
const catEl = document.getElementById('category');
const interpEl = document.getElementById('interpretation');
const meterFill = document.getElementById('meterFill');
const errorEl = document.getElementById('error');
const metricBtn = document.getElementById('metricBtn');
const imperialBtn = document.getElementById('imperialBtn');
const calcBtn = document.getElementById('calcBtn');
const resetBtn = document.getElementById('resetBtn');

// State
let unit = 'metric'; // 'metric' or 'imperial'

// Helpers: precise rounding to 2 decimal places
function round2(x) {
    // Avoid floating point surprises by using multiplication and Math.round
    return Math.round(x * 100) / 100;
}

function showError(msg) {
    errorEl.style.display = 'block';
    errorEl.textContent = msg;
}
function clearError() {
    errorEl.style.display = 'none';
    errorEl.textContent = '';
}

function setUnit(u) {
    unit = u;
    if (u === 'metric') {
        metricBtn.classList.add('active'); metricBtn.setAttribute('aria-selected', 'true');
        imperialBtn.classList.remove('active'); imperialBtn.setAttribute('aria-selected', 'false');
        heightEl.placeholder = 'e.g. 175 (cm)';
        weightEl.placeholder = 'e.g. 72 (kg)';
    } else {
        imperialBtn.classList.add('active'); imperialBtn.setAttribute('aria-selected', 'true');
        metricBtn.classList.remove('active'); metricBtn.setAttribute('aria-selected', 'false');
        heightEl.placeholder = 'e.g. 69 (inches)';
        weightEl.placeholder = 'e.g. 158 (lb)';
    }
    // clear previous result
    resetResult();
}

metricBtn.addEventListener('click', () => setUnit('metric'));
imperialBtn.addEventListener('click', () => setUnit('imperial'));

function resetResult() {
    bmiEl.textContent = '—';
    catEl.style.display = 'none';
    interpEl.textContent = 'Enter weight and height, then click Calculate.';
    meterFill.style.width = '0%';
}

resetBtn.addEventListener('click', () => {
    weightEl.value = '';
    heightEl.value = '';
    ageEl.value = '';
    sexEl.value = '';
    clearError();
    resetResult();
});

// Main calculation
calcBtn.addEventListener('click', () => {
    clearError();

    const rawWeight = weightEl.value.trim();
    const rawHeight = heightEl.value.trim();
    const age = parseInt(ageEl.value, 10);

    // Basic validation
    if (!rawWeight || !rawHeight) {
        showError('Please enter both weight and height.');
        return;
    }
    const weight = Number(rawWeight);
    const height = Number(rawHeight);

    if (Number.isNaN(weight) || Number.isNaN(height) || weight <= 0 || height <= 0) {
        showError('Weight and height must be positive numbers.');
        return;
    }
    if (ageEl.value && (Number.isNaN(age) || age < 1 || age > 120)) {
        showError('Please enter a valid age between 1 and 120.');
        return;
    }

    // Compute BMI
    let bmi;
    if (unit === 'metric') {
        // height in cm -> convert to meters (step-by-step for clarity)
        // height_m = height_cm / 100
        const height_m = height / 100;
        // bmi = weight_kg / (height_m * height_m)
        bmi = weight / (height_m * height_m);
    } else {
        // imperial: weight in pounds, height in inches
        // Use formula BMI = 703 * weight_lb / (height_in * height_in)
        bmi = 703 * (weight / (height * height));
    }

    // Round safely to 2 decimal places
    const bmiRounded = round2(bmi);
    bmiEl.textContent = bmiRounded.toFixed(2);

    // Determine category (WHO adult classification)
    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi >= 18.5 && bmi < 25) category = 'Normal weight';
    else if (bmi >= 25 && bmi < 30) category = 'Overweight';
    else category = 'Obesity';

    // Set visual category badge and interpretation
    catEl.style.display = 'block';
    catEl.textContent = category;

    catEl.className = 'category'; // reset classes
    if (category === 'Underweight') {
        catEl.classList.add('cat-under');
        interpEl.textContent = 'Underweight: You should focus on healthy weight gain. A balanced diet and strength training can be very helpful.';
    } else if (category === 'Normal weight') {
        catEl.classList.add('cat-normal');
        interpEl.textContent = 'Normal: Your BMI is in the healthy range. Maintain it with a balanced diet and regular physical activity.';
    } else if (category === 'Overweight') {
        catEl.classList.add('cat-over');
        interpEl.textContent = 'Overweight: It may be beneficial to reduce some weight — start with diet control and cardio exercises.';
    } else {
        catEl.classList.add('cat-obese');
        interpEl.textContent = 'Obesity: Consider seeking medical advice; you may need a structured diet and exercise plan.';
    }

    // Meter: map BMI (0-40+) to 0-100% for visual
    const max = 40; // for visual scaling; above 40 treated as 100%
    const pct = Math.min(100, (bmi / max) * 100);
    meterFill.style.width = pct + '%';
});

// Initialize
setUnit('metric');