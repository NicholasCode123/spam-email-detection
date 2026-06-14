from flask import Flask, request, jsonify, render_template
import joblib
import re
import email
from bs4 import BeautifulSoup

app = Flask(__name__, template_folder='templates', static_folder='static')
model = joblib.load('spam_nb_model.pkl')
vectorizer = joblib.load('count_vectorizer.pkl')

def preprocess_single_text(text):
    pattern = r'^((subject|re|news)\s*:\s*)+'
    text = re.sub(pattern, '', text, flags=re.IGNORECASE)
    text = text.strip().lower()
    return text

def extract_text_from_eml(file_bytes):
    msg = email.message_from_bytes(file_bytes)
    subject = msg.get('Subject', '')
    body = ""

    if msg.is_multipart():
        for part in msg.walk():
            content_type = part.get_content_type()
            content_disposition = str(part.get("Content-Disposition"))

            if content_type in ["text/plain", "text/html"] and "attachment" not in content_disposition:
                try:
                    payload = part.get_payload(decode=True).decode(errors='ignore')
 
                    if content_type == "text/html":
                        payload = BeautifulSoup(payload, "html.parser").get_text()
                    body += payload + "\n"
                except Exception:
                    pass
    else:
        content_type = msg.get_content_type()
        try:
            payload = msg.get_payload(decode=True).decode(errors='ignore')
            if content_type == "text/html":
                payload = BeautifulSoup(payload, "html.parser").get_text()
            body = payload
        except Exception:
            pass

    
    full_email_text = f"Subject: {subject}\n{body}"
    return full_email_text

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'Tidak ada file yang diunggah'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'Nama file kosong'}), 400

    try:

        file_bytes = file.read()
        
 
        raw_text = extract_text_from_eml(file_bytes)
        processed_text = preprocess_single_text(raw_text)
        
        vectorized_text = vectorizer.transform([processed_text])
        prediction = model.predict(vectorized_text)[0]
        
        result = "Spam" if prediction == 1 else "Not Spam"
        
        return jsonify({
            'prediction': result,
            'filename': file.filename
        })
        
    except Exception as e:
        return jsonify({'error': f'Gagal memproses file: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)