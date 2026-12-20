"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoutIcon } from "./icons";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return (
    <button onClick={logout} className="btn-ghost gap-2" aria-label="Log out">
      <LogoutIcon /> <span className="hidden md:inline">Log out</span>
    </button>
  );
}