import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { useDashboardBusinessId } from "../../../../hooks/useDashboardBusinessId";

export default function CollabLegacyRedirect() {
  const { tab } = useParams();
  const { user } = useAuth() as { user?: { businessId?: string } | null };
  const businessId = useDashboardBusinessId() || user?.businessId || "";

  if (!businessId) {
    return <Navigate to="/login" replace />;
  }

  const suffix = tab ? `/${tab}` : "/profile";

  return (
    <Navigate
      to={`/business/${businessId}/dashboard/collab${suffix}`}
      replace
    />
  );
}
