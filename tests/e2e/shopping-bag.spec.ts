import { expect, test, type Page } from "@playwright/test";

async function openCollection(page: Page) {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Primary" })
    .getByRole("link", { name: "Collection", exact: true }).click();
  await expect(page).toHaveURL(/#collection$/);
  return page.getByRole("region", { name: "Make It Yours." });
}

test("combines matching bag items and restores the line after reload", async ({ page }) => {
  const collection = await openCollection(page);
  const viewBag = collection.getByRole("button", { name: "View bag (2)", exact: true });
  const bag = collection.getByRole("dialog", { name: "Shopping bag" });

  async function expectCrimsonXLInBag() {
    await expect(viewBag).toBeVisible();
    await viewBag.click();
    await expect(bag).toBeVisible();
    const lines = bag.getByRole("listitem");
    await expect(lines).toHaveCount(1);
    await expect(lines.getByText("Crimson Red, size XL", { exact: true })).toBeVisible();
    await expect(lines.getByRole("status")).toHaveText("Qty 2");
  }

  await expect(collection.getByRole("button", { name: "View bag (0)", exact: true })).toBeVisible();
  for (const name of ["Crimson Red", "XL"]) {
    const radio = page.getByRole("radio", { name, exact: true });
    // The label is the visible pointer target for the visually hidden radio.
    await collection.locator("label").filter({ has: radio }).click();
    await expect(radio).toBeChecked();
  }

  const add = collection.getByRole("button", { name: "Add to bag", exact: true });
  await add.click();
  await expect(collection.getByRole("button", { name: "View bag (1)", exact: true })).toBeVisible();
  await add.click();
  await expectCrimsonXLInBag();

  await page.reload();
  await expect(page).toHaveURL(/#collection$/);
  await expectCrimsonXLInBag();
});

test("keyboard focus wraps between the enabled controls in a populated bag", async ({ page }) => {
  const collection = await openCollection(page);
  await collection.getByRole("button", { name: "Add to bag", exact: true }).click();
  const viewBag = collection.getByRole("button", { name: "View bag (1)", exact: true });
  await viewBag.focus();
  await page.keyboard.press("Enter");

  const bag = collection.getByRole("dialog", { name: "Shopping bag" });
  const close = bag.getByRole("button", { name: "Close", exact: true });
  const increase = bag.getByRole("button", { name: "Increase quantity for Obsidian Black, size M" });
  await expect(close).toBeFocused();
  await expect(bag.getByRole("button", { name: "Decrease quantity for Obsidian Black, size M" })).toBeDisabled();
  await page.keyboard.press("Tab");
  await expect(increase).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  const remove = bag.getByRole("button", { name: "Remove Obsidian Black, size M" });
  await expect(remove).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(bag.getByText("Your bag is empty.")).toBeVisible();
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
});

test("empty bag keeps focus on Close until Escape returns it to View bag", async ({ page }) => {
  const collection = await openCollection(page);
  const viewBag = collection.getByRole("button", { name: "View bag (0)", exact: true });
  const bag = collection.getByRole("dialog", { name: "Shopping bag" });

  await viewBag.focus();
  await expect(viewBag).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(bag).toBeVisible();
  const close = bag.getByRole("button", { name: "Close", exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(bag).toBeHidden();
  await expect(viewBag).toBeFocused();
});
