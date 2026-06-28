# CrackVision — Concrete Crack Detection Web App

An interactive web app that showcases the CNN models from the Pattern Recognition
(SS26) project. Upload a concrete surface image and the trained models classify it as
**Cracked** or **Intact** in real time, with a **Grad-CAM heatmap** showing where the
model looked.

- **Frontend:** React + Vite + Tailwind CSS (plain JavaScript)
- **Backend:** FastAPI + TensorFlow, serving the real trained `.keras` models
- **Models served:** Custom CNN (456K params) + MobileNetV2 (2.6M params)
- **Responsive:** mobile → tablet → laptop

---

## Project structure

```
crack-detection-webapp/
├── backend/
│   ├── main.py            # FastAPI app (predict + Grad-CAM)
│   ├── requirements.txt
│   └── models/            # best_custom_cnn.keras, best_mobilenet.keras
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── components/    # Nav, Hero, Demo, ModelStats, Dataset, About, Footer
    │   └── data.js
    └── public/samples/    # demo crack / no-crack images
```

---

## Running locally

You need **two terminals** — one for the backend, one for the frontend.

### 1. Backend (FastAPI · port 8000)

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

First start takes a few seconds while TensorFlow loads the two models.
Check it's alive: open http://localhost:8000/api/health — you should see
`{"status":"ok","models_loaded":["custom_cnn","mobilenet"]}`.

### 2. Frontend (Vite · port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api` calls to the
backend on port 8000 automatically.

---

## How the demo works

1. Drag & drop (or click) to upload a concrete image — or click a built-in sample.
2. Hit **Analyze image**. The frontend POSTs the image to `/api/predict`.
3. The backend runs **both** models, returns each model's crack probability, picks the
   highest-confidence verdict, and computes a **Grad-CAM** heatmap from the Custom CNN.
4. The result panel shows the verdict, confidence, per-model probability bars, and the
   heatmap overlay.

---

## API reference

| Method | Endpoint        | Description                                       |
|--------|-----------------|---------------------------------------------------|
| GET    | `/api/health`   | Liveness + which models loaded                    |
| GET    | `/api/stats`    | Model metrics + dataset info (for the dashboard)  |
| POST   | `/api/predict`  | `multipart/form-data` with `file` → prediction    |

Interactive API docs are available at http://localhost:8000/docs.

---

## Building for production

```bash
cd frontend
npm run build      # outputs static files to frontend/dist/
```

Serve `frontend/dist/` from any static host and point it at a running backend by
setting `VITE_API_URL` (e.g. `VITE_API_URL=https://api.example.com npm run build`).
If `VITE_API_URL` is empty (default), the app calls same-origin `/api/*`.

---

## Notes

- The third model (ResNet50, 172 MB) is shown in the stats dashboard but not served for
  live inference to keep the download light. To enable it, copy
  `best_resnet50.keras` into `backend/models/` and add it to the `paths` dict in
  `main.py`.
- All preprocessing matches training exactly: resize to 224×224, normalise to `[0,1]`.
- Models output a sigmoid score; `≥ 0.5` ⇒ **Crack**, otherwise **No Crack**.
