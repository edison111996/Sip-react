import { useAuth } from "../../context/AuthContext";
import { Navigate } from "react-router-dom";
import React from "react";


interface RequireRoleProps {
  roles: string[];
  children: React.ReactNode;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div>Cargando...</div>;
  if (!isAuthenticated || !user || !user.role) return <Navigate to="/login" />;
  if (!roles.includes(user.role)) return <Navigate to="/no-access" />;

  return <>{children}</>;
}
