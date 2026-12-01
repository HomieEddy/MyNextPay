import { expect, type Page, test } from "@playwright/test";

// Runs after auth.spec.ts, which created the password and finished setup with one bill (Rent).
async function signIn(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Password").fill("Homelab2026!");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Safe to spend")).toBeVisible();
}

test("marking a bill paid keeps safe-to-spend the same", async ({ page }) => {
  await signIn(page);
  const amount = page.locator(".big .sr-only");
  const before = await amount.textContent();
  await page.getByRole("link", { name: /^Bills/ }).click();
  await page.getByRole("button", { name: "Mark Rent paid" }).click();
  await expect(
    page.getByRole("button", { name: "Mark Rent unpaid" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("1 of 1 paid")).toBeVisible();
  await expect(amount).toHaveText(before ?? "");
});

test("logging an unexpected expense lowers safe-to-spend", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Log an expense" }).click();
  await page.getByLabel("Amount").fill("480");
  await page.getByLabel("What was it?").fill("Brake repair");
  await page.getByRole("button", { name: "Log it" }).click();
  await expect(page.getByText("$480.00 unexpected")).toBeVisible();
});

test("cycles and calendar show the paydays ahead", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Cycles", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Next six paydays" }),
  ).toBeVisible();
  await expect(page.getByText("Current cycle")).toBeVisible();
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(page.getByText("Payday or income")).toBeVisible();
  await page.getByRole("link", { name: "Week" }).click();
  await expect(page.locator(".wk")).toHaveCount(7);
});

test("editing then deleting a logged expense", async ({ page }) => {
  await signIn(page);
  await page.goto("/?sheet=spend");
  await page.getByRole("link", { name: /Brake repair/ }).click();
  await expect(
    page.getByRole("heading", { name: "Edit expense" }),
  ).toBeVisible();
  await page.getByLabel("Amount").fill("300");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("$300.00 unexpected")).toBeVisible();
  await page.goto("/?sheet=spend");
  await page.getByRole("link", { name: /Brake repair/ }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("$300.00 unexpected")).toBeHidden();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("$300.00 unexpected")).toBeVisible();
  await page.goto("/?sheet=spend");
  await page.getByRole("link", { name: /Brake repair/ }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Entry deleted")).toBeVisible();
});

test("mark all paid ticks every bill", async ({ page }) => {
  await signIn(page);
  await page.goto("/?sheet=bills");
  await page.getByRole("button", { name: "Mark Rent unpaid" }).click();
  await page.getByRole("button", { name: "Mark all paid" }).click();
  await expect(page.getByText("All bills marked paid")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mark Rent unpaid" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Mark all paid" }),
  ).toBeHidden();
});

test("adding a bill every 2 Mondays", async ({ page }) => {
  await signIn(page);
  await page.goto("/recurring/new");
  await page.getByLabel("Name").fill("Daycare");
  await page.getByLabel("Amount").fill("400");
  await page.getByRole("radio", { name: "Weekly" }).click();
  await page.getByRole("radio", { name: "Mon", exact: true }).click();
  await page.getByLabel(/Every how many weeks/).fill("2");
  await expect(page.getByText(/Next dates: Mon,/)).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\/recurring$/);
  await expect(page.getByText("Every 2 weeks on Monday")).toBeVisible();
});

test("deleting a recurring bill asks first", async ({ page }) => {
  await signIn(page);
  await page.goto("/recurring");
  await page.getByRole("link", { name: /Daycare/ }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  const confirm = page.getByRole("dialog", { name: "Delete Daycare?" });
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toBeHidden();
  await page.getByRole("button", { name: "Delete" }).click();
  await confirm.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/recurring$/);
  await expect(page.getByText("Deleted Daycare")).toBeVisible();
});

test("backup, sample data, restore and erase", async ({ page }) => {
  await signIn(page);
  await page.goto("/settings");
  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download a backup/ }).click();
  const file = await (await downloading).path();

  await page.getByRole("button", { name: /Reload sample data/ }).click();
  const confirm = page.getByRole("dialog");
  await confirm.getByRole("button", { name: "Replace with sample" }).click();
  await expect(page.getByText("Sample data reloaded")).toBeVisible();
  await page.goto("/recurring");
  await expect(page.getByText("Internet").first()).toBeVisible();

  await page.goto("/settings");
  await page.locator('input[type="file"]').setInputFiles(file);
  await confirm.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText("Backup restored")).toBeVisible();
  await page.goto("/recurring");
  await expect(page.getByText("Internet")).toHaveCount(0);

  await page.goto("/settings");
  await page.getByRole("button", { name: /Erase everything/ }).click();
  await confirm.getByRole("button", { name: "Erase everything" }).click();
  await expect(page).toHaveURL(/\/setup/);
});
