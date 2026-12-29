"use client";
import { useState } from "react";
import type { Equipment, Loan } from "@/lib/models";
export type Draft = Pick<Loan, "resourceId" | "quantity">;
export function LoanForm({
  items,
  initial,
  busy,
  error,
  submit,
}: {
  items: Equipment[];
  initial?: string;
  busy: boolean;
  error?: string;
  submit: (draft: Draft) => void;
}) {
  const [validation, setValidation] = useState("");
  return (
    <form
      className="panel"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const resourceId = String(data.get("resourceId") || ""),
          quantity = Number(data.get("quantity"));
        if (!resourceId) return setValidation("Choose equipment first.");
        if (!Number.isSafeInteger(quantity) || quantity < 1)
          return setValidation("Enter a positive whole number.");
        setValidation("");
        submit({ resourceId, quantity });
      }}
    >
      <h2>Request a loan</h2>
      <label>
        Equipment
        <select name="resourceId" defaultValue={initial || ""}>
          <option value="">Choose equipment</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} ({i.available} left)
            </option>
          ))}
        </select>
      </label>
      <label>
        Quantity
        <input type="number" name="quantity" min="1" defaultValue="1" />
      </label>
      {(validation || error) && <p role="alert">{validation || error}</p>}
      <button disabled={busy}>{busy ? "Please wait…" : "Request loan"}</button>
    </form>
  );
}
