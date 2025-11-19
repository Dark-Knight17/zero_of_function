document.addEventListener('DOMContentLoaded', function () {
  toggleMethodParams(); // Initialize correct params on load
});

function toggleMethodParams() {
  const method = document.getElementById('method').value;
  const paramsDivs = document.querySelectorAll('.method-params');
  paramsDivs.forEach((div) => div.classList.add('hidden'));
  document.getElementById(`${method}-params`).classList.remove('hidden');
}

document
  .getElementById('zof-form')
  .addEventListener('submit', async function (event) {
    event.preventDefault();

    const method = document.getElementById('method').value;
    const func_str = document.getElementById('function').value;
    const tolerance = document.getElementById('tolerance').value;
    const max_iterations = document.getElementById('max_iterations').value;

    let requestBody = {
      method: method,
      function: func_str,
      tolerance: tolerance,
      max_iterations: max_iterations,
    };

    // Add method-specific parameters
    if (method === 'bisection') {
      requestBody.a = document.getElementById('bisection_a').value;
      requestBody.b = document.getElementById('bisection_b').value;
    } else if (method === 'regula_falsi') {
      requestBody.a = document.getElementById('regula_falsi_a').value;
      requestBody.b = document.getElementById('regula_falsi_b').value;
    } else if (method === 'secant') {
      requestBody.x0 = document.getElementById('secant_x0').value;
      requestBody.x1 = document.getElementById('secant_x1').value;
    } else if (method === 'newton_raphson') {
      requestBody.x0 = document.getElementById('newton_raphson_x0').value;
      requestBody.derivative = document.getElementById('derivative').value;
    } else if (method === 'fixed_point_iteration') {
      requestBody.x0 = document.getElementById('fixed_point_x0').value;
      requestBody.g_function = document.getElementById('g_function').value;
    } else if (method === 'modified_secant') {
      requestBody.x0 = document.getElementById('modified_secant_x0').value;
      requestBody.delta = document.getElementById('delta').value;
    }

    document.getElementById('error-message').textContent = '';
    document.getElementById('final-root').textContent = '';
    document.getElementById('final-error').textContent = '';
    document.getElementById('iterations-executed').textContent = '';
    document.getElementById('iteration-details').innerHTML = '';

    try {
      const response = await fetch('/solve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (result.success) {
        document.getElementById(
          'final-root'
        ).textContent = `Estimated Root: ${result.root}`;
        document.getElementById(
          'final-error'
        ).textContent = `Final Error: ${result.error}`;
        document.getElementById(
          'iterations-executed'
        ).textContent = `Iterations Executed: ${result.iterations}`;

        if (result.iterations_data && result.iterations_data.length > 0) {
          let tableHtml = '<h3>Iteration Details</h3><table><thead><tr>';
          // Dynamically create table headers
          const headers = Object.keys(result.iterations_data[0]);
          headers.forEach((header) => {
            tableHtml += `<th>${header}</th>`;
          });
          tableHtml += '</tr></thead><tbody>';

          // Dynamically create table rows
          result.iterations_data.forEach((row) => {
            tableHtml += '<tr>';
            headers.forEach((header) => {
              tableHtml += `<td>${row[header].toFixed(6)}</td>`; // Format to 6 decimal places
            });
            tableHtml += '</tr>';
          });
          tableHtml += '</tbody></table>';
          document.getElementById('iteration-details').innerHTML = tableHtml;
        }
      } else {
        document.getElementById('error-message').textContent =
          result.message || result.error || 'An unknown error occurred.';
      }
    } catch (error) {
      document.getElementById(
        'error-message'
      ).textContent = `Error: ${error.message}`;
    }
  });
