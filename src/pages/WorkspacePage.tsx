import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { navigation } from "../data/navigation";
import { DashboardPage } from "./DashboardPage";
import { AIAssistantPage } from "./AIAssistantPage";
import { RoleWorkspacePage } from "./RoleWorkspacePage";

export function WorkspacePage() {
  const { page = "home" } = useParams();
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const allowed = navigation[user.role].some((item) => item.id === page);
  if (!allowed) return <Navigate to="/app/" replace />;
  if (page === "home") return <DashboardPage />;
  if (page === "ai") return <AIAssistantPage role={user.role} userId={user.id} />;
  return <RoleWorkspacePage role={user.role} page={page} />;
}
