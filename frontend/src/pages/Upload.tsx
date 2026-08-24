import { useState, useRef } from "react";
import type { DragEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, FileType2, X, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { api } from "@/api/endpoints";
import { useDataset } from "@/context/DatasetContext";

export function Upload() {
  const navigate = useNavigate();
  const { setDatasetInfo, datasetInfo, setFile: setContextFile } = useDataset();
  
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (selectedFile: File): string | null => {
    if (!selectedFile) return "No file selected.";
    if (selectedFile.size === 0) return "The selected file is empty.";
    if (selectedFile.size > 50 * 1024 * 1024) return "File exceeds the 50MB limit.";
    
    const validTypes = [
      "text/csv", 
      "application/vnd.ms-excel", 
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ".csv", ".xlsx"
    ];
    
    const isCsvOrXlsx = 
      selectedFile.name.toLowerCase().endsWith(".csv") || 
      selectedFile.name.toLowerCase().endsWith(".xlsx") ||
      validTypes.includes(selectedFile.type);
      
    if (!isCsvOrXlsx) return "Unsupported file format. Please upload a .csv or .xlsx file.";
    
    return null;
  };

  const handleFileSelect = (selectedFile: File | null) => {
    setError(null);
    setIsSuccess(false);
    setDatasetInfo(null);
    
    if (!selectedFile) {
      setFile(null);
      return;
    }
    
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      setFile(null);
      return;
    }
    
    setFile(selectedFile);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    handleFileSelect(selected);
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files?.[0] || null;
    handleFileSelect(droppedFile);
  };

  const clearFile = () => {
    setFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setError(null);
    setProgress(20);
    
    try {
      // Simulate slight progress for UX
      const progressInterval = setInterval(() => {
        setProgress(p => (p < 80 ? p + 10 : p));
      }, 200);
      
      const response = await api.uploadDataset(file);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      // Update global state
      setDatasetInfo(response);
      setContextFile(file);
      setIsSuccess(true);
    } catch (err: any) {
      setProgress(0);
      setError(err.message || "An unexpected error occurred during upload.");
    } finally {
      setIsUploading(false);
    }
  };

  if (isSuccess && datasetInfo) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Upload Dataset</h1>
        
        <Card className="border-emerald-500/50 shadow-lg shadow-emerald-500/10">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto bg-emerald-500/10 p-3 rounded-full mb-4 w-fit">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <CardTitle className="text-2xl">Dataset Uploaded Successfully</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 mt-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border">
              <div className="flex items-center gap-3">
                <FileType2 className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-medium">{datasetInfo.filename}</p>
                  <p className="text-sm text-muted-foreground">
                    {datasetInfo.rows.toLocaleString()} rows · {datasetInfo.columns.toLocaleString()} columns
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button className="w-full text-md h-12" onClick={() => navigate("/analyze")}>
              Continue to Analysis
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={() => { setIsSuccess(false); clearFile(); }}>
              Upload a different file
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight">Upload Dataset</h1>
      
      {error && (
        <Alert variant="destructive" className="animate-in fade-in">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Upload Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>File Upload</CardTitle>
          <CardDescription>Upload your CSV or Excel data file here.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            accept=".csv,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            className="hidden"
          />

          {!file ? (
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-colors ${
                isDragging ? "border-primary bg-primary/5" : "border-border bg-muted/20 hover:bg-muted/40 hover:border-primary/50"
              }`}
            >
              <div className="bg-background p-4 rounded-full shadow-sm mb-4">
                <UploadCloud className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg mb-1">Drag & Drop your dataset</h3>
              <p className="text-sm text-muted-foreground mb-6 text-center max-w-[300px]">
                Supported formats: CSV, XLSX.<br/>
                Maximum size: 50MB.
              </p>
              <Button onClick={() => fileInputRef.current?.click()} variant="secondary">
                Browse Files
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border p-4 bg-muted/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="bg-background p-2 rounded shadow-sm shrink-0">
                    <FileType2 className="h-6 w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                
                {!isUploading && (
                  <Button variant="ghost" size="icon" onClick={clearFile} className="shrink-0 text-muted-foreground hover:text-destructive">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              {isUploading && (
                <div className="mt-4 space-y-2">
                  <Progress value={progress} className="h-2" />
                  <p className="text-xs text-center text-muted-foreground animate-pulse">
                    Processing dataset...
                  </p>
                </div>
              )}
            </div>
          )}

        </CardContent>
        
        <CardFooter>
          <Button 
            className="w-full" 
            disabled={!file || isUploading} 
            onClick={handleUpload}
          >
            {isUploading ? "Uploading..." : "Upload Dataset"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
