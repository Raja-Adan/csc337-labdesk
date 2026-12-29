import { NextRequest } from "next/server";
import { encode, decode } from "next-auth/jwt";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import type { Loan } from "@/lib/models";
import { requestLog } from "@/lib/log";
export const dynamic = "force-dynamic";
const inventory = [
  [
    "Digital oscilloscope",
    "Inspect two signals at once with dual probes and a 100 MHz bandwidth.",
    8,
    "Electronics",
  ],
  [
    "Arduino starter kit",
    "Prototype a circuit with an Uno board, breadboard, sensors and jumpers.",
    16,
    "Robotics",
  ],
  [
    "Optical microscope",
    "View prepared slides at up to 400× magnification.",
    5,
    "Biology",
  ],
  [
    "Digital multimeter",
    "Measure voltage, current and resistance with insulated probes.",
    12,
    "Electronics",
  ],
  [
    "DSLR camera",
    "Record experiments with an 18–55 mm lens and a tripod.",
    3,
    "Media",
  ],
  [
    "Bench power supply",
    "Supply adjustable DC power to low-voltage prototypes.",
    4,
    "Electronics",
  ],
  [
    "Logic analyzer",
    "Capture and decode digital signals across eight channels.",
    6,
    "Robotics",
  ],
  [
    "Precision balance",
    "Measure samples to the nearest 0.01 gram.",
    2,
    "Chemistry",
  ],
] as const;
const file = process.env.VERCEL ? "/tmp/csc337-loans.json" : "demo-data.json";
type Context = { params: Promise<{ path: string[] }> };
async function handler(req: NextRequest, ctx: Context) {
  const log = requestLog(req);
  const [a, b, c] = (await ctx.params).path;
  const method = req.method;
  const send = (data: unknown, status = 200) => {
    log.info({ status }, "Campus API response");
    return Response.json(data, {
      status,
      headers: { "cache-control": "no-store" },
    });
  };
  const fail = (status: number, message: string) => send({ message }, status);
  const body =
    method === "GET" ? {} : ((await req.json().catch(() => null)) ?? {});
  const secret = process.env.NEXTAUTH_SECRET! + "-campus-api";
  if (a === "auth" && b === "login" && method === "POST") {
    const { username, password } = body;
    if (!["student1", "staff1"].includes(username) || password !== "pass1234")
      return fail(401, "Invalid username or password.");
    const user = {
      id: username,
      username,
      role: username === "student1" ? "student" : "staff",
    };
    return send({
      user,
      accessToken: await encode({ secret, token: user, maxAge: 86400 }),
    });
  }
  const bearer = req.headers.get("authorization")?.split(" ")[1];
  const user = bearer
    ? await decode({ secret, token: bearer }).catch(() => null)
    : null;
  // Keep the local read, stock check and write synchronous in this single-process demo.
  const loans: Loan[] = existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8"))
    : [];
  const resources = inventory.map(
    ([name, description, quantity, location], i) => {
      const id = String(i + 1);
      const used = loans
        .filter(
          (l) =>
            l.resourceId === id && ["pending", "confirmed"].includes(l.status),
        )
        .reduce((n, l) => n + l.quantity, 0);
      return {
        id,
        name,
        description,
        quantity,
        location,
        available: quantity - used,
      };
    },
  );
  if (a === "resources" && method === "GET") {
    if (b) {
      const item = resources.find((r) => r.id === b);
      return item ? send(item) : fail(404, "Equipment not found.");
    }
    const params = req.nextUrl.searchParams;
    const q = params.get("q")?.toLowerCase() || "";
    const matches = resources.filter((r) =>
      (r.name + " " + r.location).toLowerCase().includes(q),
    );
    const page = Math.max(1, parseInt(params.get("page") || "") || 1),
      limit = Math.max(
        1,
        Math.min(100, parseInt(params.get("limit") || "") || 6),
      );
    return send({
      data: matches.slice((page - 1) * limit, page * limit),
      meta: {
        page,
        limit,
        total: matches.length,
        totalPages: Math.ceil(matches.length / limit),
      },
    });
  }
  if (a !== "bookings") return fail(404, "Unknown endpoint.");
  if (!user) return fail(401, "Please sign in again.");
  if (method === "PATCH" && c === "status") {
    if (user.role !== "staff") return fail(403, "Staff only.");
    const loan = loans.find((l) => l.id === b);
    if (!loan) return fail(404, "Loan not found.");
    const next: Record<string, string[]> = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["completed", "cancelled"],
    };
    if (!next[loan.status]?.includes(body.status))
      return fail(422, "Invalid status transition.");
    loan.status = body.status;
    writeFileSync(file, JSON.stringify(loans));
    return send(loan);
  }
  if (user.role !== "student") return fail(403, "Students only.");
  if (method === "GET" && b === "mine")
    return send({ data: loans.filter((l) => l.username === user.username) });
  if (method === "POST" && !b) {
    const item = resources.find((r) => r.id === String(body.resourceId));
    if (!item || !Number.isSafeInteger(body.quantity) || body.quantity < 1)
      return fail(422, "Select equipment and a positive whole quantity.");
    if (body.quantity > item.available)
      return fail(
        409,
        "Not enough units left. Available units: " + item.available + ".",
      );
    const loan = {
      id: crypto.randomUUID(),
      resourceId: item.id,
      quantity: body.quantity,
      username: String(user.username),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    loans.unshift(loan);
    writeFileSync(file, JSON.stringify(loans));
    return send(loan, 201);
  }
  return fail(404, "Unknown endpoint.");
}
export { handler as GET, handler as POST, handler as PATCH };
