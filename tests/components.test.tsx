import { render, screen, fireEvent } from "@testing-library/react";
import { Card } from "@/components/Card";
import { LoanForm } from "@/components/LoanForm";
test("empty equipment selection prevents submission", () => {
  const submit = jest.fn();
  render(<LoanForm items={[]} busy={false} submit={submit} />);
  fireEvent.click(screen.getByRole("button", { name: "Request loan" }));
  expect(screen.getByRole("alert").textContent).toBe("Choose equipment first.");
  expect(submit).not.toHaveBeenCalled();
});
test("equipment card shows current stock and links to details", () => {
  render(
    <Card
      item={{
        id: "4",
        name: "Meter",
        available: 2,
        quantity: 5,
        description: "Voltage",
        location: "Lab",
      }}
    />,
  );
  expect(screen.getByText("2 of 5 available")).toBeTruthy();
  expect(screen.getByRole("link").getAttribute("href")).toBe("/resources/4");
});
