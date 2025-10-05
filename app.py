from flask import Flask, render_template, request, send_file, url_for
from werkzeug.utils import secure_filename
import os, uuid
from rembg import remove
from PIL import Image

app = Flask(__name__)

HOME = os.path.expanduser("~")
UPLOAD_FOLDER = os.path.join(HOME, "Desktop", "bg_remover_uploads")
BG_FOLDER     = os.path.join(HOME, "Desktop", "bg_removed")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(BG_FOLDER, exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/remove_bg', methods=['POST'])
def remove_bg():
    if 'image' not in request.files:
        return "No image uploaded", 400

    file = request.files['image']
    if file.filename == '':
        return "No filename", 400

    filename = secure_filename(file.filename)
    uid = uuid.uuid4().hex[:8]
    orig_name = f"{uid}_{filename}"
    orig_path = os.path.join(UPLOAD_FOLDER, orig_name)
    file.save(orig_path)

    # open & remove bg
    img = Image.open(orig_path).convert("RGBA")
    out_img = remove(img)

    out_name = f"{uid}_no_bg.png"
    out_path = os.path.join(BG_FOLDER, out_name)
    out_img.save(out_path, "PNG")

    # show result on page (routes below serve these files)
    return render_template('index.html',
                           original=url_for('serve_upload', name=orig_name),
                           processed=url_for('serve_processed', name=out_name))

@app.route('/uploads/<name>')
def serve_upload(name):
    return send_file(os.path.join(UPLOAD_FOLDER, name))

@app.route('/processed/<name>')
def serve_processed(name):
    return send_file(os.path.join(BG_FOLDER, name))

if __name__ == '__main__':
    app.run(debug=True)
