import { apiClient } from "./client";
import type { HealthResponse, DatasetInfo, AnalysisResponse, TrainingResponse, PredictionResponse } from "../types/api";

export const api = {
  checkHealth: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>("/health");
    return response.data;
  },

  uploadDataset: async (file: File): Promise<DatasetInfo> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<DatasetInfo>("/api/v1/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  analyzeDataset: async (file: File, targetColumn?: string): Promise<AnalysisResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    if (targetColumn) {
      formData.append("target_column", targetColumn);
    }
    const response = await apiClient.post<AnalysisResponse>("/api/v1/analyze", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  trainModel: async (file: File, targetColumn: string): Promise<TrainingResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_column", targetColumn);
    const response = await apiClient.post<any>("/api/v1/train", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    
    if (response.data.job_id) {
      const jobId = response.data.job_id;
      return new Promise((resolve, reject) => {
        const pollInterval = setInterval(async () => {
          try {
            const statusResponse = await apiClient.get(`/api/v1/train/status/${jobId}`);
            const statusData = statusResponse.data;
            
            if (statusData.status === "completed") {
              clearInterval(pollInterval);
              resolve(statusData.result as TrainingResponse);
            } else if (statusData.status === "failed") {
              clearInterval(pollInterval);
              reject(new Error(statusData.error || "Training failed on the server."));
            }
          } catch (error) {
            clearInterval(pollInterval);
            reject(error);
          }
        }, 2000);
      });
    }

    return response.data;
  },

  predictDataset: async (modelId: string, file: File): Promise<PredictionResponse> => {
    const formData = new FormData();
    formData.append("model_id", modelId);
    formData.append("file", file);
    const response = await apiClient.post<PredictionResponse>("/api/v1/predict", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // Future endpoints
  // uploadDataset: async (file: File) => { ... }
  // analyzeDataset: async (file: File, target: string) => { ... }
  // trainModel: async (file: File, target: string) => { ... }
  // predict: async (file: File, modelId: string) => { ... }
};
