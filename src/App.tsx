import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { AppShell } from "./components/AppShell";
import { LoginPage } from "./pages/LoginPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import { LandingPage } from "./pages/LandingPage";
import { SignupPage } from "./pages/SignupPage";
import { ActivateAccountPage } from "./pages/ActivateAccountPage";

function ProtectedWorkspace() {
  const { user } = useAuth();
  return user ? <AppShell /> : <Navigate to="/login" replace />;
}

export function App() {
  const { user } = useAuth();
  const location = useLocation();
  return (
    <div key={location.pathname} className="route-transition"><Routes>
      <Route path="/" element={user ? <Navigate to="/app/home" replace /> : <LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/app/home" replace /> : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to="/app/home" replace /> : <SignupPage />} />
      <Route path="/activate" element={user ? <Navigate to="/app/home" replace /> : <ActivateAccountPage />} />
      <Route path="/app" element={<ProtectedWorkspace />}>
        <Route index element={<Navigate to="home" replace />} />
        <Route path=":page" element={<WorkspacePage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? "/app/home" : "/login"} replace />} />
    </Routes></div>
  );
}
