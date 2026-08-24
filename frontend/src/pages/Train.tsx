import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UploadCloud, AlertCircle, Cpu, Activity, CheckCircle2, ArrowRight, Trophy } from "lucide-react";
import { useDataset } from "@/context/DatasetContext";
import { api } from "@/api/endpoints";

export function Train() {
  const navigate = useNavigate();
  const { datasetInfo, file, analysisResult, trainingResult, setTrainingResult } = useDataset();
  
  // Use analysis result target if available, otherwise allow selection
  const defaultTarget = analysisResult?.ml_task?.target || "";
  const [targetColumn, setTargetColumn] = useState<string>(defaultTarget);
  
  const [isTraining, setIsTraining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrain = async () => {
    if (!file) {
      setError("No file found. Please upload a dataset first.");
      return;
    }
    
    if (!targetColumn) {
      setError("Please select a target column for training.");
      return;
    }
    
    setIsTraining(true);
    setError(null);
    
    try {
      const response = await api.trainModel(file, targetColumn);
      setTrainingResult(response);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during training.");
    } finally {
      setIsTraining(false);
    }
  };

  if (!datasetInfo) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Train Models</h1>
        <Card className="border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-muted p-4 rounded-full mb-4">
              <UploadCloud className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No dataset available</h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You need to upload a dataset before you can train machine learning models.
            </p>
            <Button onClick={() => navigate("/upload")}>
              Go to Upload
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle refresh when File is lost but metadata exists and we haven't trained yet
  if (!file && !trainingResult) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Train Models</h1>
        <Alert variant="destructive" className="border-destructive/50 bg-destructive/10">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>File Unavailable</AlertTitle>
          <AlertDescription>
            Your dataset file is no longer available after refresh. Please upload the dataset again to continue.
          </AlertDescription>
        </Alert>
        <Button onClick={() => navigate("/upload")} className="w-full">
          Upload Dataset Again
        </Button>
      </div>
    );
  }

  // Determine dynamic metric columns from the first model
  const metricKeys = trainingResult && trainingResult.models.length > 0 
    ? Object.keys(trainingResult.models[0].metrics) 
    : [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Train Models</h1>
          {analysisResult ? (
            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Analysis completed. Recommended task: <strong className="text-foreground">{analysisResult.ml_task?.task_type || "Unknown"}</strong></span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-2 text-sm text-amber-500">
              <AlertCircle className="h-4 w-4" />
              <span>Dataset not analyzed. <button onClick={() => navigate("/analyze")} className="underline font-medium hover:text-amber-600">Analyze Dataset</button></span>
            </div>
          )}
        </div>
        
        {!trainingResult && (
          <div className="flex items-center gap-3">
            <Select value={targetColumn} onValueChange={setTargetColumn}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Target Column" />
              </SelectTrigger>
              <SelectContent>
                {datasetInfo.column_names?.map(col => (
                  <SelectItem key={col} value={col}>{col}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleTrain} disabled={isTraining || !targetColumn}>
              {isTraining ? "Training..." : "Train Baseline Models"}
              {!isTraining && <Cpu className="ml-2 h-4 w-4" />}
            </Button>
          </div>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Training Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}


      {isTraining && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12">
            <div className="animate-spin rounded-full border-4 border-primary border-t-transparent h-12 w-12 mb-4" />
            <h3 className="text-lg font-medium">Training baseline models...</h3>
            <p className="text-muted-foreground mt-2 text-center max-w-sm">
              This may take a few moments depending on dataset size. Please do not refresh the page.
            </p>
          </CardContent>
        </Card>
      )}

      {trainingResult && !isTraining && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            
            {/* Best Model Card */}
            <Card className="lg:col-span-2 bg-gradient-to-br from-primary/10 via-card to-card border-primary/30 shadow-lg shadow-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <div className="bg-primary/20 p-2 rounded-full">
                    <Trophy className="h-6 w-6 text-primary" />
                  </div>
                  Best Model: {trainingResult.best_model.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <span className="text-xs text-muted-foreground uppercase font-semibold">Primary Metric ({trainingResult.best_model.primary_metric})</span>
                    <div className="text-3xl font-black text-primary mt-1">
                      {trainingResult.best_model.score.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground uppercase font-semibold">Model ID</span>
                    <div className="text-sm font-mono mt-1 p-2 bg-background rounded border text-muted-foreground break-all">
                      {trainingResult.best_model.model_id}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Training Overview */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5 text-muted-foreground" />
                  Training Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mt-2 text-sm">
                  <div className="flex justify-between items-center border-b pb-2 border-border/50">
                    <span className="text-muted-foreground">Dataset</span>
                    <span className="font-medium truncate max-w-[120px]" title={trainingResult.dataset.filename}>
                      {trainingResult.dataset.filename}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b pb-2 border-border/50">
                    <span className="text-muted-foreground">Target</span>
                    <Badge variant="outline" className="font-medium">{trainingResult.training.target_column}</Badge>
                  </div>
                  <div className="flex justify-between items-center border-b pb-2 border-border/50">
                    <span className="text-muted-foreground">Task Type</span>
                    <span className="font-medium">{trainingResult.training.task_type}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-muted-foreground">Data Split</span>
                    <span className="font-medium">
                      {trainingResult.training.train_rows} Train / {trainingResult.training.test_rows} Test
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {trainingResult.dataset.rows < 100 && (
            <Alert className="bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Small Dataset Warning</AlertTitle>
              <AlertDescription>
                This dataset contains a very small number of rows ({trainingResult.dataset.rows}). Evaluation scores may be heavily skewed and may not generalize well to unseen data.
              </AlertDescription>
            </Alert>
          )}

          {/* Model Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle>Model Leaderboard</CardTitle>
              <CardDescription>Evaluation results across all tested baseline models</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-bold">Model</TableHead>
                      {metricKeys.map(metric => (
                        <TableHead key={metric} className="text-right font-bold capitalize">
                          {metric.replace(/_/g, ' ')}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trainingResult.models.map((model) => {
                      const isBest = model.name === trainingResult.best_model.name;
                      return (
                        <TableRow key={model.name} className={isBest ? "bg-primary/10 border-l-4 border-primary" : "hover:bg-muted/50 transition-colors"}>
                          <TableCell className="font-medium flex items-center gap-2">
                            {model.name}
                            {isBest && (
                              <Badge variant="default" className="text-[10px] h-5 px-1.5 bg-primary">BEST</Badge>
                            )}
                          </TableCell>
                          {metricKeys.map(metric => (
                            <TableCell key={metric} className={`text-right ${isBest && metric === trainingResult.best_model.primary_metric ? "font-bold text-primary" : ""}`}>
                              {typeof model.metrics[metric] === 'number' 
                                ? model.metrics[metric].toFixed(4) 
                                : model.metrics[metric]}
                            </TableCell>
                          ))}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end pt-4 border-t bg-muted/20">
              <Button size="lg" onClick={() => navigate("/predict")} className="h-12 px-8">
                Continue to Prediction
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardFooter>
          </Card>

        </div>
      )}
    </div>
  );
}
