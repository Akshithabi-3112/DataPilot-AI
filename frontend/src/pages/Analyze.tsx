import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";
import { UploadCloud, AlertCircle, Cpu, ShieldCheck, FileType2, Activity, BarChart2, ArrowRight } from "lucide-react";
import { useDataset } from "@/context/DatasetContext";
import { api } from "@/api/endpoints";

export function Analyze() {
  const navigate = useNavigate();
  const { datasetInfo, file, analysisResult, setAnalysisResult } = useDataset();
  
  const [targetColumn, setTargetColumn] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!file) {
      setError("No file found. Please upload a dataset first.");
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const response = await api.analyzeDataset(file, targetColumn || undefined);
      setAnalysisResult(response);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-500";
    if (score >= 70) return "text-amber-500";
    return "text-destructive";
  };

  if (!datasetInfo) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Analyze Dataset</h1>
        <Card className="border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-muted p-4 rounded-full mb-4">
              <UploadCloud className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Upload a dataset first</h2>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You need to upload a CSV or Excel file before running the analysis pipeline.
            </p>
            <Button onClick={() => navigate("/upload")}>
              Go to Upload
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle refresh when File is lost but metadata exists and we haven't analyzed yet
  if (!file && !analysisResult) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in duration-500">
        <h1 className="text-3xl font-bold tracking-tight">Analyze Dataset</h1>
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

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Analyze Dataset</h1>
        
        {!analysisResult && (
          <div className="flex items-center gap-3">
            <Select value={targetColumn} onValueChange={setTargetColumn}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select Target (Optional)" />
              </SelectTrigger>
              <SelectContent>
                {datasetInfo.column_names?.map(col => (
                  <SelectItem key={col} value={col}>{col}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAnalyze} disabled={isAnalyzing}>
              {isAnalyzing ? "Analyzing..." : "Analyze Dataset"}
              {!isAnalyzing && <Activity className="ml-2 h-4 w-4" />}
            </Button>
          </div>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Analysis Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}


      {isAnalyzing && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12">
            <div className="animate-spin rounded-full border-4 border-primary border-t-transparent h-12 w-12 mb-4" />
            <h3 className="text-lg font-medium">Running Analysis Pipeline</h3>
            <p className="text-muted-foreground">Profiling data, checking quality, and calculating correlations...</p>
          </CardContent>
        </Card>
      )}

      {analysisResult && !isAnalyzing && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          
          {/* SECTION 1 - Overview */}
          <Card className="lg:col-span-1 hover:border-primary/20 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileType2 className="h-5 w-5 text-primary" />
                Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mt-2">
                <div className="flex justify-between items-center border-b pb-2 border-border/50">
                  <span className="text-muted-foreground">Filename</span>
                  <span className="font-medium truncate max-w-[150px]" title={analysisResult.dataset.filename}>
                    {analysisResult.dataset.filename}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b pb-2 border-border/50">
                  <span className="text-muted-foreground">Rows</span>
                  <span className="font-medium">{analysisResult.dataset.rows.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-2 border-border/50">
                  <span className="text-muted-foreground">Columns</span>
                  <span className="font-medium">{analysisResult.dataset.columns.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 2 - Data Quality */}
          <Card className="lg:col-span-1 hover:border-primary/20 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Data Quality
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="mt-4 flex flex-col items-center">
                <div className={`text-6xl font-black ${getScoreColor(analysisResult.data_quality.score)}`}>
                  {analysisResult.data_quality.score}
                </div>
                <div className="text-sm font-medium text-muted-foreground mt-1 uppercase tracking-widest">
                  API Analysis Score
                </div>
              </div>
              <div className="flex gap-6 mt-6 w-full justify-center">
                <div className="text-center">
                  <div className="text-xl font-bold">{analysisResult.data_quality.missing_values.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Missing Values</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold">{analysisResult.data_quality.duplicate_rows.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Duplicate Rows</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 6 - ML Task Recommendation */}
          <Card className="lg:col-span-1 bg-gradient-to-br from-card to-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Cpu className="h-5 w-5 text-primary" />
                Recommended ML Task
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 flex flex-col justify-center">
              {analysisResult.ml_task ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-muted-foreground uppercase">Target Column</span>
                    <div className="text-xl font-bold text-primary">{analysisResult.ml_task.target}</div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground uppercase">Task Type</span>
                    <Badge variant="default" className="mt-1 block w-fit text-sm">
                      {analysisResult.ml_task.task_type}
                    </Badge>
                  </div>
                  {analysisResult.ml_task.reason && (
                    <div>
                      <span className="text-xs text-muted-foreground uppercase">Reason</span>
                      <p className="text-sm font-medium mt-1 leading-snug">{analysisResult.ml_task.reason}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No task recommendation available.
                </div>
              )}
            </CardContent>
          </Card>

          {/* SECTION 3 - Column Types */}
          <Card className="md:col-span-2 lg:col-span-3 hover:border-primary/20 transition-colors">
            <CardHeader>
              <CardTitle className="text-lg">Detected Column Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-sm mb-3 flex items-center justify-between border-b pb-2">
                    Numerical <Badge variant="secondary">{analysisResult.column_types.numerical.length}</Badge>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.column_types.numerical.map(col => (
                      <Badge key={col} variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">{col}</Badge>
                    ))}
                    {analysisResult.column_types.numerical.length === 0 && <span className="text-sm text-muted-foreground">None</span>}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-3 flex items-center justify-between border-b pb-2">
                    Categorical <Badge variant="secondary">{analysisResult.column_types.categorical.length}</Badge>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.column_types.categorical.map(col => (
                      <Badge key={col} variant="outline" className="bg-fuchsia-500/10 text-fuchsia-500 border-fuchsia-500/20">{col}</Badge>
                    ))}
                    {analysisResult.column_types.categorical.length === 0 && <span className="text-sm text-muted-foreground">None</span>}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-sm mb-3 flex items-center justify-between border-b pb-2">
                    ID-Like / Other <Badge variant="secondary">{analysisResult.column_types.id_like.length}</Badge>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.column_types.id_like.map(col => (
                      <Badge key={col} variant="outline" className="bg-stone-500/10 text-stone-500 border-stone-500/20">{col}</Badge>
                    ))}
                    {analysisResult.column_types.id_like.length === 0 && <span className="text-sm text-muted-foreground">None</span>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 5 - Correlations */}
          {analysisResult.correlation && analysisResult.correlation.top_correlations.length > 0 && (
            <Card className="md:col-span-2 lg:col-span-3 hover:border-primary/20 transition-colors">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-primary" />
                  Top Feature Correlations
                </CardTitle>
                <CardDescription>Absolute correlation strength between numeric features</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analysisResult.correlation.top_correlations.map(c => ({
                      name: `${c.column_a} ↔ ${c.column_b}`,
                      value: Math.abs(c.correlation),
                      original: c.correlation
                    }))}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" domain={[0, 1]} tick={{fill: 'hsl(var(--muted-foreground))'}} />
                    <YAxis dataKey="name" type="category" tick={{fill: 'hsl(var(--foreground))', fontSize: 12}} width={140} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(_value: any, _name: any, props: any) => [props.payload.original.toFixed(3), "Correlation"]}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {analysisResult.correlation.top_correlations.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.correlation >= 0 ? "hsl(var(--chart-1))" : "hsl(var(--chart-2))"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* SECTION 4 - Statistics Summary */}
          {analysisResult.statistics && Object.keys(analysisResult.statistics).length > 0 && (
            <Card className="md:col-span-2 lg:col-span-3 hover:border-primary/20 transition-colors">
              <CardHeader>
                <CardTitle className="text-lg">Numeric Column Statistics</CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Column</TableHead>
                      <TableHead className="text-right">Mean</TableHead>
                      <TableHead className="text-right">Std Dev</TableHead>
                      <TableHead className="text-right">Min</TableHead>
                      <TableHead className="text-right">Median</TableHead>
                      <TableHead className="text-right">Max</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(analysisResult.statistics).map(([colName, stats]: [string, any]) => (
                      <TableRow key={colName}>
                        <TableCell className="font-medium">{colName}</TableCell>
                        <TableCell className="text-right">{stats.mean?.toFixed(2) ?? "—"}</TableCell>
                        <TableCell className="text-right">{stats.std?.toFixed(2) ?? "—"}</TableCell>
                        <TableCell className="text-right">{stats.min?.toFixed(2) ?? "—"}</TableCell>
                        <TableCell className="text-right">{stats['50%']?.toFixed(2) ?? "—"}</TableCell>
                        <TableCell className="text-right">{stats.max?.toFixed(2) ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Proceed to Train CTA */}
          <div className="md:col-span-2 lg:col-span-3 flex justify-end mt-4">
            <Button size="lg" onClick={() => navigate("/train")} className="h-12 px-8 shadow-lg shadow-primary/20">
              Proceed to Train Models
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

        </div>
      )}
    </div>
  );
}
