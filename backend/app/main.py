import os
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.api.upload import router as upload_router
from backend.app.api.analyze import router as analyze_router
from backend.app.api.train import router as train_router
from backend.app.api.predict import router as predict_router
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from backend.app.core.rate_limit import limiter

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("datapilot.api")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Model cleanup has been disabled to preserve sessionStorage persistence safely.
    logger.info("DataPilot AI API started.")
    yield
    logger.info("DataPilot AI API shutting down.")

app = FastAPI(
    title="DataPilot AI API",
    version="0.1.0",
    description="Backend API for DataPilot AI",
    lifespan=lifespan
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Configure CORS
origins_str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router, prefix="/api/v1")
app.include_router(analyze_router, prefix="/api/v1")
app.include_router(train_router, prefix="/api/v1")
app.include_router(predict_router, prefix="/api/v1")

@app.get("/")
def read_root():
    logger.info("Root endpoint accessed")
    return {"message": "Welcome to DataPilot AI API"}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DataPilot AI API"
    }
