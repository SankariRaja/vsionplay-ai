# VisionPlay AI – Intelligent Football Analytics & Tactical Insights Platform

VisionPlay AI is a professional, high-performance tactical analytics platform designed for modern football coaches, analysts, and clubs. It leverages State-of-the-Art Computer Vision models (YOLOv8, ByteTrack, OpenCV) to transform raw match footage into deep spatial-temporal visualizations, heatmaps, and structured tactical summaries.

This repository contains **Module 1 (Baseline & Structural Foundation)**, establishing a production-grade directory layout, a robust React-Vite front-end, and a modular Python-Flask back-end service.

---

## 📂 Folder Structure

```text
visionplay-ai/
├── backend/                  # Python Flask REST API
│   ├── app.py                # Main server entry point and CORS configuration
│   ├── config.py             # Configuration environment class (dev/prod)
│   ├── requirements.txt      # Python dependencies list
│   ├── routes/               # Blueprint-based routing modules
│   │   ├── __init__.py
│   │   ├── main.py           # General routes (GET / and health check)
│   │   └── video.py          # Video upload and analytical routes
│   ├── services/             # Tactical Analyzers, Tracking, and Inference services
│   ├── utils/                # Video rendering, visualization and geometric helpers
│   ├── models/               # YOLO/weights registry folder
│   ├── uploads/              # Raw match videos uploaded by users
│   └── outputs/              # Annotated video tracks & JSON stats outputs
├── frontend/ (integrated in root)
│   ├── index.html            # Main HTML entry point
│   ├── vite.config.ts        # Vite configuration and server configurations
│   ├── tailwind.config.ts    # Tailwind CSS classes configurations
│   ├── src/
│   │   ├── main.tsx          # Application bootstrapper
│   │   ├── index.css         # Tailwind global imports
│   │   ├── App.tsx           # Main App shell and dynamic tab router
│   │   ├── components/       # Reusable components (NavBar, StatCards, FeatureCards)
│   │   └── pages/            # Core views (Home, Upload, Analytics, About)
└── README.md                 # Project guide
```

---

## 🛠️ Installation & Setup

### 1. Prerequisites
- **Node.js** (v18+)
- **Python** (v3.11+)

### 2. Backend Setup (Flask)
Navigate to the `backend/` directory, set up a virtual environment, and install the required modules:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Frontend Setup (React + Vite)
From the root workspace directory, install the Node package dependencies:

```bash
npm install
```

---

## 🚀 Running the Application

### Running both Frontend and Backend
To start the integrated full-stack development environment:

```bash
# Start backend (Port 5000)
cd backend
python3 app.py

# In a separate terminal, start the React dev server (Port 3000)
npm run dev
```

The React frontend has been pre-configured to communicate seamlessly with the Flask backend, handling proper CORS requests and rendering data dynamically.
