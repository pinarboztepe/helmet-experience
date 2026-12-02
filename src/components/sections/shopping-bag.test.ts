import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addBagVariant,
  changeBagQuantity,
  countBagItems,
  readBag,
  removeBagLine,
  type BagLine,
} from "./shopping-bag";

const blackMedium = { finishId: "obsidian-black", size: "M", quantity: 1 } satisfies BagLine;
const whiteMedium = { finishId: "arctic-white", size: "M", quantity: 1 } satisfies BagLine;
const blackLarge = { finishId: "obsidian-black", size: "L", quantity: 1 } satisfies BagLine;

test("adding the same finish and size increments the existing line", () => {
  const bag = addBagVariant([], blackMedium);
  assert.deepEqual(bag, [blackMedium]);
  assert.deepEqual(addBagVariant(bag, blackMedium), [{ ...blackMedium, quantity: 2 }]);
  assert.deepEqual(bag, [blackMedium]);
});

test("changing either the finish or size creates a separate line", () => {
  const bag = addBagVariant(addBagVariant([blackMedium], whiteMedium), blackLarge);
  assert.deepEqual(bag, [blackMedium, whiteMedium, blackLarge]);
});

test("quantity changes affect only the selected line and stop at one", () => {
  const bag = [blackMedium, whiteMedium];
  const increased = changeBagQuantity(bag, blackMedium, 1);
  assert.deepEqual(increased, [{ ...blackMedium, quantity: 2 }, whiteMedium]);

  const decreased = changeBagQuantity(increased, increased[0], -1);
  assert.deepEqual(decreased, bag);
  assert.strictEqual(changeBagQuantity(decreased, decreased[0], -1), decreased);
});

test("quantity increases stop at the safe integer limit", () => {
  const fullLine = { ...blackMedium, quantity: Number.MAX_SAFE_INTEGER };
  const bag = [fullLine];
  assert.strictEqual(changeBagQuantity(bag, fullLine, 1), bag);
  assert.strictEqual(addBagVariant(bag, blackMedium), bag);
});

test("removing a line removes all its units and updates the total item count", () => {
  const line = { ...blackMedium, quantity: 3 };
  const bag = [line, whiteMedium];
  assert.equal(countBagItems(bag), BigInt(4));

  const remaining = removeBagLine(bag, line);
  assert.deepEqual(remaining, [whiteMedium]);
  assert.equal(countBagItems(remaining), BigInt(1));
  assert.equal(countBagItems(removeBagLine(remaining, whiteMedium)), BigInt(0));
});

test("the total stays exact above the safe integer limit", () => {
  const bag = [{ ...blackMedium, quantity: Number.MAX_SAFE_INTEGER }, whiteMedium];
  assert.equal(countBagItems(bag), BigInt(Number.MAX_SAFE_INTEGER) + BigInt(1));
});

test("saved variants restore in order and duplicate lines combine", () => {
  const saved = JSON.stringify([blackMedium, whiteMedium, { ...blackMedium, quantity: 2 }, blackLarge]);
  assert.deepEqual(readBag(saved), [{ ...blackMedium, quantity: 3 }, whiteMedium, blackLarge]);
});

test("empty storage, malformed JSON, and non-array data restore an empty bag", () => {
  for (const snapshot of ["", "[", "null", JSON.stringify(blackMedium)]) {
    assert.deepEqual(readBag(snapshot), [], snapshot);
  }
});

test("invalid saved entries are skipped while valid entries are restored", () => {
  const invalid = [
    null,
    false,
    { ...blackMedium, finishId: "unknown" },
    { ...blackMedium, size: "XXL" },
    ...[undefined, null, "2", 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]
      .map((quantity) => ({ ...blackMedium, quantity })),
  ];
  assert.deepEqual(readBag(JSON.stringify(invalid)), []);
  assert.deepEqual(readBag(JSON.stringify([blackMedium, ...invalid, whiteMedium])), [blackMedium, whiteMedium]);
});

test("a duplicate that would overflow leaves the prior saved quantity intact", () => {
  const fullLine = { ...blackMedium, quantity: Number.MAX_SAFE_INTEGER };
  assert.deepEqual(readBag(JSON.stringify([fullLine, blackMedium, whiteMedium])), [fullLine, whiteMedium]);
});
