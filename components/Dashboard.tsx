"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
  useMutation,
} from "@tanstack/react-query";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoanForm, type Draft } from "./LoanForm";
import type { Equipment, Loan } from "@/lib/models";
type Props = { items: Equipment[]; initial?: string };
export default function Dashboard(props: Props) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Loans {...props} />
    </QueryClientProvider>
  );
}
async function request(draft?: Draft) {
  const r = await fetch(
    "/api/bookings",
    draft
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        }
      : { cache: "no-store" },
  );
  const body = await r.json();
  if (!r.ok) throw Error(body.message || "Could not process loans.");
  return body.data ?? body;
}
function Loans({ items, initial }: Props) {
  const cache = useQueryClient(),
    router = useRouter();
  const queryKey = ["mine"];
  const loans = useQuery<Loan[]>({
    queryKey,
    queryFn: () => request(),
    retry: 1,
  });
  const mutation = useMutation({
    mutationFn: (draft: Draft) => request(draft),
    onMutate: async (draft) => {
      await cache.cancelQueries({ queryKey });
      const previous = cache.getQueryData<Loan[]>(queryKey) ?? [];
      cache.setQueryData(queryKey, [
        { ...draft, id: "temporary", status: "sending" },
        ...previous,
      ]);
      return { previous };
    },
    onError: (_error, _draft, context) =>
      cache.setQueryData(queryKey, context?.previous ?? []),
    onSuccess: (loan: Loan) => {
      cache.setQueryData<Loan[]>(queryKey, (old) => [
        loan,
        ...(old ?? []).filter((l) => l.id !== "temporary"),
      ]);
      router.refresh();
    },
    onSettled: () => cache.invalidateQueries({ queryKey }),
  });
  return (
    <div className="grid md:grid-cols-5 gap-6 items-start">
      <div className="md:col-span-2">
        <LoanForm
          items={items}
          initial={initial}
          busy={mutation.isPending || !loans.data}
          error={mutation.error?.message}
          submit={mutation.mutate}
        />
      </div>
      <section className="panel md:col-span-3">
        <h2>Loan history</h2>
        {loans.isPending && <p>Loading loans…</p>}
        {loans.isError && (
          <p role="alert">
            {loans.error.message}{" "}
            <button onClick={() => loans.refetch()}>Retry</button>
          </p>
        )}
        {loans.data?.length === 0 && <p>You have no loans yet.</p>}
        <ul>
          {loans.data?.map((l) => (
            <li
              key={l.id}
              className="flex justify-between gap-3 items-center border-t mt-4 pt-4"
            >
              <div>
                <b>
                  {items.find((i) => String(i.id) === String(l.resourceId))
                    ?.name ?? l.resourceId}
                </b>
                <div>Quantity · {l.quantity}</div>
              </div>
              <span className="badge">{l.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
