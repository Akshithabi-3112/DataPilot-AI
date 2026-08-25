FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Create models directory
RUN mkdir -p /app/backend/models

# Copy source code
COPY backend /app/backend

# Expose port
EXPOSE 8000

# Set environment variables
ENV PYTHONPATH=/app
ENV HOST=0.0.0.0
ENV PORT=8000

# Run Uvicorn with optional reverse proxy support
CMD ["sh", "-c", "if [ -z \"$FORWARDED_ALLOW_IPS\" ]; then exec uvicorn backend.app.main:app --host 0.0.0.0 --port 8000; else exec uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --proxy-headers --forwarded-allow-ips=\"$FORWARDED_ALLOW_IPS\"; fi"]
