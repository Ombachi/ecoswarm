import { Suspense, lazy, useEffect } from "react";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AppProvider, useApp } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import { PointsProvider } from "@/context/PointsContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { LayoutProvider } from "@/context/LayoutContext";
import { Loader2 } from "lucide-react";
import { useAnalyticsTracker } from "@/hooks/useAnalyticsTracker";
import { clearPostLoginPath, peekPostLoginPath, postLoginDestination } from "@/lib/postLoginPath";
import { MERCH_CATEGORY, shopPath } from "@/lib/shopCatalog";

// Critical path - loaded immediately
import { LoginScreen } from "@/pages/LoginScreen";
import { SignupScreen } from "@/pages/SignupScreen";

// Lazy loaded routes for code splitting
const OnboardingScreen = lazy(() => import("@/pages/OnboardingScreen").then(m => ({ default: m.OnboardingScreen })));
const ForgotPasswordScreen = lazy(() => import("@/pages/ForgotPasswordScreen").then(m => ({ default: m.ForgotPasswordScreen })));
const ResetPasswordScreen = lazy(() => import("@/pages/ResetPasswordScreen").then(m => ({ default: m.ResetPasswordScreen })));
const DashboardScreen = lazy(() => import("@/pages/DashboardScreen").then(m => ({ default: m.DashboardScreen })));
const EcoMarketScreen = lazy(() => import("@/pages/EcoMarketScreen").then(m => ({ default: m.EcoMarketScreen })));
const ToolsScreen = lazy(() => import("@/pages/ToolsScreen").then(m => ({ default: m.ToolsScreen })));
const ProfileScreen = lazy(() => import("@/pages/ProfileScreen").then(m => ({ default: m.ProfileScreen })));
const AboutScreen = lazy(() => import("@/pages/AboutScreen").then(m => ({ default: m.AboutScreen })));
const PublicCoursesScreen = lazy(() => import("@/pages/PublicCoursesScreen").then(m => ({ default: m.PublicCoursesScreen })));
const PublicMarketScreen = lazy(() => import("@/pages/PublicMarketScreen").then(m => ({ default: m.PublicMarketScreen })));
const SettingsScreen = lazy(() => import("@/pages/SettingsScreen").then(m => ({ default: m.SettingsScreen })));
const EditProfileScreen = lazy(() => import("@/pages/EditProfileScreen").then(m => ({ default: m.EditProfileScreen })));
const ModuleScreen = lazy(() => import("@/pages/ModuleScreen").then(m => ({ default: m.ModuleScreen })));
const PrivacyPolicyScreen = lazy(() => import("@/pages/PrivacyPolicyScreen").then(m => ({ default: m.PrivacyPolicyScreen })));
const FeedbackScreen = lazy(() => import("@/pages/FeedbackScreen").then(m => ({ default: m.FeedbackScreen })));
const RateAppScreen = lazy(() => import("@/pages/RateAppScreen").then(m => ({ default: m.RateAppScreen })));
const TermsOfServiceScreen = lazy(() => import("@/pages/TermsOfServiceScreen").then(m => ({ default: m.TermsOfServiceScreen })));
const OfflinePage = lazy(() => import("@/pages/OfflinePage").then(m => ({ default: m.OfflinePage })));
const LandingPage = lazy(() => import("@/pages/LandingPage").then(m => ({ default: m.LandingPage })));
const AdminPanel = lazy(() => import("@/pages/AdminPanel").then(m => ({ default: m.AdminPanel })));
const InboxScreen = lazy(() => import("@/pages/InboxScreen").then(m => ({ default: m.InboxScreen })));
const CalendarScreen = lazy(() => import("@/pages/CalendarScreen").then(m => ({ default: m.CalendarScreen })));
const PurchasesScreen = lazy(() => import("@/pages/PurchasesScreen").then(m => ({ default: m.PurchasesScreen })));
const EarningsScreen = lazy(() => import("@/pages/EarningsScreen").then(m => ({ default: m.EarningsScreen })));
const CertificateVerifyScreen = lazy(() => import("@/pages/CertificateVerifyScreen").then(m => ({ default: m.CertificateVerifyScreen })));
const CertificatesScreen = lazy(() => import("@/pages/CertificatesScreen").then(m => ({ default: m.CertificatesScreen })));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function AnalyticsTracker() {
  useAnalyticsTracker();
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function AppRoutes() {
  const { isLoading, authUserId, isAdmin } = useApp();
  const location = useLocation();
  const here = location.pathname + location.search;

  // The page a visitor was heading to before signing in is forgotten once they reach it.
  useEffect(() => {
    if (authUserId && peekPostLoginPath() === here) clearPostLoginPath();
  }, [authUserId, here]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const hasSession = Boolean(authUserId);
  const isAuthenticated = hasSession;
  // Where a signed-in person lands: the item or page they chose before signing in, else their home.
  const home = isAdmin ? "/admin" : postLoginDestination("/dashboard");

  const requireAuthed = (element: JSX.Element) => {
    if (!isAuthenticated) return <Navigate to="/" replace />;
    return element;
  };

  // Admin redirect helper - admin goes straight to /admin for all regular user routes
  const authedRoute = (element: JSX.Element) => {
    if (!isAuthenticated) return <Navigate to="/" replace />;
    if (isAdmin) return <Navigate to="/admin" replace />;
    return element;
  };

    return (
      <ErrorBoundary>
        <AnalyticsTracker />
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={isAuthenticated ? <Navigate to={home} replace /> : <LandingPage />} />
            <Route path="/welcome" element={<Navigate to="/" replace />} />
            <Route path="/onboarding" element={<OnboardingScreen />} />
            <Route path="/login" element={isAuthenticated ? <Navigate to={home} replace /> : <LoginScreen />} />
            <Route path="/signup" element={isAuthenticated ? <Navigate to={home} replace /> : <SignupScreen />} />
            <Route path="/forgot-password" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <ForgotPasswordScreen />} />
            <Route path="/reset-password" element={<ResetPasswordScreen />} />
            <Route path="/about" element={<AboutScreen />} />
            <Route path="/terms-of-service" element={<TermsOfServiceScreen />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyScreen />} />
            <Route path="/offline" element={<OfflinePage />} />
            <Route path="/verify/:certId" element={<CertificateVerifyScreen />} />
            <Route path="/cert/:certId" element={<CertificateVerifyScreen />} />

            <Route path="/dashboard" element={<ErrorBoundary>{authedRoute(<DashboardScreen />)}</ErrorBoundary>} />
            <Route path="/ecomarket" element={<ErrorBoundary>{isAuthenticated ? authedRoute(<EcoMarketScreen />) : <PublicMarketScreen />}</ErrorBoundary>} />
            <Route path="/tools" element={<ErrorBoundary>{isAuthenticated ? authedRoute(<ToolsScreen />) : <PublicCoursesScreen />}</ErrorBoundary>} />
            <Route path="/courses" element={<ErrorBoundary>{isAuthenticated ? authedRoute(<ToolsScreen />) : <PublicCoursesScreen />}</ErrorBoundary>} />
            <Route path="/profile" element={<ErrorBoundary>{authedRoute(<ProfileScreen />)}</ErrorBoundary>} />
            <Route path="/settings" element={<ErrorBoundary>{authedRoute(<SettingsScreen />)}</ErrorBoundary>} />
            <Route path="/feedback" element={authedRoute(<FeedbackScreen />)} />
            <Route path="/rate-app" element={authedRoute(<RateAppScreen />)} />
            <Route path="/edit-profile" element={authedRoute(<EditProfileScreen />)} />
            <Route path="/module/:moduleId" element={<ErrorBoundary>{authedRoute(<ModuleScreen />)}</ErrorBoundary>} />
            <Route path="/inbox" element={<ErrorBoundary>{authedRoute(<InboxScreen />)}</ErrorBoundary>} />
            <Route path="/calendar" element={authedRoute(<CalendarScreen />)} />
            <Route path="/merch" element={<Navigate to={shopPath({ category: MERCH_CATEGORY })} replace />} />
            <Route path="/purchases" element={<ErrorBoundary>{authedRoute(<PurchasesScreen />)}</ErrorBoundary>} />
            <Route path="/certificates" element={<ErrorBoundary>{authedRoute(<CertificatesScreen />)}</ErrorBoundary>} />
            <Route path="/earnings" element={<ErrorBoundary>{authedRoute(<EarningsScreen />)}</ErrorBoundary>} />
            <Route path="/admin" element={<ErrorBoundary>{requireAuthed(<AdminPanel />)}</ErrorBoundary>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <AuthProvider>
          <PointsProvider>
            <NotificationProvider>
              <LayoutProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                  <ScrollToTop />
                  <AppRoutes />
                </BrowserRouter>
              </LayoutProvider>
            </NotificationProvider>
          </PointsProvider>
        </AuthProvider>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
