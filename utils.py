from PIL import Image
import io
import base64

def resize_image(file, max_size=800):
    img = Image.open(file)
    img.thumbnail((max_size, max_size))
    
    original_size = {
        "width": img.width,
        "height": img.height
    }
    
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    
    return buf, original_size

def image_to_base64(file):
    img = Image.open(file)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return base64.b64encode(buf.read()).decode("utf-8")