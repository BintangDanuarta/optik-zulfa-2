import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { adminCookieName, verifySession } from "../../../lib/admin-auth";
import AdminLogin from "../../../components/AdminLogin";

export const metadata = { title: "Login Admin | Optik Zulfa 2", robots: { index: false, follow: false } };

async function LoginGate() {
  await connection();
  if (verifySession((await cookies()).get(adminCookieName)?.value || "")) redirect("/admin");
  return <AdminLogin />;
}

export default function AdminLoginPage() {
  return <Suspense fallback={<main className="admin-shell">Memuat login…</main>}><LoginGate /></Suspense>;
}