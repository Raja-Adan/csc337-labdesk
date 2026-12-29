import { getServerSession } from "next-auth";
import { auth } from "@/lib/auth";
import { api } from "@/lib/api";
import { redirect } from "next/navigation";
import Dashboard from "@/components/Dashboard";
import { Logout } from "@/components/Login";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ resource?: string }>;
}) {
  const session = await getServerSession(auth);
  if (!session) redirect("/login");
  if (session.user.role !== "student") redirect("/staff");
  const res = await api("/resources?page=1&limit=100&q=");
  if (!res.ok) throw Error();
  return (
    <>
      <div className="flex justify-between items-center">
        <small>Student · {session.user.name}</small>
        <Logout />
      </div>
      <h1>My loans</h1>
      <Dashboard
        items={(await res.json()).data}
        initial={(await searchParams).resource}
      />
    </>
  );
}
