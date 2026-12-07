import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { navigation } from "../data/navigation";
import { DashboardPage } from "./DashboardPage";
import { AIAssistantPage } from "./AIAssistantPage";
import { RoleWorkspacePage } from "./RoleWorkspacePage";
import { ManagedAccountsPage } from "./ManagedAccountsPage";

export function WorkspacePage() {
  const { page = "home" } = useParams();
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const allowed = navigation[user.role].some((item) => item.id === page);
  if (!allowed) return <Navigate to="/app/" replace />;
  if (page === "home") return <DashboardPage />;
  if (page === "ai") return <AIAssistantPage role={user.role} userId={user.id} subject={user.subject} />;
  if (page === "students" && (user.role === "teacher" || user.role === "solo")) return <ManagedAccountsPage ownerId={user.id} accountRole="student" />;
  if (page === "staff" && (user.role === "teacher" || user.role === "admin")) return <ManagedAccountsPage ownerId={user.id} accountRole="secretary" />;
  return <RoleWorkspacePage role={user.role} page={page} subject={user.subject} />;
}
