"""
CrackVision — FastAPI inference backend
Concrete Crack Detection using CNNs (Pattern Recognition SS26)

Serves real predictions from the trained Keras models:
  - Custom CNN   (456K params, fast, edge-friendly)
  - MobileNetV2  (2.6M params, highest accuracy)

Endpoints:
  GET  /api/health   -> liveness + which models loaded
  GET  /api/stats    -> model performance metrics for the dashboard
  POST /api/predict  -> classify an uploaded image with both models + Grad-CAM
"""

import io
import os
import base64

import numpy as np
from PIL import Image

import tensorflow as tf
from tensorflow import keras

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ------------------------------------------------------------------ config
IMG_SIZE = 224
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
CLASS_NAMES = ["No Crack", "Crack"]  # sigmoid output: 0 -> No Crack, 1 -> Crack

# Static performance metrics (from Phase 2 held-out 6,000-image test set)
MODEL_STATS = {
    "custom_cnn": {
        "name": "Custom CNN",
        "accuracy": 99.90, "precision": 99.87, "recall": 99.93,
        "f1": 99.90, "auc": 0.9999, "params": 456385,
        "inference_ms": 20.3, "train_time": "17 min 12 s",
        "tag": "Most Efficient",
        "blurb": "Built from scratch — 4 conv blocks, only 456K parameters. "
                 "6.3x faster inference than transfer models, ideal for edge / drone deployment.",
    },
    "mobilenet": {
        "name": "MobileNetV2",
        "accuracy": 99.93, "precision": 99.93, "recall": 99.93,
        "f1": 99.93, "auc": 1.0000, "params": 2586177,
        "inference_ms": 127.1, "train_time": "11 min 54 s",
        "tag": "Best Accuracy",
        "blurb": "ImageNet transfer learning with two-phase fine-tuning. "
                 "Highest accuracy and a perfect AUC-ROC of 1.0000.",
    },
    "resnet50": {
        "name": "ResNet50",
        "accuracy": 99.48, "precision": 99.73, "recall": 99.23,
        "f1": 99.48, "auc": 0.9999, "params": 24112513,
        "inference_ms": 115.4, "train_time": "41 min 0 s",
        "tag": "Deepest",
        "blurb": "53x more parameters than the Custom CNN, yet the lowest accuracy and "
                 "highest false-negative rate — depth does not guarantee performance here.",
    },
}

DATASET_INFO = {
    "name": "Surface Crack Detection",
    "source": "Kaggle (arunrk7/surface-crack-detection)",
    "total_images": 40000,
    "per_class": 20000,
    "classes": 2,
    "image_size": "227x227 -> 224x224",
    "split": "70 / 15 / 15 (stratified)",
    "url": "https://www.kaggle.com/datasets/arunrk7/surface-crack-detection",
}

# ------------------------------------------------------------------ app
app = FastAPI(title="CrackVision API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODELS = {}
LAST_CONV = {}


def _find_last_conv_layer(model):
    """Return the name of the last Conv2D layer (searches nested models too)."""
    last = None
    for layer in model.layers:
        if isinstance(layer, keras.layers.Conv2D):
            last = layer.name
        # nested base model (e.g. MobileNetV2 functional block)
        if hasattr(layer, "layers"):
            for sub in layer.layers:
                if isinstance(sub, keras.layers.Conv2D):
                    last = layer.name  # target the nested model layer
    return last


@app.on_event("startup")
def load_models():
    paths = {
        "custom_cnn": os.path.join(MODELS_DIR, "best_custom_cnn.keras"),
        "mobilenet": os.path.join(MODELS_DIR, "best_mobilenet.keras"),
    }
    for key, path in paths.items():
        if os.path.exists(path):
            try:
                m = keras.models.load_model(path, compile=False)
                MODELS[key] = m
                LAST_CONV[key] = _find_last_conv_layer(m)
                print(f"[startup] loaded {key} from {path} (last conv: {LAST_CONV[key]})")
            except Exception as e:  # noqa: BLE001
                print(f"[startup] FAILED to load {key}: {e}")
        else:
            print(f"[startup] model file not found: {path}")


# ------------------------------------------------------------------ helpers
def preprocess(img: Image.Image) -> np.ndarray:
    """Resize to 224x224, RGB, normalise to [0,1] — matches training pipeline."""
    img = img.convert("RGB").resize((IMG_SIZE, IMG_SIZE))
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)


def run_model(key: str, batch: np.ndarray):
    model = MODELS[key]
    prob_crack = float(model.predict(batch, verbose=0).ravel()[0])  # sigmoid
    label_idx = int(prob_crack >= 0.5)
    confidence = prob_crack if label_idx == 1 else (1.0 - prob_crack)
    return {
        "model": MODEL_STATS[key]["name"],
        "key": key,
        "label": CLASS_NAMES[label_idx],
        "is_crack": bool(label_idx),
        "confidence": round(confidence * 100, 2),
        "prob_crack": round(prob_crack * 100, 2),
        "prob_no_crack": round((1 - prob_crack) * 100, 2),
    }


def make_gradcam(key: str, batch: np.ndarray, orig: Image.Image):
    """Best-effort Grad-CAM heatmap overlay as a base64 PNG data URI."""
    try:
        model = MODELS[key]
        conv_name = LAST_CONV.get(key)
        if conv_name is None:
            return None

        # Rebuild a functional graph so the conv + output tensors are defined.
        # (Keras 3 will not expose .output on an un-called Sequential model.)
        inp = keras.Input(shape=batch.shape[1:])
        x = inp
        conv_out = None
        for layer in model.layers:
            x = layer(x)
            if layer.name == conv_name:
                conv_out = x
        if conv_out is None:
            return None
        grad_model = keras.models.Model(inp, [conv_out, x])

        with tf.GradientTape() as tape:
            conv_out, preds = grad_model(batch)
            loss = preds[:, 0]
        grads = tape.gradient(loss, conv_out)
        pooled = tf.reduce_mean(grads, axis=(0, 1, 2))
        conv_out = conv_out[0]
        heatmap = tf.reduce_sum(conv_out * pooled, axis=-1)
        heatmap = tf.maximum(heatmap, 0)
        mx = tf.reduce_max(heatmap)
        if mx == 0:
            return None
        heatmap = (heatmap / mx).numpy()

        # upscale heatmap and apply a warm colour map
        hm = Image.fromarray(np.uint8(255 * heatmap)).resize(
            (IMG_SIZE, IMG_SIZE), Image.BILINEAR
        )
        hm = np.asarray(hm, dtype=np.float32) / 255.0

        # simple "jet-like" colourisation: low=blue, mid=green/yellow, high=red
        r = np.clip(1.5 - np.abs(4 * hm - 3), 0, 1)
        g = np.clip(1.5 - np.abs(4 * hm - 2), 0, 1)
        b = np.clip(1.5 - np.abs(4 * hm - 1), 0, 1)
        color = np.stack([r, g, b], axis=-1)

        base = np.asarray(orig.convert("RGB").resize((IMG_SIZE, IMG_SIZE)),
                          dtype=np.float32) / 255.0
        alpha = hm[..., None] * 0.6
        overlay = np.clip(base * (1 - alpha) + color * alpha, 0, 1)
        out = Image.fromarray(np.uint8(overlay * 255))

        buf = io.BytesIO()
        out.save(buf, format="PNG")
        return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
    except Exception as e:  # noqa: BLE001
        print(f"[gradcam] failed for {key}: {e}")
        return None


# ------------------------------------------------------------------ routes
@app.get("/api/health")
def health():
    return {"status": "ok", "models_loaded": list(MODELS.keys())}


@app.get("/api/stats")
def stats():
    return {"models": MODEL_STATS, "dataset": DATASET_INFO}


@app.post("/api/predict")
async def predict(file: UploadFile = File(...)):
    if not MODELS:
        raise HTTPException(503, "No models loaded on the server.")
    try:
        raw = await file.read()
        img = Image.open(io.BytesIO(raw))
    except Exception:  # noqa: BLE001
        raise HTTPException(400, "Could not read the uploaded image.")

    batch = preprocess(img)
    results = [run_model(k, batch) for k in MODELS]

    # Grad-CAM from the Custom CNN (clean Sequential — explainability showcase)
    gradcam_key = "custom_cnn" if "custom_cnn" in MODELS else next(iter(MODELS))
    heatmap = make_gradcam(gradcam_key, batch, img)

    # consensus / headline result = highest-confidence model
    headline = max(results, key=lambda r: r["confidence"])

    return JSONResponse({
        "headline": headline,
        "results": results,
        "gradcam": heatmap,
        "gradcam_model": MODEL_STATS[gradcam_key]["name"],
    })


@app.get("/")
def root():
    return {"service": "CrackVision API", "docs": "/docs", "health": "/api/health"}
