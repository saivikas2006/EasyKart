import { interpret, phoneFeature } from "./intention.js";

export const money = (price) => "₹" + price.toLocaleString("en-IN");

// Speech recognition sometimes writes "Hi Easy" as "I Easy" or "Hi Zee".
const greeting =
  /^(?:(?:hi+|hey|hello|ok(?:ay)?|high|hai|i|eye)[\s,.!?:-]+(?:ea[sz]y(?:\s*[ck]art)?|e[ .-]?z(?:ee)?|izzy|zee|z)|(?:hi|hey|i)ea[sz]y)(?=$|[\s,.!?:-])/i;

export function isWakePhrase(text) {
  return greeting.test(text.trim());
}

export function isBuyNow(text) {
  const command = text.replace(/^(?:yes |okay |ok |can you |could you |i want to |i'd like to )/, "");
  if (command === "by now") return true;
  if (!/^(buy|purchase) /.test(command)) return false;
  const target = command.replace(/^(buy|purchase) /, "").replace(/ (right )?now$/, "");
  return /^(now|right now|it|this|that|(?:this|that|the) (?:phone|item|product|one))$/.test(target);
}

export function clean(text) {
  return text
    .trim()
    .replace(greeting, "")
    .toLowerCase()
    .replaceAll("’", "'")
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/[,!?₹]/g, " ")
    .replace(/\bi phone(s?)\b/g, "iphone$1")
    .replace(/\bsmart\s+phones?\b/g, "smartphone")
    .replace(/\b(?:cell\s*phones?|handsets?)\b/g, "phone")
    .replace(/[.]+$/, "")
    .trim()
    .replace(/^easy(?:\s*[ck]art)?\b[\s.:!-]*/, "")
    .replace(/^[\s.:!-]+/, "")
    .replace(/\bplease\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ordinals = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];
const digits = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export function position(text) {
  const numbered = text.match(/\b(\d+)(?:st|nd|rd|th)\b/);
  if (numbered) return Number(numbered[1]) - 1;
  const ordinal = ordinals.findIndex((word) => text.split(" ").includes(word));
  if (ordinal >= 0) return ordinal;
  const match = text.match(
    /\b(?:number|option|item|product|address|open|select)\s+(\d+|one|two|three|four|five|six)\b/,
  );
  if (match) return (Number(match[1]) || digits.indexOf(match[1])) - 1;
  return null;
}

export function selection(text, list) {
  const index = position(text);
  if (index !== null) return list[index];
  if (/\blast\b/.test(text)) return list.at(-1);
  if (/\b(cheapest|lowest|least expensive)\b/.test(text)) return [...list].sort((a, b) => a.price - b.price)[0];
  if (/\b(best rated|top rated|highest rated)\b/.test(text))
    return [...list].sort((a, b) => b.rating - a.rating)[0];
  return list.length === 1 ? list[0] : undefined;
}

export function readBudget(text) {
  const tens = ["", "ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  text = text.replace(
    /\b(ten|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](one|two|three|four|five|six|seven|eight|nine))? thousand\b/g,
    (_, high, low) => (10 * tens.indexOf(high) + (low ? digits.indexOf(low) : 0)) * 1000,
  );
  const units = [
    ...digits,
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
  ];
  text = text.replace(/\b([a-z]+) (thousand|hundred|lakh)\b/g, (all, number, scale) =>
    units.includes(number)
      ? String(units.indexOf(number) * { hundred: 100, thousand: 1000, lakh: 100000 }[scale])
      : all,
  );

  text = text.replace(
    /\b(?:my budget is |i can spend |i have |not more than |at most |no more than |maximum |for )(?:rs\.?\s*)?(\d+)(?=\s*(?:k\b|thousand|lakh|rupees|$))/g,
    "up to $1",
  );
  if (/^\d+\s*(?:k|thousand|lakh|rupees)?$/.test(text)) text = "up to " + text;
  const budget = text.match(
    /\b(under|below|less than|within|up ?to|max|not over|budget(?: is| of)?|around|about)\s*(?:rs\.?\s*)?(\d+)(?:\s*(k|thousand|lakh))?\b/,
  );
  const max = budget ? Number(budget[2]) * (budget[3] === "lakh" ? 100000 : budget[3] ? 1000 : 1) : Infinity;
  return {
    text: text.replace(budget?.[0] || "", ""),
    max,
    exclusive: Boolean(budget && /under|below|less than/.test(budget[1])),
  };
}

export function findItems(text, products, previous) {
  const budget = readBudget(text);
  const { max, exclusive } = budget;
  const { items, words, title, feature, related } = interpret(budget.text, products, previous);
  const matches = items.filter(
    (p) => p.isActive !== false && p.stock !== 0 && (exclusive ? p.price < max : p.price <= max),
  );
  if (/\b(cheap|affordable|lowest price|low cost|inexpensive|budget friendly)\b/.test(text))
    matches.sort((a, b) => a.price - b.price);
  const detail = feature && matches.length ? phoneFeature(matches, feature) : "";
  return { matches, words, title, detail, max, exclusive, related, hasItems: items.length > 0 };
}

export function reviewKey(cart) {
  return JSON.stringify([
    cart.shippingAddress,
    cart.paymentMethod,
    cart.total,
    cart.coupon?.code,
    cart.cartItems.map(({ product, quantity }) => [product?._id, product?.price, quantity]),
  ]);
}

// Never accept "yes", an AI reply, or an old code as purchase approval.
export function confirmed(text, review, cart, page) {
  const match = text.match(/^confirm (?:my )?order ([a-z0-9 -]+)$/);
  if (
    !review ||
    !match ||
    page !== "/checkout" ||
    cart.paymentMethod !== "COD" ||
    Date.now() >= review.expires ||
    review.key !== reviewKey(cart)
  )
    return false;
  const code = match[1]
    .replace(/\b[a-z]+\b/g, (w) => (digits.includes(w) ? digits.indexOf(w) : w))
    .replace(/[ -]/g, "");
  return code === review.code;
}
