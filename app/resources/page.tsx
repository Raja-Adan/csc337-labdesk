import { api } from "@/lib/api";
import { Card } from "@/components/Card";
import Link from "next/link";
import type { Equipment } from "@/lib/models";
export const dynamic = "force-dynamic";
export default async function Catalogue({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams,
    q = String(params.q || "").trim(),
    page = Math.max(1, parseInt(params.page || "") || 1);
  const url = (n: number) => "?q=" + encodeURIComponent(q) + "&page=" + n;
  const res = await api("/resources" + url(page) + "&limit=6");
  if (!res.ok) throw Error("Catalogue unavailable");
  const { data, meta } = await res.json();
  return (
    <>
      <small>Campus library</small>
      <h1>Lab equipment</h1>
      <form className="flex gap-2 mb-7" action="/resources">
        <input
          aria-label="Search equipment"
          placeholder="Search equipment or lab"
          name="q"
          defaultValue={q}
        />
        <button>Search</button>
      </form>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map((item: Equipment) => (
          <Card key={item.id} item={item} />
        ))}
      </div>
      {!data.length && (
        <p>
          No equipment found. <Link href="/resources">Clear search</Link>
        </p>
      )}
      <div className="flex items-center gap-6 mt-6">
        {page > 1 && <Link href={url(page - 1)}>← Previous</Link>}
        {data.length > 0 && (
          <span>
            Page {page} of {meta.totalPages} · {meta.total} results
          </span>
        )}
        {page < meta.totalPages && <Link href={url(page + 1)}>Next →</Link>}
      </div>
    </>
  );
}
