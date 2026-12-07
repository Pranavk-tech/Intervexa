import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AppShell from "./components/layout/AppShell";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import MyLearning from "./pages/MyLearning";
import InterviewSetup from "./pages/InterviewSetup";
import InterviewStudio from "./pages/InterviewStudio";
import ResumeIntelligence from "./pages/ResumeIntelligence";
import ConfidenceLab from "./pages/ConfidenceLab";
import PerformanceInsights from "./pages/PerformanceInsights";
import InterviewHistory from "./pages/InterviewHistory";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet border-t-transparent" />
      </div>
    );
  }
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/app"
        element={
          <PrivateRoute>
            <AppShell />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="learning" element={<MyLearning />} />
        <Route path="interview/setup" element={<InterviewSetup />} />
        <Route path="interview/studio/:id" element={<InterviewStudio />} />
        <Route path="resume" element={<ResumeIntelligence />} />
        <Route path="confidence" element={<ConfidenceLab />} />
        <Route path="insights" element={<PerformanceInsights />} />
        <Route path="history" element={<InterviewHistory />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}