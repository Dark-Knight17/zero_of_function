from flask import Flask, render_template, request, jsonify, send_from_directory
import math
import os
from ZOF_CLI import (
    bisection_method,
    regula_falsi_method,
    secant_method,
    newton_raphson_method,
    fixed_point_iteration_method,
    modified_secant_method,
    parse_function,
    parse_derivative,
    parse_g_function
)

app = Flask(__name__)


@app.route('/templates/<path:filename>')
def templates_static(filename):
    # Serve files directly from the templates directory (used here to host index.css in templates/)
    return send_from_directory(os.path.join(app.root_path, 'templates'), filename)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/solve', methods=['POST'])
def solve():
    # Parse and validate JSON body
    data = request.get_json(silent=True)
    if not data or not isinstance(data, dict):
        return jsonify({"error": "Request body must be valid JSON."}), 400

    # Required top-level fields
    required_fields = ['method', 'function', 'tolerance', 'max_iterations']
    missing = [f for f in required_fields if f not in data]
    if missing:
        return jsonify({"error": f"Missing required field(s): {', '.join(missing)}"}), 400

    method = data['method']
    func_str = data['function']
    try:
        tol = float(data['tolerance'])
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid tolerance value; must be a number."}), 400

    try:
        max_iter = int(data['max_iterations'])
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid max_iterations value; must be an integer."}), 400

    # Parse the function string into a callable
    try:
        f = parse_function(func_str)
    except Exception as e:
        # Parsing the function is a client-side error (bad function expression)
        return jsonify({"error": f"Failed to parse function: {e}"}), 400

    root = None
    error = None
    iterations = None
    iterations_data = []

    try:
        if method == 'bisection':
            a = float(data['a'])
            b = float(data['b'])
            root, error, iterations, iterations_data = bisection_method(f, a, b, tol, max_iter)
        elif method == 'regula_falsi':
            a = float(data['a'])
            b = float(data['b'])
            root, error, iterations, iterations_data = regula_falsi_method(f, a, b, tol, max_iter)
        elif method == 'secant':
            x0 = float(data['x0'])
            x1 = float(data['x1'])
            root, error, iterations, iterations_data = secant_method(f, x0, x1, tol, max_iter)
        elif method == 'newton_raphson':
            deriv_str = data['derivative']
            df = parse_derivative(deriv_str)
            x0 = float(data['x0'])
            root, error, iterations, iterations_data = newton_raphson_method(f, df, x0, tol, max_iter)
        elif method == 'fixed_point_iteration':
            g_str = data['g_function']
            g = parse_g_function(g_str)
            x0 = float(data['x0'])
            root, error, iterations, iterations_data = fixed_point_iteration_method(g, x0, tol, max_iter)
        elif method == 'modified_secant':
            x0 = float(data['x0'])
            delta = float(data['delta'])
            root, error, iterations, iterations_data = modified_secant_method(f, x0, delta, tol, max_iter)
        else:
            return jsonify({"error": "Invalid method selected"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    if root is not None:
        return jsonify({
            "success": True,
            "root": root,
            "error": error,
            "iterations": iterations,
            "iterations_data": iterations_data
        })
    else:
        return jsonify({"success": False, "message": "Could not find a root or method failed."})

if __name__ == '__main__':
    app.run(debug=True)
