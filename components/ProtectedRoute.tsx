"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

type ProtectedRouteProps = {
  children: React.ReactNode;
  roles?: ("ADMIN" | "MANAGER" | "CASHIER")[];
};

export default function ProtectedRoute({
  children,
  roles,
}: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    // Not logged in
    if (!user) {
      router.replace("/login");
      return;
    }

    // Logged in but doesn't have permission
    if (roles && profile && !roles.includes(profile.role)) {
      router.replace("/dashboard");
    }
  }, [loading, user, profile, roles, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (roles && profile && !roles.includes(profile.role)) {
    return null;
  }

  return <>{children}</>;
}