import { test, expect } from "@playwright/test";
test("student1 creates a loan and sees a conflict rolled back", async ({
  page,
}) => {
  const snap = async (name: string) => {
    await page.screenshot({
      path: "evidence/" + name + ".png",
      fullPage: true,
    });
  };
  await page.goto("/");
  await snap("home");
  await page.goto("/resources");
  await snap("catalogue");
  await page.getByRole("link", { name: /Arduino starter kit/ }).click();
  await expect(
    page.getByRole("heading", { name: "Arduino starter kit" }),
  ).toBeVisible();
  await snap("detail");
  await page.getByText("Request loan →").click();
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/dashboard/);
  const button = page.getByRole("button", { name: "Request loan" });
  await expect(button).toBeEnabled();
  await expect(page.getByRole("combobox")).toHaveValue("2");
  const rows = page.locator("main li");
  const count = await rows.count();
  const post = () =>
    page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/bookings") && r.request().method() === "POST",
    );
  const created = post();
  await button.click();
  expect((await created).status()).toBe(201);
  await expect(rows).toHaveCount(count + 1);
  await page.reload();
  await expect(rows).toHaveCount(count + 1);
  await expect(rows.first()).toContainText("Arduino starter kit");
  await expect(rows.first()).toContainText("pending");
  await snap("dashboard");
  await page.getByLabel("Quantity").fill("999");
  const conflict = post();
  await button.click();
  const response = await conflict;
  expect(response.status()).toBe(409);
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    (await response.json()).message,
  );
  await expect(rows).toHaveCount(count + 1);
  await snap("conflict");
  await page.goto("/staff");
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/resources/unknown");
  await expect(page.getByText("Equipment not found")).toBeVisible();
  await snap("404");
});
