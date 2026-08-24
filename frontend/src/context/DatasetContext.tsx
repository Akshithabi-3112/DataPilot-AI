import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { DatasetInfo, AnalysisResponse, TrainingResponse, PredictionResponse } from "@/types/api";

interface DatasetContextType {
  datasetInfo: DatasetInfo | null;
  setDatasetInfo: (info: DatasetInfo | null) => void;
  file: File | null;
  setFile: (file: File | null) => void;
  analysisResult: AnalysisResponse | null;
  setAnalysisResult: (result: AnalysisResponse | null) => void;
  trainingResult: TrainingResponse | null;
  setTrainingResult: (result: TrainingResponse | null) => void;
  predictionResult: PredictionResponse | null;
  setPredictionResult: (result: PredictionResponse | null) => void;
  clearDataset: () => void;
}

const DatasetContext = createContext<DatasetContextType | undefined>(undefined);

interface WorkflowState {
  version: number;
  datasetInfo: DatasetInfo | null;
  analysisResult: AnalysisResponse | null;
  trainingResult: TrainingResponse | null;
  predictionResult: PredictionResponse | null;
}

const STORAGE_KEY = "datapilot_workflow";
const CURRENT_VERSION = 1;

const getInitialState = (): WorkflowState => {
  const defaultState: WorkflowState = {
    version: CURRENT_VERSION,
    datasetInfo: null,
    analysisResult: null,
    trainingResult: null,
    predictionResult: null,
  };
  
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (!stored) return defaultState;
  
  try {
    const parsed = JSON.parse(stored);
    if (parsed.version !== CURRENT_VERSION) {
      sessionStorage.removeItem(STORAGE_KEY);
      return defaultState;
    }
    return {
      version: CURRENT_VERSION,
      datasetInfo: parsed.datasetInfo || null,
      analysisResult: parsed.analysisResult || null,
      trainingResult: parsed.trainingResult || null,
      predictionResult: parsed.predictionResult || null,
    };
  } catch (e) {
    sessionStorage.removeItem(STORAGE_KEY);
    return defaultState;
  }
};

export function DatasetProvider({ children }: { children: ReactNode }) {
  const initialState = getInitialState();
  const [datasetInfo, setDatasetInfo] = useState<DatasetInfo | null>(initialState.datasetInfo);
  const [file, setFile] = useState<File | null>(null); // File cannot be serialized, lives in memory
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(initialState.analysisResult);
  const [trainingResult, setTrainingResult] = useState<TrainingResponse | null>(initialState.trainingResult);
  const [predictionResult, setPredictionResult] = useState<PredictionResponse | null>(initialState.predictionResult);

  // Persist state changes to sessionStorage
  useEffect(() => {
    const stateToSave: WorkflowState = {
      version: CURRENT_VERSION,
      datasetInfo,
      analysisResult,
      trainingResult,
      predictionResult,
    };
    if (!datasetInfo && !analysisResult && !trainingResult && !predictionResult) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    }
  }, [datasetInfo, analysisResult, trainingResult, predictionResult]);

  const clearDataset = () => {
    setDatasetInfo(null);
    setFile(null);
    setAnalysisResult(null);
    setTrainingResult(null);
    setPredictionResult(null);
    
    sessionStorage.removeItem(STORAGE_KEY);
  };

  return (
    <DatasetContext.Provider value={{ 
      datasetInfo, setDatasetInfo, 
      file, setFile, 
      analysisResult, setAnalysisResult,
      trainingResult, setTrainingResult,
      predictionResult, setPredictionResult,
      clearDataset 
    }}>
      {children}
    </DatasetContext.Provider>
  );
}

export function useDataset() {
  const context = useContext(DatasetContext);
  if (context === undefined) {
    throw new Error("useDataset must be used within a DatasetProvider");
  }
  return context;
}
