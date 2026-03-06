/**
 * EXCEED SOLAR - CALCULATOR JAVASCRIPT (MERGED)
 * Solar savings calculator with fixed math and edge cases
 */

// ==========================================
// SOLAR CALCULATOR CONSTANTS
// ==========================================

const CALCULATOR_CONSTANTS = {
    // Average sun hours per day in India (Pune region)
    AVERAGE_SUN_HOURS: 5,

    // System efficiency factor (accounting for losses)
    SYSTEM_EFFICIENCY: 0.85,

    // Average units generated per kW per month
    UNITS_PER_KW_MONTH: 120,

    // Cost per kW (residential - before subsidy)
    RESIDENTIAL_COST_PER_KW: 60000,

    // Cost per kW (commercial - no subsidy)
    COMMERCIAL_COST_PER_KW: 180000,

    // Average electricity rate (Rs per unit)
    AVERAGE_ELECTRICITY_RATE: 8,

    // Annual maintenance cost (% of system cost)
    ANNUAL_MAINTENANCE_PERCENT: 1,

    // Electricity rate escalation per year
    RATE_ESCALATION: 5, // 5% per year

    // System degradation per year
    SYSTEM_DEGRADATION: 0.5, // 0.5% per year

    // Subsidy limits (PM Surya Ghar Yojana - residential only)
    SUBSIDY_1_TO_2_KW: 30000, // Rs 30,000 per kW for first 2 kW
    SUBSIDY_2_TO_3_KW: 18000, // Rs 18,000 per kW for 2-3 kW
    MAX_SUBSIDY: 78000,       // Maximum subsidy cap

    // CO2 reduction per kWh
    CO2_PER_KWH: 0.82, // kg

    // Space requirement per kW (sq.ft.)
    SPACE_PER_KW: 100,

    // Panels per kW (average)
    PANELS_PER_KW: 2
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

/**
 * Validate numeric input
 */
function validateNumericInput(value, fieldName, min = 0, max = Infinity) {
    const num = parseFloat(value);

    if (isNaN(num) || value === '' || value === null || value === undefined) {
        return { valid: false, error: `Please enter a valid ${fieldName}` };
    }

    if (num < min) {
        return { valid: false, error: `${fieldName} must be at least ${min}` };
    }

    if (num > max) {
        return { valid: false, error: `${fieldName} cannot exceed ${max}` };
    }

    return { valid: true, value: num };
}

/**
 * Format currency in Indian format
 */
function formatCurrency(amount) {
    if (isNaN(amount) || amount === null || amount === undefined) {
        return '₹0';
    }
    return '₹' + Math.round(amount).toLocaleString('en-IN');
}

/**
 * Format number with commas (Indian format)
 */
function formatNumber(num) {
    if (isNaN(num) || num === null || num === undefined) {
        return '0';
    }
    return Math.round(num).toLocaleString('en-IN');
}

// ==========================================
// CALCULATOR FUNCTIONS
// ==========================================

/**
 * Calculate subsidy amount based on system size
 * PM Surya Ghar Yojana structure:
 * - Up to 2 kW: Rs 30,000/kW
 * - 2-3 kW: Rs 18,000/kW (above 2 kW portion)
 * - Above 3 kW: No additional subsidy (max Rs 78,000)
 */
function calculateSubsidy(systemSize) {
    if (systemSize <= 0) return 0;

    let subsidy = 0;

    if (systemSize <= 2) {
        subsidy = systemSize * CALCULATOR_CONSTANTS.SUBSIDY_1_TO_2_KW;
    } else if (systemSize <= 3) {
        subsidy = (2 * CALCULATOR_CONSTANTS.SUBSIDY_1_TO_2_KW) +
                  ((systemSize - 2) * CALCULATOR_CONSTANTS.SUBSIDY_2_TO_3_KW);
    } else {
        // Max subsidy is Rs 78,000 (2kW x 30,000 + 1kW x 18,000)
        subsidy = CALCULATOR_CONSTANTS.MAX_SUBSIDY;
    }

    return Math.min(subsidy, CALCULATOR_CONSTANTS.MAX_SUBSIDY);
}

/**
 * Calculate annual energy generation
 */
function calculateAnnualGeneration(systemSize) {
    if (systemSize <= 0) return 0;
    return systemSize * CALCULATOR_CONSTANTS.UNITS_PER_KW_MONTH * 12;
}

/**
 * Calculate system cost before subsidy
 */
function calculateSystemCost(systemSize, systemType) {
    if (systemSize <= 0) return 0;

    const costPerKW = systemType === 'residential'
        ? CALCULATOR_CONSTANTS.RESIDENTIAL_COST_PER_KW
        : CALCULATOR_CONSTANTS.COMMERCIAL_COST_PER_KW;

    return systemSize * costPerKW;
}

/**
 * Calculate payback period in years
 */
function calculatePaybackPeriod(investment, annualSavings) {
    if (annualSavings <= 0 || investment <= 0) return 0;
    return parseFloat((investment / annualSavings).toFixed(1));
}

/**
 * Calculate 25-year savings with rate escalation and system degradation
 */
function calculate25YearSavings(systemSize, electricityRate) {
    if (systemSize <= 0 || electricityRate <= 0) return 0;

    let totalSavings = 0;
    let currentRate = electricityRate;

    for (let year = 1; year <= 25; year++) {
        // Calculate degraded output (0.5% per year degradation)
        const degradationFactor = 1 - ((year - 1) * CALCULATOR_CONSTANTS.SYSTEM_DEGRADATION / 100);
        const annualGeneration = calculateAnnualGeneration(systemSize) * degradationFactor;

        // Calculate savings for this year
        const annualSavings = annualGeneration * currentRate;
        totalSavings += annualSavings;

        // Escalate electricity rate for next year
        currentRate = currentRate * (1 + CALCULATOR_CONSTANTS.RATE_ESCALATION / 100);
    }

    return totalSavings;
}

/**
 * Calculate CO2 savings over 25 years
 */
function calculateCO2Savings(systemSize) {
    if (systemSize <= 0) return 0;

    const annualGeneration = calculateAnnualGeneration(systemSize);
    const lifetimeCO2 = annualGeneration * 25 * CALCULATOR_CONSTANTS.CO2_PER_KWH;
    return lifetimeCO2 / 1000; // Convert to tons
}

/**
 * Recommend system size based on inputs
 */
function recommendSystemSize(monthlyBill, electricityRate, roofArea = null) {
    if (monthlyBill <= 0) return 1;

    electricityRate = electricityRate || CALCULATOR_CONSTANTS.AVERAGE_ELECTRICITY_RATE;

    // Method 1: Based on monthly bill
    const monthlyUnits = monthlyBill / electricityRate;
    const sizeFromBill = monthlyUnits / CALCULATOR_CONSTANTS.UNITS_PER_KW_MONTH;

    // Method 2: Based on roof area (1 kW needs ~100 sq ft)
    const sizeFromRoof = roofArea && roofArea > 0
        ? roofArea / CALCULATOR_CONSTANTS.SPACE_PER_KW
        : Infinity;

    // Take the minimum to ensure it fits
    let recommendedSize = Math.min(sizeFromBill, sizeFromRoof);

    // Round to nearest 0.5 kW
    recommendedSize = Math.round(recommendedSize * 2) / 2;

    // Apply limits
    if (recommendedSize < 1) recommendedSize = 1;
    if (recommendedSize > 100) recommendedSize = 100;

    return recommendedSize;
}

// ==========================================
// MAIN SOLAR CALCULATOR
// ==========================================

function initSolarCalculator() {
    const calculatorForm = document.getElementById('solarCalculatorForm');
    const calculateBtn = document.querySelector('[onclick="calculateSolar()"]');

    // Support both form submission and button click
    if (calculatorForm) {
        calculatorForm.addEventListener('submit', function(e) {
            e.preventDefault();
            runSolarCalculation();
        });
    }

    // Also support direct button click if present
    if (calculateBtn) {
        calculateBtn.removeAttribute('onclick');
        calculateBtn.addEventListener('click', function(e) {
            e.preventDefault();
            runSolarCalculation();
        });
    }

    // Handle system type change
    const systemTypeSelect = document.getElementById('systemType') || document.getElementById('calcSystemType');
    if (systemTypeSelect) {
        systemTypeSelect.addEventListener('change', function() {
            const subsidyNote = document.getElementById('subsidyNote');
            if (subsidyNote) {
                if (this.value === 'commercial' || this.value === 'industrial') {
                    subsidyNote.textContent = 'Note: Commercial/Industrial systems are not eligible for government subsidy';
                    subsidyNote.style.color = '#f44336';
                } else {
                    subsidyNote.textContent = 'Subsidy available up to 3 kW under PM Surya Ghar Yojana';
                    subsidyNote.style.color = '#00C853';
                }
            }
        });
    }
}

// Global function for onclick compatibility
function calculateSolar() {
    runSolarCalculation();
}

function runSolarCalculation() {
    // Get input values (support multiple ID patterns)
    const monthlyBillEl = document.getElementById('monthlyBill') || document.getElementById('calcMonthlyBill') || document.getElementById('monthly-bill');
    const roofAreaEl = document.getElementById('roofArea') || document.getElementById('calcRoofArea') || document.getElementById('roof-area');
    const systemTypeEl = document.getElementById('systemType') || document.getElementById('calcSystemType');
    const locationEl = document.getElementById('location') || document.getElementById('calcLocation');
    const electricityRateEl = document.getElementById('electricityRate') || document.getElementById('calcElectricityRate');

    const monthlyBill = parseFloat(monthlyBillEl?.value);
    const roofArea = parseFloat(roofAreaEl?.value);
    const systemType = systemTypeEl?.value || 'residential';
    const location = locationEl?.value || 'Pune, Maharashtra';
    const electricityRate = parseFloat(electricityRateEl?.value) || CALCULATOR_CONSTANTS.AVERAGE_ELECTRICITY_RATE;

    // Validate inputs
    if (!Number.isFinite(monthlyBill) || monthlyBill <= 0) {
        showCalculatorError('Help us estimate your savings! Please enter your average monthly electricity bill.');
        monthlyBillEl?.focus();
        return;
    }

    if (!Number.isFinite(roofArea) || roofArea <= 0) {
        showCalculatorError('We need to know your available roof space to recommend the right system size.');
        roofAreaEl?.focus();
        return;
    }

    if (!systemType) {
        showCalculatorError('Please select a system type (Residential or Commercial) to proceed.');
        systemTypeEl?.focus();
        return;
    }

    // Calculate recommended system size
    let systemSize = recommendSystemSize(monthlyBill, electricityRate, roofArea);

    // Check if roof area is sufficient
    const requiredSpace = systemSize * CALCULATOR_CONSTANTS.SPACE_PER_KW;
    if (roofArea < requiredSpace) {
        // Adjust system size to fit available roof
        const adjustedSize = Math.floor(roofArea / CALCULATOR_CONSTANTS.SPACE_PER_KW * 2) / 2;
        if (adjustedSize < 1) {
            showCalculatorError('It looks like the available roof area might be a bit small. We typically need at least 100 sq.ft. for a 1 kW system.');
            return;
        }
        systemSize = adjustedSize;
    }

    // Calculate costs
    const isResidential = systemType === 'residential' || systemType.includes('residential');
    const systemCost = calculateSystemCost(systemSize, systemType);
    const subsidy = isResidential ? calculateSubsidy(systemSize) : 0;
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
    const annualCO2Offset = annualGeneration * CALCULATOR_CONSTANTS.CO2_PER_KWH;
    const treesEquivalent = Math.round(co2Savings * 50);

    // Number of panels
    const numPanels = Math.ceil(systemSize * CALCULATOR_CONSTANTS.PANELS_PER_KW);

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
        annualCO2Offset,
        treesEquivalent,
        systemType,
        location,
        numPanels,
        roofRequired: systemSize * CALCULATOR_CONSTANTS.SPACE_PER_KW
    });
}

function showCalculatorError(message) {
    // Try to find an existing error element or results container
    const resultsDiv = document.getElementById('results') ||
                       document.getElementById('calculatorResults') ||
                       document.getElementById('calculator-output');

    if (resultsDiv) {
        resultsDiv.innerHTML = `
            <div class="calculator-error" style="
                background: rgba(244, 67, 54, 0.1);
                border-left: 4px solid #f44336;
                padding: 16px;
                border-radius: 8px;
                color: #d32f2f;
                font-weight: 600;
            ">
                <p style="margin: 0;">${message}</p>
            </div>
        `;
        resultsDiv.style.display = 'block';
    } else {
        alert(message);
    }
}

/**
 * Display calculator results
 */
function displayCalculatorResults(results) {
    // Try multiple result container IDs
    const resultsDiv = document.getElementById('results') ||
                       document.getElementById('calculatorResults') ||
                       document.getElementById('calculator-output');

    if (!resultsDiv) {
        console.error('Results container not found');
        return;
    }

    // Check if we're using the simple or detailed results format
    const isSimpleFormat = resultsDiv.id === 'calculator-output';

    if (isSimpleFormat) {
        // Simple Codex-style output
        resultsDiv.innerHTML = `
            <strong>Recommended System:</strong> ${results.systemSize} kW<br/>
            <strong>Estimated Cost:</strong> ${formatCurrency(results.netInvestment)}<br/>
            <strong>Monthly Savings:</strong> ${formatCurrency(results.monthlySavings)}<br/>
            <strong>Payback Period:</strong> ${results.paybackPeriod} years<br/>
            <strong>25-Year Savings:</strong> ${formatCurrency(results.netLifetimeSavings)}
        `;
        resultsDiv.style.display = 'block';
        return;
    }

    // Detailed Claude-style output
    // Update individual result fields if they exist
    const updateField = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    updateField('systemSize', `${results.systemSize} kW`);
    updateField('numPanels', `${results.numPanels} panels`);
    updateField('roofRequired', `${formatNumber(results.roofRequired)} sq.ft.`);
    updateField('totalCost', formatCurrency(results.systemCost));
    updateField('subsidyAmount', formatCurrency(results.subsidy));
    updateField('netCost', formatCurrency(results.netInvestment));
    updateField('monthlySavings', formatCurrency(results.monthlySavings));
    updateField('annualSavings', formatCurrency(results.annualSavings));
    updateField('paybackPeriod', `${results.paybackPeriod} years`);
    updateField('monthlyGen', `${formatNumber(results.monthlyGeneration)} units`);
    updateField('annualGen', `${formatNumber(results.annualGeneration)} units`);
    updateField('totalGen', `${formatNumber(results.annualGeneration * 25)} units`);
    updateField('co2Offset', `${formatNumber(results.annualCO2Offset)} kg/year`);
    updateField('treesEquiv', `${formatNumber(results.treesEquivalent)} trees`);

    // Show/hide subsidy row based on system type
    const subsidyRow = document.getElementById('subsidyRow');
    if (subsidyRow) {
        subsidyRow.style.display = results.subsidy > 0 ? 'flex' : 'none';
    }

    // Show results container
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

        const monthlyBill = parseFloat(document.getElementById('quickMonthlyBill')?.value) || 0;
        const systemType = document.getElementById('quickSystemType')?.value || 'residential';

        if (monthlyBill <= 0) {
            alert('Please enter a valid monthly bill amount');
            return;
        }

        // Quick calculation
        const systemSize = recommendSystemSize(monthlyBill, CALCULATOR_CONSTANTS.AVERAGE_ELECTRICITY_RATE);
        const monthlySavings = Math.round(monthlyBill * 0.8);
        const systemCost = calculateSystemCost(systemSize, systemType);
        const subsidy = systemType === 'residential' ? calculateSubsidy(systemSize) : 0;
        const netCost = systemCost - subsidy;

        // Display quick results
        const resultsDiv = document.getElementById('quickResults');
        if (resultsDiv) {
            resultsDiv.innerHTML = `
                <div class="quick-results" style="
                    background: var(--color-gray-light, #f5f5f5);
                    padding: 20px;
                    border-radius: 12px;
                    margin-top: 16px;
                ">
                    <h4 style="margin-bottom: 12px; color: var(--color-primary-dark, #003B73);">Quick Estimate</h4>
                    <p><strong>Recommended Size:</strong> ${systemSize} kW</p>
                    <p><strong>Estimated Cost:</strong> ${formatCurrency(netCost)}</p>
                    <p><strong>Monthly Savings:</strong> ${formatCurrency(monthlySavings)}</p>
                    <a href="resources.html#calculator" class="btn btn-primary" style="margin-top: 12px;">Get Detailed Calculation</a>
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
        calculateCO2Savings,
        calculatePaybackPeriod,
        validateNumericInput,
        formatCurrency,
        formatNumber,
        CALCULATOR_CONSTANTS
    };
}
