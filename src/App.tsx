import { useEffect, useRef } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useAnswersStore } from "@/lib/stores";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AdminGuard } from "@/components/auth/AdminGuard";
import { VoiceSettingsProvider } from "@/contexts/VoiceSettingsContext";
import { ColorThemeProvider } from "@/components/ColorThemeProvider";
import { initializeReferenceData } from "@/lib/initReferenceData";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Assessment from "./pages/Assessment";
import DashboardExecutive from "./pages/DashboardExecutive";
import DashboardGRC from "./pages/DashboardGRC";
import DashboardSpecialist from "./pages/DashboardSpecialist";
import DashboardDynamic from "./pages/DashboardDynamic";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// Admin sub-pages
import {
  AdminOverview,
  AdminUsage,
  AdminContent,
  AdminData,
  AdminAI,
  AdminSIEM,
  AdminUsers,
  AdminAudit,
  AdminSystem,
  AdminDashboards,
} from "./pages/admin";

// Settings sub-pages
import {
  SettingsOverview,
  SettingsAppearance,
  SettingsVoice,
  SettingsNotifications,
  SettingsAssessment,
  SettingsDomains,
  SettingsMetrics,
} from "./pages/settings";

const queryClient = new QueryClient();

function AppContent() {
  const loadAnswers = useAnswersStore(state => state.loadAnswers);
  const initRef = useRef(false);

  useEffect(() => {
    loadAnswers();
    
    // Initialize reference data on first load
    if (!initRef.current) {
      initRef.current = true;
      initializeReferenceData().then(result => {
        if (!result.success) {
          console.warn('Reference data initialization:', result.message);
        }
      });
    }
  }, [loadAnswers]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Protected routes */}
        <Route path="/" element={
          <AuthGuard>
            <Layout />
          </AuthGuard>
        }>
          <Route index element={<Home />} />
          <Route path="home" element={<Home />} />
          <Route path="assessment" element={<Assessment />} />
          <Route path="dashboard" element={<Navigate to="/dashboard/executive" replace />} />
          <Route path="dashboard/executive" element={<DashboardExecutive />} />
          <Route path="dashboard/grc" element={<DashboardGRC />} />
          <Route path="dashboard/specialist" element={<DashboardSpecialist />} />
          <Route path="dashboard/:dashboardKey" element={<DashboardDynamic />} />
          {/* Settings routes with nested pages */}
          <Route path="settings" element={<Settings />}>
            <Route index element={<SettingsOverview />} />
            <Route path="appearance" element={<SettingsAppearance />} />
            <Route path="voice" element={<SettingsVoice />} />
            <Route path="notifications" element={<SettingsNotifications />} />
            <Route path="assessment" element={<SettingsAssessment />} />
            <Route path="domains" element={<SettingsDomains />} />
            <Route path="metrics" element={<SettingsMetrics />} />
          </Route>
          <Route path="profile" element={<Profile />} />
          
          {/* Admin routes with nested pages */}
          <Route path="admin" element={
            <AdminGuard>
              <Admin />
            </AdminGuard>
          }>
            <Route index element={<AdminOverview />} />
            <Route path="usage" element={<AdminUsage />} />
            <Route path="dashboards" element={<AdminDashboards />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="data" element={<AdminData />} />
            <Route path="ai" element={<AdminAI />} />
            <Route path="siem" element={<AdminSIEM />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="audit" element={<AdminAudit />} />
            <Route path="system" element={<AdminSystem />} />
          </Route>
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <ColorThemeProvider>
        <TooltipProvider>
          <VoiceSettingsProvider>
            <Toaster />
            <Sonner />
            <AppContent />
          </VoiceSettingsProvider>
        </TooltipProvider>
      </ColorThemeProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
