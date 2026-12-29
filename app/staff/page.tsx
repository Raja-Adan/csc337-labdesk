import { getServerSession } from "next-auth";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Logout } from "@/components/Login";
export default async function Staff() {
  const session = await getServerSession(auth);
  if (session?.user.role !== "staff") redirect("/login");
  return (
    <>
      <small>Staff only</small>
      <h1>Staff workspace</h1>
      <p>
        Signed in as {session.user.name} · {session.user.role}
      </p>
      <p>
        Review current availability in the{" "}
        <a href="/resources">resource catalogue</a>.
      </p>
      <Logout />
    </>
  );
}
