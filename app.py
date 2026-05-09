from flask import Flask, request, jsonify, render_template
from detector import detect_objects
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/detect', methods=['POST'])
def detect():
    if 'image' not in request.files:
        return jsonify({'error': 'Koi image nahi mili'}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'File select nahi ki'}), 400

    result, error = detect_objects(file)

    if error:
        return jsonify({'error': error}), 500

    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)