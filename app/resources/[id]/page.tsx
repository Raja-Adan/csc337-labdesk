import { api } from "@/lib/api";
import { notFound } from "next/navigation";
import Link from "next/link";
export const revalidate = 60;
export async function generateStaticParams() {
  return [];
}
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[\w-]+$/.test(id)) notFound();
  const res = await api("/resources/" + id, {
    cache: "force-cache",
    next: { revalidate: 60 },
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw Error("Equipment unavailable");
  const item = await res.json();
  return (
    <>
      <Link href="/resources">← All equipment</Link>
      <section className="panel mt-8">
        <small>{item.location} lab</small>
        <h1>{item.name}</h1>
        <span className="badge">
          {item.available} of {item.quantity} available
        </span>
        <p>{item.description}</p>
        <p>
          Stock refreshes every minute. We check it again when you request a
          loan.
        </p>
        <Link className="btn" href={"/dashboard?resource=" + id}>
          Request loan →
        </Link>
      </section>
    </>
  );
}
