# DataPilot AI

> **Automated Data Analysis and Machine Learning Pipeline**

DataPilot AI is an end-to-end, full-stack application that automates the machine learning lifecycle. It empowers users to upload raw datasets (CSV/Excel) and instantly receive data quality profiling, automated exploratory data analysis, and baseline machine learning models—all orchestrated through a modern React frontend and a hardened FastAPI backend.

---

## 🚀 Key Features

- **Automated Data Profiling:** Instantly detects column types, missing values, duplicates, and generates a data quality score.
- **Smart ML Task Suggestion:** Automatically determines whether a dataset requires Regression, Binary Classification, or Multi-class Classification based on the selected target column.
- **Background Model Training:** Offloads heavy scikit-learn training jobs to background threads, providing real-time status polling without blocking the UI.
- **Model Evaluation & Export:** Compares baseline algorithms, selects the best performer, and exports the entire preprocessing and inference pipeline as a downloadable `.pkl` file.
- **Interactive Prediction:** Directly test the newly trained baseline model via a dynamically generated prediction form in the browser.
- **Production-Ready Architecture:** Built on a robust, single-node Docker Compose architecture with Nginx reverse proxying, strict CORS validation, path traversal protections, and rate limiting.

---

## 🏗️ Architecture & Tech Stack

**DataPilot AI** relies on a modern, decoupled architecture:

```text
Browser (React + Vite)
      ↓
Nginx Reverse Proxy
      ↓
FastAPI (Python)
      ├── Rate Limiting & Security (slowapi)
      ├── Thread-offloaded Analysis (pandas, numpy)
      ├── Background ML Training (scikit-learn)
      ├── Persistent Job Store (Filesystem JSON)
      └── Persistent Model Store (Filesystem Pickle)
```

### **Tech Stack**
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Axios.
- **Backend:** Python 3.12, FastAPI, Uvicorn, Pandas, Scikit-Learn, Joblib.
- **Infrastructure:** Docker, Docker Compose, Nginx.

---

## 🔄 System Workflow

1. **Upload Dataset:** User uploads a CSV or Excel file (up to 50MB limit).
2. **Data Analysis:** The backend parses the data, detects feature types, and calculates correlations.
3. **ML Training:** The user selects a target feature. A background job is dispatched to train multiple baseline models.
4. **Job Monitoring:** The frontend polls the backend for job status using UUIDs.
5. **Model Storage:** The best model pipeline is saved atomically to the persistent volume.
6. **Prediction:** The user interacts with the generated model via the inference API.

---

## 🛠️ Installation & Local Development

### Prerequisites
- Node.js 20+
- Python 3.12+
- Docker & Docker Compose (for production deployment)

### Local Development (Without Docker)

**1. Clone the repository:**
```bash
git clone https://github.com/Lovis-Ghost/AI_Data_Analysis_ML_Agent.git
cd AI_Data_Analysis_ML_Agent
```

**2. Start the Backend:**
```bash
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn backend.app.main:app --reload --port 8000
```

**3. Start the Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173`.

---

## 📦 Production Deployment

DataPilot AI is configured for a **Single-Node Docker Compose** deployment.

**1. Prepare Environment:**
```bash
cp .env.example .env
```
Edit `.env` and set `CORS_ORIGINS` to your production domain (e.g., `https://datapilot.yourdomain.com`).

**2. Build and Start:**
```bash
docker compose up -d --build
```
The application will be exposed on port `80` via Nginx.

---

## 🔒 Security & Hardening

- **Rate Limiting:** Protects endpoints against abuse using in-memory token buckets.
- **Path Traversal Protection:** All UUIDs and file paths are strictly validated before filesystem access.
- **Resource Limits:** Hard cap of 50MB per upload and a maximum of 100 stored models to prevent disk exhaustion.
- **Atomic Operations:** Models and jobs are written using atomic OS replacements to prevent corruption during unexpected shutdowns.
- **Safe Exceptions:** Internal tracebacks are caught and masked; only safe HTTP exceptions are returned to the client.

---

## 🧪 Testing

The backend includes a comprehensive `pytest` suite ensuring hardening and API integrity.

```bash
pytest
```

---

## ⚠️ Limitations & Future Enhancements

- **Single-Node Scalability:** The current architecture relies on process-local memory for rate limiting and background task tracking. Deploying multiple backend instances requires adopting Redis or Celery.
- **Docker Dependency:** (Note: Docker runtime verification was deferred during development because Docker was unavailable on the development machine. Static configuration has been heavily verified).
- **Future Enhancements:**
  - Distributed queueing via Celery.
  - Hyperparameter tuning for ML models.
  - Integration with LLMs for automated insight generation.

---

## 👤 Author

**Chen Hongyu**
Master of Artificial Intelligence, Universiti Kebangsaan Malaysia
[GitHub Profile](https://github.com/Lovis-Ghost)
