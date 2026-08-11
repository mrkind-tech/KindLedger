"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { getOpenCashSession } from "@/lib/cashSession";

export function useRequireCashSession() {
  const router = useRouter();
  const { profile } = useAuth();

  useEffect(() => {
    async function checkSession() {
      // Wait until the user profile is loaded
      if (!profile) return;

      try {
        const session = await getOpenCashSession(profile.id);

        if (!session) {
          alert("Please open a cash session before recording transactions.");
          router.replace("/opening-cash");
        }
      } catch (error) {
        console.error("Cash session check failed:", error);
      }
    }

    checkSession();
  }, [profile, router]);
}