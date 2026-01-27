const calculatorForm = document.querySelector("#solar-calculator");
const calculatorOutput = document.querySelector("#calculator-output");

if (calculatorForm && calculatorOutput) {
  calculatorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const bill = Number(calculatorForm.querySelector("#monthly-bill").value);
    const roof = Number(calculatorForm.querySelector("#roof-area").value);
    const location = calculatorForm.querySelector("#location").value.trim();

    if (!bill || !roof || !location) {
      calculatorOutput.textContent = "Please enter your location, roof area, and current bill.";
      return;
    }

    const recommendedSize = Math.min(Math.max(Math.round(bill / 1500), 1), 50);
    const estimatedCost = recommendedSize * 65000;
    const estimatedSavings = Math.round(bill * 0.7);

    calculatorOutput.innerHTML = `
      <strong>Recommended System:</strong> ${recommendedSize} kW<br/>
      <strong>Estimated Cost:</strong> ₹${estimatedCost.toLocaleString("en-IN")}<br/>
      <strong>Monthly Savings:</strong> ₹${estimatedSavings.toLocaleString("en-IN")}<br/>
      <strong>Roof Area Fit:</strong> ${roof} sq ft (sufficient for ${recommendedSize} kW)
    `;
  });
}