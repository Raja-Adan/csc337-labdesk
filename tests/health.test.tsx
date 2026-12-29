/** @jest-environment node */
import { GET } from "@/app/api/health/route";
import { api } from "@/lib/api";
jest.mock("@/lib/api", () => ({ api: jest.fn() }));
jest.mock("@/lib/log", () => ({
  requestLog: () => ({ info: jest.fn(), bindings: () => ({ correlationId: "test" }) }),
}));
test("health returns 503 when the API is unreachable", async () => {
  jest.mocked(api).mockRejectedValueOnce(new Error("offline"));
  const result = await GET(new Request("http://localhost/api/health"));
  expect(result.status).toBe(503);
  expect(await result.json()).toMatchObject({ dependencies: { api: "down" } });
});