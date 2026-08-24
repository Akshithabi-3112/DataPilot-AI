import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Cpu, UploadCloud, Activity, Play, RefreshCw, FileText } from "lucide-react";
import { useDataset } from "@/context/DatasetContext";
import { api } from "@/api/endpoints";

export function Predict() {
  const navigate = useNavigate();
  const { trainingResult, predictionResult, setPredictionResult } = useDataset();
  
  const [predictionFile, setPredictionFile] = useState<File | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!trainingResult || !trainingResult.best_model.model_id) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Predict</h1>
        <Card className="border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-muted p-4 rounded-full mb-4">
              <Cpu className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">No trained model available</h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You need to train a model first before you can run predictions on new data.
            </p>
            <Button onClick={() => navigate("/train")}>
              Train a Model
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const modelId = trainingResult.best_model.model_id;
  const modelName = trainingResult.best_model.name;
  const expectedTarget = trainingResult.training.target_column;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPredictionFile(e.target.files[0]);
      setError(null);
    }
  };

  const handlePredict = async () => {
    if (!predictionFile) {
      setError("Please select a file to run predictions on.");
      return;
    }
    
    setIsPredicting(true);
    setError(null);
    
    try {
      const response = await api.predictDataset(modelId, predictionFile);
      setPredictionResult(response);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during prediction.");
    } finally {
      setIsPredicting(false);
    }
  };

  const handleReset = () => {
    setPredictionResult(null);
    setPredictionFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Helper removed as unused

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Run Predictions</h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <Cpu className="h-4 w-4" />
            <span>Using Model: <strong className="text-foreground">{modelName}</strong></span>
          </div>
        </div>
        
        {predictionResult && (
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Run New Prediction
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Prediction Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!predictionResult && !isPredicting && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle>Model Information</CardTitle>
              <CardDescription>The active model selected for inference.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-xs text-muted-foreground uppercase font-semibold">Model Name</span>
                <div className="font-medium">{modelName}</div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase font-semibold">Model ID</span>
                <div className="font-mono text-sm bg-muted p-2 rounded break-all mt-1">{modelId}</div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase font-semibold">Expected Features</span>
                <div className="text-sm mt-1 text-muted-foreground">
                  The uploaded dataset must match the original training features. <br/>
                  <strong className="text-destructive font-semibold">Do not include the target column: {expectedTarget}</strong>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle>Inference Data</CardTitle>
              <CardDescription>Upload a CSV or Excel file containing new feature data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <input
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileSelect}
              />
              
              {!predictionFile ? (
                <div 
                  className="border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="h-10 w-10 text-muted-foreground mb-4" />
                  <p className="font-medium">Click to select file</p>
                  <p className="text-sm text-muted-foreground mt-1">CSV or XLSX without target column</p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="h-8 w-8 text-primary flex-shrink-0" />
                    <div className="overflow-hidden">
                      <p className="font-medium truncate">{predictionFile.name}</p>
                      <p className="text-xs text-muted-foreground">{(predictionFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { setPredictionFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}>
                    Remove
                  </Button>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full" 
                size="lg" 
                onClick={handlePredict} 
                disabled={!predictionFile}
              >
                <Play className="mr-2 h-5 w-5" />
                Run Predictions
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {isPredicting && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12">
            <div className="animate-spin rounded-full border-4 border-primary border-t-transparent h-12 w-12 mb-4" />
            <h3 className="text-lg font-medium">Running predictions...</h3>
            <p className="text-muted-foreground mt-2 text-center max-w-sm">
              Applying the trained model to your new data. This may take a few moments.
            </p>
          </CardContent>
        </Card>
      )}

      {predictionResult && !isPredicting && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-primary/10 to-card border-primary/20 hover:border-primary/40 transition-colors">
              <CardContent className="p-6 flex flex-col justify-center h-full">
                <span className="text-sm text-muted-foreground font-medium mb-1 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Total Predictions
                </span>
                <span className="text-4xl font-bold text-primary">
                  {predictionResult.predictions.length.toLocaleString()}
                </span>
              </CardContent>
            </Card>
            
            <Card className="hover:border-primary/20 transition-colors">
              <CardContent className="p-6 flex flex-col justify-center h-full space-y-2">
                <div>
                  <span className="text-xs text-muted-foreground uppercase">Task Type</span>
                  <div className="font-medium">{predictionResult.task_type}</div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground uppercase">Model ID</span>
                  <div className="font-mono text-xs text-muted-foreground truncate">{predictionResult.model_id}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle>Prediction Results</CardTitle>
              <CardDescription>Inference results for the uploaded dataset</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto max-h-[500px]">
                <Table>
                  <TableHeader className="sticky top-0 bg-background z-10 shadow-sm">
                    <TableRow>
                      <TableHead className="w-[100px]">Row</TableHead>
                      <TableHead>Prediction</TableHead>
                      {/* Only show Probability column if probabilities exist in first item */}
                      {predictionResult.predictions[0]?.probability && (
                        <TableHead className="w-[300px]">Probability Distribution</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {predictionResult.predictions.map((item, index) => {
                      const probs = item.probability;
                      const hasProbs = !!probs;
                      
                      return (
                        <TableRow key={index}>
                          <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-medium bg-background text-sm px-2 py-1">
                              {String(item.prediction)}
                            </Badge>
                          </TableCell>
                          {hasProbs && (
                            <TableCell>
                              <div className="space-y-1.5 w-full max-w-xs">
                                {Object.entries(probs).map(([className, probValue]) => (
                                  <div key={className} className="flex items-center text-xs">
                                    <span className="w-16 truncate mr-2" title={className}>{className}:</span>
                                    <div className="flex-1 mr-2">
                                      <Progress value={probValue * 100} className="h-1.5" />
                                    </div>
                                    <span className="w-12 text-right">{(probValue * 100).toFixed(1)}%</span>
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
