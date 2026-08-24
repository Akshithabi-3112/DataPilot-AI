import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, UploadCloud, BarChart2, Cpu, Activity, Menu, X, Trash2, CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useDataset } from "@/context/DatasetContext";

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Upload Dataset", path: "/upload", icon: UploadCloud },
  { name: "Analyze", path: "/analyze", icon: BarChart2 },
  { name: "Train Models", path: "/train", icon: Cpu },
  { name: "Predict", path: "/predict", icon: Activity },
];

export function AppShell() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { datasetInfo, analysisResult, trainingResult, clearDataset } = useDataset();

  const handleReset = () => {
    if (window.confirm("Are you sure you want to start over? This will clear all current session data.")) {
      clearDataset();
      navigate("/upload");
    }
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card/50">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            DataPilot AI
          </h1>
        </div>
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            let isLocked = false;
            if (item.path === "/analyze" && !datasetInfo) isLocked = true;
            if (item.path === "/train" && !analysisResult) isLocked = true;
            if (item.path === "/predict" && !trainingResult) isLocked = true;

            return (
              <Link
                key={item.path}
                to={isLocked ? "#" : item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : isLocked
                    ? "text-muted-foreground/50 cursor-not-allowed"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : isLocked ? "text-muted-foreground/50" : "text-muted-foreground")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        {datasetInfo && (
          <div className="p-4 border-t border-border">
            <Button variant="destructive" className="w-full justify-start" onClick={handleReset}>
              <Trash2 className="w-4 h-4 mr-2" />
              New Dataset
            </Button>
          </div>
        )}
      </aside>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="relative w-64 h-full bg-card border-r border-border flex flex-col">
            <div className="h-16 flex items-center justify-between px-6 border-b border-border">
              <h1 className="text-xl font-bold text-primary">DataPilot AI</h1>
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <nav className="flex-1 py-6 px-3 space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                
                let isLocked = false;
                if (item.path === "/analyze" && !datasetInfo) isLocked = true;
                if (item.path === "/train" && !analysisResult) isLocked = true;
                if (item.path === "/predict" && !trainingResult) isLocked = true;

                return (
                  <Link
                    key={item.path}
                    to={isLocked ? "#" : item.path}
                    onClick={() => { if (!isLocked) setIsMobileMenuOpen(false); }}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : isLocked
                        ? "text-muted-foreground/50 cursor-not-allowed"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon className={cn("w-5 h-5", isActive ? "text-primary" : isLocked ? "text-muted-foreground/50" : "text-muted-foreground")} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            {datasetInfo && (
              <div className="p-4 border-t border-border">
                <Button variant="destructive" className="w-full justify-start" onClick={() => { setIsMobileMenuOpen(false); handleReset(); }}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  New Dataset
                </Button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex-1" />
          <div className="hidden md:flex items-center gap-4 text-sm font-medium">
            <div className={cn("flex items-center gap-1.5", datasetInfo ? "text-emerald-500" : "text-muted-foreground")}>
              {datasetInfo ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              <span>Dataset</span>
            </div>
            <div className="h-px w-4 bg-border" />
            <div className={cn("flex items-center gap-1.5", analysisResult ? "text-emerald-500" : "text-muted-foreground")}>
              {analysisResult ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              <span>Analysis</span>
            </div>
            <div className="h-px w-4 bg-border" />
            <div className={cn("flex items-center gap-1.5", trainingResult ? "text-emerald-500" : "text-muted-foreground")}>
              {trainingResult ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              <span>Models</span>
            </div>
          </div>
          <div className="flex-1 flex justify-end">
            <div className="text-sm text-muted-foreground">Beta 1.0</div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
