import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/api/endpoints";
import { Database, FileDigit, ShieldAlert, CheckCircle2, XCircle, Loader2, Cpu, PlayCircle } from "lucide-react";
import { useDataset } from "@/context/DatasetContext";

export function Dashboard() {
  const { datasetInfo, analysisResult, trainingResult, predictionResult } = useDataset();
  const [healthStatus, setHealthStatus] = useState<"checking" | "connected" | "disconnected">("checking");

  useEffect(() => {
    let mounted = true;
    
    const checkBackendHealth = async () => {
      try {
        await api.checkHealth();
        if (mounted) setHealthStatus("connected");
      } catch (error) {
        if (mounted) setHealthStatus("disconnected");
      }
    };

    checkBackendHealth();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      {/* Hero Section */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">DataPilot AI</h1>
        <p className="text-muted-foreground">
          Explore, analyze, train and predict from your data.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dataset</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold truncate" title={datasetInfo?.filename}>
              {datasetInfo ? datasetInfo.filename : <span className="text-muted-foreground font-normal">No dataset</span>}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {datasetInfo ? "Currently loaded" : "Upload a file to begin"}
            </p>
          </CardContent>
        </Card>
        
        <Card className="hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rows</CardTitle>
            <FileDigit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {datasetInfo ? datasetInfo.rows.toLocaleString() : <span className="text-muted-foreground font-normal">0</span>}
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Columns</CardTitle>
            <FileDigit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {datasetInfo ? datasetInfo.columns.toLocaleString() : <span className="text-muted-foreground font-normal">0</span>}
            </div>
          </CardContent>
        </Card>

        <Card className="hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
            <ShieldAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analysisResult ? `${(analysisResult.data_quality.score * 100).toFixed(0)}%` : <span className="text-muted-foreground font-normal">N/A</span>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Workflow Section */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Workflow</CardTitle>
            <CardDescription>Follow these steps to generate insights.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { num: 1, title: "Upload Dataset", desc: "Upload a CSV or XLSX file to begin.", completed: !!datasetInfo, locked: false },
              { num: 2, title: "Analyze", desc: "Perform EDA, check data quality, and discover target patterns.", completed: !!analysisResult, locked: !datasetInfo },
              { num: 3, title: "Train", desc: "Automatically train and evaluate baseline ML models.", completed: !!trainingResult, locked: !analysisResult },
              { num: 4, title: "Predict", desc: "Generate predictions using the best performing model.", completed: !!predictionResult, locked: !trainingResult }
            ].map((step) => (
              <div key={step.num} className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${step.locked ? 'bg-muted/20 opacity-75' : 'bg-card/50 hover:bg-muted/50'} ${step.completed ? 'border-primary/50 bg-primary/5' : ''}`}>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${step.completed ? 'bg-primary text-primary-foreground' : step.locked ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                  {step.completed ? <CheckCircle2 className="w-5 h-5" /> : step.num}
                </div>
                <div className="flex flex-col gap-1">
                  <span className={`font-semibold ${step.locked ? 'text-muted-foreground' : 'text-foreground'}`}>{step.title}</span>
                  <span className="text-sm text-muted-foreground">{step.desc}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Backend Status Section */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Backend Status</CardTitle>
            <CardDescription>Connection to the FastAPI Core.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
              <span className="font-medium">API Health</span>
              {healthStatus === "checking" && (
                <Badge variant="outline" className="gap-1 px-2 py-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Checking...
                </Badge>
              )}
              {healthStatus === "connected" && (
                <Badge className="bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25 border-emerald-500/20 gap-1 px-2 py-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Connected
                </Badge>
              )}
              {healthStatus === "disconnected" && (
                <Badge variant="destructive" className="gap-1 px-2 py-1">
                  <XCircle className="h-3 w-3" />
                  Disconnected
                </Badge>
              )}
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50 mt-4">
              <span className="font-medium flex items-center gap-2">
                <Cpu className="h-4 w-4 text-muted-foreground" />
                Training Status
              </span>
              {trainingResult ? (
                <Badge className="bg-primary/15 text-primary hover:bg-primary/25 border-primary/20 gap-1 px-2 py-1">
                  Completed
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 px-2 py-1 text-muted-foreground">
                  Not trained
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border bg-card/50 mt-4">
              <span className="font-medium flex items-center gap-2">
                <PlayCircle className="h-4 w-4 text-muted-foreground" />
                Prediction Status
              </span>
              {predictionResult ? (
                <Badge className="bg-primary/15 text-primary hover:bg-primary/25 border-primary/20 gap-1 px-2 py-1">
                  Completed
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 px-2 py-1 text-muted-foreground">
                  Not run
                </Badge>
              )}
            </div>
            
            {healthStatus === "disconnected" && (
              <p className="mt-4 text-sm text-muted-foreground">
                Please ensure the FastAPI backend is running on <code className="px-1 py-0.5 rounded bg-muted">http://localhost:8000</code> and CORS is properly configured.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
