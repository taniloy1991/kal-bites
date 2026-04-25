import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import CameraPage from "@/pages/CameraPage";
import ResultPage from "@/pages/ResultPage";
import FoodSearch from "@/pages/FoodSearch";
import BarcodeScannerPage from "@/pages/BarcodeScannerPage";
import QuickAddPage from "@/pages/QuickAddPage";
import CustomFoodsPage from "@/pages/CustomFoodsPage";
import ExercisePage from "@/pages/ExercisePage";
import NutritionChat from "@/pages/NutritionChat";
import FoodGallery from "@/pages/FoodGallery";
import Leaderboard from "@/pages/Leaderboard";
import MealPlanner from "@/pages/MealPlanner";
import FastingTracker from "@/pages/FastingTracker";
import Achievements from "@/pages/Achievements";
import FoodLog from "@/pages/FoodLog";
import ProgressPage from "@/pages/ProgressPage";
import ProfilePage from "@/pages/ProfilePage";
import EditProfile from "@/pages/EditProfile";
import Paywall from "@/pages/Paywall";
import InstallPage from "@/pages/InstallPage";
import AdminPanel from "@/pages/AdminPanel";
import AdminFoodItems from "@/pages/AdminFoodItems";
import NotFound from "@/pages/NotFound";
import { initReminders } from "@/lib/reminders";
import { useEffect } from "react";

const queryClient = new QueryClient();

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  return user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
};

const AppInit = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => { initReminders(); }, []);
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <ThemeProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppInit>
              <Routes>
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/install" element={<InstallPage />} />
                <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/camera" element={<CameraPage />} />
                  <Route path="/result" element={<ResultPage />} />
                  <Route path="/search" element={<FoodSearch />} />
                  <Route path="/barcode" element={<BarcodeScannerPage />} />
                  <Route path="/quick-add" element={<QuickAddPage />} />
                  <Route path="/custom-foods" element={<CustomFoodsPage />} />
                  <Route path="/exercise" element={<ExercisePage />} />
                  <Route path="/ai-chat" element={<NutritionChat />} />
                  <Route path="/gallery" element={<FoodGallery />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/meal-planner" element={<MealPlanner />} />
                  <Route path="/fasting" element={<FastingTracker />} />
                  <Route path="/achievements" element={<Achievements />} />
                  <Route path="/food-log" element={<FoodLog />} />
                  <Route path="/progress" element={<ProgressPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/edit-profile" element={<EditProfile />} />
                  <Route path="/paywall" element={<Paywall />} />
                </Route>
                <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
                <Route path="/admin/food-items" element={<ProtectedRoute><AdminFoodItems /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppInit>
          </AuthProvider>
        </BrowserRouter>
        </ThemeProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
