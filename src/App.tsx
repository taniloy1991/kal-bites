import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { isOnboarded } from "@/lib/onboarding-store";
import AppLayout from "@/components/AppLayout";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import CameraPage from "@/pages/CameraPage";
import ResultPage from "@/pages/ResultPage";
import FoodSearch from "@/pages/FoodSearch";
import FoodLog from "@/pages/FoodLog";
import ProgressPage from "@/pages/ProgressPage";
import ProfilePage from "@/pages/ProfilePage";
import Paywall from "@/pages/Paywall";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={isOnboarded() ? <Navigate to="/dashboard" replace /> : <Onboarding />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/camera" element={<CameraPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/search" element={<FoodSearch />} />
            <Route path="/food-log" element={<FoodLog />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/paywall" element={<Paywall />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
