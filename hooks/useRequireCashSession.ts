"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getOpenCashSession } from "@/lib/cashSession";

export function useRequireCashSession() {
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      try {
        const session = await getOpenCashSession();

        if (!session) {
          alert("Please open a cash session before recording transactions.");
          router.replace("/opening-cash");
        }
      } catch (error) {
        console.error(error);
      }
    }

    checkSession();
  }, [router]);
}