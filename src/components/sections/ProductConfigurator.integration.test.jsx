import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { JSDOM } from "jsdom";

let dom;
let testingLibrary;
let ProductConfigurator;

before(async () => {
  dom = new JSDOM("", { url: "https://vanta.test" });
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };

  // Expose the opened dialog to role queries in jsdom.
  window.HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };

  testingLibrary = await import("@testing-library/react");
  ({ ProductConfigurator } = await import("./ProductConfigurator"));
});

beforeEach(() => window.localStorage.clear());

afterEach(() => testingLibrary.cleanup());

after(() => dom?.window.close());

test("adds the selected finish and size and displays them in the shopping bag", () => {
  const { fireEvent, render, screen, within } = testingLibrary;
  render(<ProductConfigurator modelUrl={null} />);

  fireEvent.click(screen.getByRole("radio", { name: "Crimson Red" }));
  fireEvent.click(screen.getByRole("radio", { name: "XL" }));
  fireEvent.click(screen.getByRole("button", { name: "Add to bag" }));

  fireEvent.click(screen.getByRole("button", { name: "View bag (1)" }));
  const bag = screen.getByRole("dialog", { name: "Shopping bag" });
  assert.ok(within(bag).getByText("Crimson Red, size XL"));
});

test("restores the saved variant and its quantity from local storage", () => {
  window.localStorage.setItem("vanta-shopping-bag", JSON.stringify([
    { finishId: "titanium-grey", size: "S", quantity: 2 },
  ]));

  const { fireEvent, render, screen, within } = testingLibrary;
  render(<ProductConfigurator modelUrl={null} />);

  fireEvent.click(screen.getByRole("button", { name: "View bag (2)" }));
  const bag = screen.getByRole("dialog", { name: "Shopping bag" });
  assert.ok(within(bag).getByText("Titanium Grey, size S"));
  assert.ok(within(bag).getByText("Qty 2"));
});
