/**
 * EXCEED SOLAR - CALCULATOR JAVASCRIPT
 * Handles solar savings calculator functionality
 */

// ==========================================
// SOLAR CALCULATOR CONSTANTS
// ==========================================

const CALCULATOR_CONSTANTS = {
    // Average sun hours per day in India
    AVERAGE_SUN_HOURS: 5,

    // System efficiency factor
    SYSTEM_EFFICIENCY: 0.85,

    // Average units generated per kW per month
    UNITS_PER_KW_MONTH: 120,

    // Cost per kW (residential with subsidy)
    RESIDENTIAL_COST_PER_KW: 60000,

    // Cost per kW (commercial - no subsidy)
    COMMERCIAL_COST_PER_KW: 180000,

    // Average electricity rate (₹ per unit)
    AVERAGE_ELECTRICITY_RATE: 8,

    // Annual maintenance cost (% of system cost)
    ANNUAL_MAINTENANCE_PERCENT: 1,

    // Electricity rate escalation per year
    RATE_ESCALATION: 5, // 5% per year

    // System degradation per year
    SYSTEM_DEGRADATION: 0.5, // 0.5% per year

    // Subsidy limits (residential only)
    SUBSIDY_1_TO_2_KW: 30000, // ₹30,000 per kW for first 2 kW
    SUBSIDY_2_TO_3_KW: 18000, // ₹18,000 per kW for next 1 kW
    SUBSIDY_ABOVE_3_KW: 0,     // No subsidy above 3 kW

    // CO2 reduction per kWh
    CO2_PER_KWH: 0.82 // kg
};

// ==========================================
// CALCULATOR FUNCTIONS
// ==========================================

/**
 * Calculate subsidy amount based on system size
 */
function calculateSubsidy(systemSize) {
    let subsidy = 0;

    if (systemSize <= 2) {
        subsidy = systemSize * CALCULATOR_CONSTANTS.SUBSIDY_1_TO_2_KW;
    } else if (systemSize <= 3) {
        subsidy = (2 * CALCULATOR_CONSTANTS.SUBSIDY_1_TO_2_KW) +
                  ((systemSize - 2) * CALCULATOR_CONSTANTS.SUBSIDY_2_TO_3_KW);
    } else {
        subsidy = (2 * CALCULATOR_CONSTANTS.SUBSIDY_1_TO_2_KW) +
                  (1 * CALCULATOR_CONSTANTS.SUBSIDY_2_TO_3_KW);
    }

    return subsidy;
}

/**
 * Calculate annual energy generation
 */
function calculateAnnualGeneration(systemSize) {
    return systemSize * CALCULATOR_CONSTANTS.UNITS_PER_KW_MONTH * 12;
}

/**
 * Calculate system cost
 */
function calculateSystemCost(systemSize, systemType) {
    const costPerKW = systemType === 'residential'
        ? CALCULATOR_CONSTANTS.RESIDENTIAL_COST_PER_KW
        : CALCULATOR_CONSTANTS.COMMERCIAL_COST_PER_KW;

    return systemSize * costPerKW;
}

/**
 * Calculate payback period
 */
function calculatePaybackPeriod(investment, annualSavings) {
    if (annualSavings === 0) return 0;
    return (investment / annualSavings).toFixed(1);
}

/**
 * Calculate 25-year savings with rate escalation
 */
function calculate25YearSavings(systemSize, electricityRate) {
    let totalSavings = 0;
    let currentRate = electricityRate;

    for (let year = 1; year <= 25; year++) {
        // Calculate degraded output
        const degradationFactor = 1 - ((year - 1) * CALCULATOR_CONSTANTS.SYSTEM_DEGRADATION / 100);
        const annualGeneration = calculateAnnualGeneration(systemSize) * degradationFactor;

        // Calculate savings for this year
        const annualSavings = annualGeneration * currentRate;
        totalSavings += annualSavings;

        // Escalate electricity rate
        currentRate = currentRate * (1 + CALCULATOR_CONSTANTS.RATE_ESCALATION / 100);
    }

    return totalSavings;
}

/**
 * Calculate CO2 savings
 */
function calculateCO2Savings(systemSize) {
    const annualGeneration = calculateAnnualGeneration(systemSize);
    const lifetimeCO2 = annualGeneration * 25 * CALCULATOR_CONSTANTS.CO2_PER_KWH;
    return lifetimeCO2 / 1000; // Convert to tons
}

/**
 * Recommend system size based on inputs
 */
function recommendSystemSize(monthlyBill, electricityRate, roofArea) {
    // Method 1: Based on monthly bill
    const monthlyUnits = monthlyBill / electricityRate;
    const sizeFromBill = monthlyUnits / CALCULATOR_CONSTANTS.UNITS_PER_KW_MONTH;

    // Method 2: Based on roof area (1 kW needs ~100 sq ft)
    const sizeFromRoof = roofArea ? roofArea / 100 : sizeFromBill;

    // Take the minimum to ensure it fits
    let recommendedSize = roofArea ? Math.min(sizeFromBill, sizeFromRoof) : sizeFromBill;

    // Round to nearest 0.5 kW
    recommendedSize = Math.round(recommendedSize * 2) / 2;

    // Cap at common system sizes
    if (recommendedSize < 1) recommendedSize = 1;
    if (recommendedSize > 100) recommendedSize = 100;

    return recommendedSize;
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return '₹' + amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format number with commas
 */
function formatNumber(num) {
    return num.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ==========================================
// SOLAR CALCULATOR MAIN FUNCTION
// ==========================================

function initSolarCalculator() {
    const calculatorForm = document.getElementById('solarCalculatorForm');

    if (!calculatorForm) return;

    // Handle form submission
    calculatorForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get input values
        const location = document.getElementById('calcLocation').value;
        const roofArea = parseFloat(document.getElementById('calcRoofArea').value) || 0;
        const monthlyBill = parseFloat(document.getElementById('calcMonthlyBill').value);
        const systemType = document.getElementById('calcSystemType').value;
        const electricityRate = parseFloat(document.getElementById('calcElectricityRate').value) ||
                               CALCULATOR_CONSTANTS.AVERAGE_ELECTRICITY_RATE;

        // Validate inputs
        if (!monthlyBill || monthlyBill <= 0) {
            alert('Please enter a valid monthly electricity bill');
            return;
        }

        // Calculate recommended system size
        const systemSize = recommendSystemSize(monthlyBill, electricityRate, roofArea);

        // Calculate costs
        const systemCost = calculateSystemCost(systemSize, systemType);
        const subsidy = systemType === 'residential' ? calculateSubsidy(systemSize) : 0;
        const netInvestment = systemCost - subsidy;

        // Calculate generation and savings
        const annualGeneration = calculateAnnualGeneration(systemSize);
        const monthlyGeneration = annualGeneration / 12;
        const annualSavings = annualGeneration * electricityRate;
        const monthlySavings = annualSavings / 12;

        // Calculate payback
        const paybackPeriod = calculatePaybackPeriod(netInvestment, annualSavings);

        // Calculate lifetime savings
        const lifetimeSavings = calculate25YearSavings(systemSize, electricityRate);
        const totalMaintenanceCost = netInvestment * (CALCULATOR_CONSTANTS.ANNUAL_MAINTENANCE_PERCENT / 100) * 25;
        const netLifetimeSavings = lifetimeSavings - netInvestment - totalMaintenanceCost;

        // Calculate environmental impact
        const co2Savings = calculateCO2Savings(systemSize);
        const treesEquivalent = Math.round(co2Savings * 50); // 1 ton CO2 = ~50 trees

        // Display results
        displayCalculatorResults({
            systemSize,
            systemCost,
            subsidy,
            netInvestment,
            monthlyGeneration,
            annualGeneration,
            monthlySavings,
            annualSavings,
            paybackPeriod,
            lifetimeSavings,
            netLifetimeSavings,
            co2Savings,
            treesEquivalent,
            systemType,
            location
        });
    });

    // Handle system type change
    const systemTypeSelect = document.getElementById('calcSystemType');
    if (systemTypeSelect) {
        systemTypeSelect.addEventListener('change', function() {
            const subsidyNote = document.getElementById('subsidyNote');
            if (subsidyNote) {
                if (this.value === 'commercial') {
                    subsidyNote.textContent = 'Note: Commercial systems are not eligible for government subsidy';
                    subsidyNote.style.color = '#f44336';
                } else {
                    subsidyNote.textContent = 'Subsidy available up to 3 kW under PM Surya Ghar Yojana';
                    subsidyNote.style.color = '#00C853';
                }
            }
        });
    }
}

/**
 * Display calculator results
 */
function displayCalculatorResults(results) {
    const resultsDiv = document.getElementById('calculatorResults');
    if (!resultsDiv) return;

    const html = `
        <div class="calculator-results-container">
            <div class="results-header">
                <h3>Your Solar Solution</h3>
                <p class="results-location">${results.location || 'Your Location'}</p>
            </div>

            <div class="results-grid">
                <!-- System Recommendation -->
                <div class="result-card highlight">
                    <div class="result-icon">⚡</div>
                    <div class="result-value">${results.systemSize} kW</div>
                    <div class="result-label">Recommended System Size</div>
                </div>

                <!-- Investment -->
                <div class="result-card">
                    <div class="result-label">System Cost</div>
                    <div class="result-value">${formatCurrency(results.systemCost)}</div>
                    ${results.subsidy > 0 ? `
                        <div class="result-detail">
                            Subsidy: ${formatCurrency(results.subsidy)}<br>
                            <strong>Net Investment: ${formatCurrency(results.netInvestment)}</strong>
                        </div>
                    ` : ''}
                </div>

                <!-- Monthly Savings -->
                <div class="result-card highlight">
                    <div class="result-icon">💰</div>
                    <div class="result-value">${formatCurrency(results.monthlySavings)}</div>
                    <div class="result-label">Monthly Savings</div>
                    <div class="result-detail">${formatNumber(results.monthlyGeneration)} units/month</div>
                </div>

                <!-- Annual Savings -->
                <div class="result-card">
                    <div class="result-label">Annual Savings</div>
                    <div class="result-value">${formatCurrency(results.annualSavings)}</div>
                    <div class="result-detail">${formatNumber(results.annualGeneration)} units/year</div>
                </div>

                <!-- Payback Period -->
                <div class="result-card highlight">
                    <div class="result-icon">📈</div>
                    <div class="result-value">${results.paybackPeriod} years</div>
                    <div class="result-label">Payback Period</div>
                </div>

                <!-- 25-Year Returns -->
                <div class="result-card">
                    <div class="result-label">25-Year Total Savings</div>
                    <div class="result-value">${formatCurrency(results.lifetimeSavings)}</div>
                    <div class="result-detail">
                        Net Profit: ${formatCurrency(results.netLifetimeSavings)}
                    </div>
                </div>

                <!-- Environmental Impact -->
                <div class="result-card highlight environmental">
                    <div class="result-icon">🌱</div>
                    <div class="result-value">${formatNumber(results.co2Savings)} tons</div>
                    <div class="result-label">CO₂ Emissions Saved</div>
                    <div class="result-detail">Equivalent to planting ${formatNumber(results.treesEquivalent)} trees</div>
                </div>
            </div>

            <div class="results-footer">
                <div class="results-note">
                    <strong>Note:</strong> These calculations are estimates based on average values.
                    Actual results may vary based on location, roof orientation, shading, and other factors.
                </div>
                <div class="results-cta">
                    <a href="quote.html" class="btn btn-primary btn-large">Get Accurate Quote</a>
                    <a href="contact.html" class="btn btn-secondary">Speak to Expert</a>
                </div>
            </div>
        </div>
    `;

    resultsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';

    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==========================================
// QUICK CALCULATOR (Homepage)
// ==========================================

function initQuickCalculator() {
    const quickCalcForm = document.getElementById('quickCalculatorForm');

    if (!quickCalcForm) return;

    quickCalcForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const monthlyBill = parseFloat(document.getElementById('quickMonthlyBill').value);
        const systemType = document.getElementById('quickSystemType').value;

        if (!monthlyBill || monthlyBill <= 0) {
            alert('Please enter a valid monthly bill amount');
            return;
        }

        // Quick calculation
        const systemSize = recommendSystemSize(monthlyBill, CALCULATOR_CONSTANTS.AVERAGE_ELECTRICITY_RATE);
        const monthlySavings = (monthlyBill * 0.8).toFixed(0);
        const systemCost = calculateSystemCost(systemSize, systemType);

        // Display quick results
        const resultsDiv = document.getElementById('quickResults');
        if (resultsDiv) {
            resultsDiv.innerHTML = `
                <div class="quick-results">
                    <h4>Quick Estimate</h4>
                    <p><strong>Recommended Size:</strong> ${systemSize} kW</p>
                    <p><strong>Estimated Cost:</strong> ${formatCurrency(systemCost)}</p>
                    <p><strong>Monthly Savings:</strong> ${formatCurrency(monthlySavings)}</p>
                    <a href="resources.html#calculator" class="btn btn-primary">Get Detailed Calculation</a>
                </div>
            `;
            resultsDiv.style.display = 'block';
        }
    });
}

// ==========================================
// INITIALIZE CALCULATORS
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    initSolarCalculator();
    initQuickCalculator();

    console.log('Solar calculator initialized successfully!');
});

// ==========================================
// EXPORT FOR TESTING (if needed)
// ==========================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        calculateSubsidy,
        calculateAnnualGeneration,
        calculateSystemCost,
        recommendSystemSize,
        calculate25YearSavings,
        calculateCO2Savings
    };
}
