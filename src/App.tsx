import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { RoleProtectedRoute } from "@/components/guards/RoleProtectedRoute";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Chatbot } from "@/components/chat/Chatbot";
import { ThemeProvider } from "@/components/ThemeProvider";

// Lazy loaded routes
const Index = lazy(() => import("./pages/Index"));
const Jobs = lazy(() => import("./pages/Jobs"));
const JobDetail = lazy(() => import("./pages/JobDetail"));
const SavedJobs = lazy(() => import("./pages/SavedJobs"));
const Profile = lazy(() => import("./pages/Profile"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const PostJob = lazy(() => import("./pages/PostJob"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const AdvancedSearch = lazy(() => import("./pages/AdvancedSearch"));
const NotFound = lazy(() => import("./pages/NotFound"));
const JobApplicants = lazy(() => import("./pages/JobApplicants"));
const Inbox = lazy(() => import("./pages/Inbox"));

const queryClient = new QueryClient();

// Fallback component for suspense
const PageLoader = () => (
  <div className="flex h-screen w-screen items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

// Layout wrapper for routes
const Layout = () => (
  <Suspense fallback={<PageLoader />}>
    <Outlet />
  </Suspense>
);

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID"}>
      <ThemeProvider defaultTheme="system" storageKey="lumora-theme">
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password/:token" element={<ResetPassword />} />
                  
                  {/* Public or Jobseeker Only - Employers cannot access these */}
                  <Route element={<RoleProtectedRoute allowedRoles={['guest', 'jobseeker']} />}>
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/jobs/:id" element={<JobDetail />} />
                    <Route path="/advanced-search" element={<AdvancedSearch />} />
                  </Route>

                  {/* Dashboard Layout Area */}
                  <Route element={<DashboardLayout />}>
                    {/* Protected Routes for Jobseekers and Employers */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/inbox" element={<Inbox />} />
                    </Route>

                    {/* Jobseeker Only Protected Routes */}
                    <Route element={<RoleProtectedRoute allowedRoles={['jobseeker']} />}>
                      <Route path="/saved" element={<SavedJobs />} />
                    </Route>

                    {/* Protected Routes for Employers Only */}
                    <Route element={<RoleProtectedRoute allowedRoles={['employer']} />}>
                      <Route path="/post-job" element={<PostJob />} />
                      <Route path="/jobs/:id/applicants" element={<JobApplicants />} />
                    </Route>
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
              <Chatbot />
            </BrowserRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;