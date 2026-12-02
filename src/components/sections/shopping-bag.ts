import { matteBlack } from "../helmet/helmet-config";

export const finishes = [
  { name: "Obsidian Black", color: matteBlack, image: "obsidian-black" },
  { name: "Arctic White", color: "#e8e5df", image: "arctic-white" },
  { name: "Crimson Red", color: "#a51229", image: "crimson-red" },
  { name: "Titanium Grey", color: "#747984", image: "titanium-grey" },
] as const;

export const sizes = ["XS", "S", "M", "L", "XL"] as const;

export type BagLine = {
  finishId: (typeof finishes)[number]["image"];
  size: (typeof sizes)[number];
  quantity: number;
};

export function bagLineKey({ finishId, size }: BagLine) {
  return `${finishId}/${size}`;
}

export function readBag(snapshot: string): BagLine[] {
  try {
    const stored: unknown = JSON.parse(snapshot || "[]");
    if (!Array.isArray(stored)) return [];

    const lines = new Map<string, BagLine>();
    for (const entry of stored) {
      if (!entry || typeof entry !== "object") continue;
      const finish = finishes.find(({ image }) => image === entry.finishId);
      const size = sizes.find((option) => option === entry.size);
      if (!finish || !size || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1) continue;

      const line: BagLine = { finishId: finish.image, size, quantity: entry.quantity };
      const key = bagLineKey(line);
      const quantity = (lines.get(key)?.quantity ?? 0) + line.quantity;
      if (Number.isSafeInteger(quantity)) lines.set(key, { ...line, quantity });
    }
    return [...lines.values()];
  } catch {
    return [];
  }
}

export function changeBagQuantity(bag: BagLine[], line: BagLine, change: number) {
  const quantity = line.quantity + change;
  if (quantity < 1 || !Number.isSafeInteger(quantity)) return bag;
  return bag.map((item) => item === line ? { ...item, quantity } : item);
}

export function addBagVariant(bag: BagLine[], variant: Pick<BagLine, "finishId" | "size">) {
  const selected: BagLine = { ...variant, quantity: 1 };
  const existing = bag.find((line) => bagLineKey(line) === bagLineKey(selected));
  return existing ? changeBagQuantity(bag, existing, 1) : [...bag, selected];
}

export function removeBagLine(bag: BagLine[], line: BagLine) {
  return bag.filter((item) => item !== line);
}

export function countBagItems(bag: BagLine[]) {
  return bag.reduce((total, line) => total + BigInt(line.quantity), BigInt(0));
}
