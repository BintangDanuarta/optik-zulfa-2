import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { adminCookieName, verifySession } from "../../lib/admin-auth";
import AdminDashboard from "../../components/AdminDashboard";

export const metadata = { title: "Admin Optik Zulfa 2", robots: { index: false, follow: false } };

async function ProtectedAdmin() {
  await connection();
  const token = (await cookies()).get(adminCookieName)?.value || "";
  if (!verifySession(token)) redirect("/admin/login");
  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="madmin-login-screen">
          <div className="madmin-empty-card">Memeriksa sesi admin...</div>
        </main>
      }
    >
      <ProtectedAdmin />
    </Suspense>
  );
}