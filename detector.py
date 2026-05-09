import os
import requests
from dotenv import load_dotenv
from utils import resize_image

load_dotenv()

API_KEY = os.getenv("HF_API_KEY")
API_URL = "https://router.huggingface.co/hf-inference/models/facebook/detr-resnet-50"

def detect_objects(file):
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "image/jpeg"
    }

    image_buf, original_size = resize_image(file)
    image_bytes = image_buf.read()

    response = requests.post(API_URL, headers=headers, data=image_bytes)

    print("Status:", response.status_code)
    print("Response:", response.text)

    if response.status_code != 200:
        return {"error": "Model se response nahi aaya"}, None

    results = response.json()

    detections = []
    for item in results:
        if item["score"] >= 0.7:
            box = item["box"]
            detections.append({
                "label": item["label"],
                "score": round(item["score"] * 100, 1),
                "box": {
                    "xmin": box["xmin"],
                    "ymin": box["ymin"],
                    "xmax": box["xmax"],
                    "ymax": box["ymax"]
                }
            })

    return {"detections": detections, "image_size": original_size}, None