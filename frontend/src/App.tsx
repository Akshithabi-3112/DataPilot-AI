import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { DatasetProvider } from "@/context/DatasetContext";

const Dashboard = lazy(() => import("@/pages/Dashboard").then(m => ({ default: m.Dashboard })));
const Upload = lazy(() => import("@/pages/Upload").then(m => ({ default: m.Upload })));
const Analyze = lazy(() => import("@/pages/Analyze").then(m => ({ default: m.Analyze })));
const Train = lazy(() => import("@/pages/Train").then(m => ({ default: m.Train })));
const Predict = lazy(() => import("@/pages/Predict").then(m => ({ default: m.Predict })));

function App() {
  return (
    <BrowserRouter>
      <DatasetProvider>
        <Suspense fallback={
          <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="animate-spin rounded-full border-4 border-primary border-t-transparent h-12 w-12" />
          </div>
        }>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/train" element={<Train />} />
              <Route path="/predict" element={<Predict />} />
            </Route>
          </Routes>
        </Suspense>
      </DatasetProvider>
    </BrowserRouter>
  );
}

export default App;
