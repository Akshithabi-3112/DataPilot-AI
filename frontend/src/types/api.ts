export interface DatasetInfo {
  filename: string;
  rows: number;
  columns: number;
  column_names?: string[];
}

export interface ColumnTypes {
  numerical: string[];
  categorical: string[];
  id_like: string[];
}

export interface DataQuality {
  score: number;
  missing_values: number;
  duplicate_rows: number;
}

export interface MLTask {
  target: string;
  task_type: string;
  reason: string;
}

export interface CorrelationItem {
  column_a: string;
  column_b: string;
  correlation: number;
}

export interface CorrelationData {
  matrix: Record<string, Record<string, number | null>>;
  top_correlations: CorrelationItem[];
}

export interface AnalysisResponse {
  dataset: DatasetInfo;
  column_types: ColumnTypes;
  data_quality: DataQuality;
  statistics: Record<string, any>;
  correlation: CorrelationData | null;
  ml_task: MLTask | null;
}

export interface TrainingInfo {
  target_column: string;
  task_type: string;
  train_rows: number;
  test_rows: number;
}

export interface ModelResult {
  name: string;
  metrics: Record<string, any>;
}

export interface BestModelInfo {
  name: string;
  primary_metric: string;
  score: number;
  model_id: string;
}

export interface TrainingResponse {
  dataset: DatasetInfo;
  training: TrainingInfo;
  models: ModelResult[];
  best_model: BestModelInfo;
}

export interface HealthResponse {
  status: string;
  service: string;
}

export interface PredictionItem {
  prediction: any;
  probability?: Record<string, number>;
}

export interface PredictionResponse {
  model_id: string;
  task_type: string;
  predictions: PredictionItem[];
}
