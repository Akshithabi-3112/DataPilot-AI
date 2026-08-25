# DATAPILOT AI — DEPLOYMENT RUNBOOK

This document provides instructions for deploying DataPilot AI in a single-node production environment.

## 1. Prerequisites
- **Host:** A Linux/Windows server with at least 2 CPU cores and 4GB RAM.
- **Docker:** Docker and Docker Compose (v2) must be installed.
- **Network:** Port 80 available.

## 2. Environment Configuration
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` to configure your production settings:
   - **`CORS_ORIGINS`** (Required): Set this to the exact URL(s) where your frontend will be accessed (e.g., `https://datapilot.yourdomain.com`).
   - **`FORWARDED_ALLOW_IPS`** (Optional but Recommended): Set to `*` or the IP of your upstream proxy to properly detect client IPs for rate-limiting.
   - **`MAX_MODELS_STORAGE`** (Optional): Max models before refusing training. Default is `100`.

## 3. Docker Compose Startup
Build and start the application:
```bash
docker compose build
docker compose up -d
```

## 4. Health Check
Verify the backend is healthy:
```bash
curl http://localhost/health
```
You should receive a `200 OK` response: `{"status": "healthy", "service": "DataPilot AI API"}`.

## 5. Frontend Access
Open a web browser and navigate to the IP address or domain of your server on port 80. The DataPilot AI application should load.

## 6. Backend Health Verification
Check the backend logs for any startup errors:
```bash
docker compose logs backend
```

## 7. Persistent Volume Verification
Verify that jobs and models are properly saving to Docker volumes:
```bash
docker volume ls | grep ai_data_analysis_ml_agent-main
```
You should see `models_data` and `jobs_data`.

## 8. Shutdown Procedure
To safely stop the application without destroying data:
```bash
docker compose down
```
*Note: Any currently executing background training tasks will be interrupted. The system will cleanly recover and mark them as `failed` upon the next startup.*

## 9. Restart Procedure
To apply configuration or code changes:
```bash
docker compose down
docker compose up -d --build
```

## 10. Backup Considerations
You **MUST** back up the persistent Docker volumes if you wish to retain trained models and job history.
- `models_data` (Stores `.pkl` model artifacts)
- `jobs_data` (Stores `.json` job metadata)

*Uploads are ephemeral and do not need to be backed up.*

## 11. Logs
To monitor logs in real-time:
```bash
docker compose logs -f
```

## 12. Troubleshooting
- **API Errors / CORS:** Ensure `CORS_ORIGINS` precisely matches the browser URL, including `http://` or `https://` and port if non-standard.
- **Training Fails Instantly:** Check disk space and ensure `MAX_MODELS_STORAGE` has not been exceeded.
- **Uploads Fail (Too Large):** The system has a strict 50MB upload limit to prevent OOM errors.

## 13. Resource Requirements
- **CPU:** Machine Learning training relies heavily on CPU. Concurrent users will cause heavy contention.
- **RAM:** A 50MB dataset fully parsed in memory requires roughly 150-300MB RAM. Ensure adequate memory.

## 14. Single-Worker Limitation
The application relies on process-local memory for background tasks and rate limiting. It **MUST** be deployed with a single backend worker. Do not attempt to scale `uvicorn` workers or horizontally scale backend containers without externalizing the queue and state to Redis/Celery.

## 15. Model Storage Capacity Behavior
To prevent disk exhaustion, the system counts `.pkl` files in `backend/models`. If the count reaches `MAX_MODELS_STORAGE`, new training requests will be safely refused until an administrator manually cleans up old models. Existing models will continue to function properly.
