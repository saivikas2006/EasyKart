import { searchProducts } from "../../utils/products.js";

// Use the same product names and synonyms as the store search.
const needs = [
  [/\b(party|outfit|wear|clothes|clothing)\b/, "Outfits", /dress|shirt/],
  [/\b(travelling|traveling|trip|vacation)\b/, "Travel", /sunglasses|camera|shoes|sunscreen/],
  [
    /\b(music|songs?|audio|podcasts?|headphones?|earbuds?|earphones?)\b/,
    "Audio",
    /speaker|headphone|earbud|earphone/,
  ],
  [
    /\b(photography|photographs?|photos?|pictures?|vlogging)\b/,
    "Photography",
    /camera|smartphone|iphone|galaxy/,
  ],
  [/\b(gym|work ?out|fitness|exercise|home training)\b/, "Fitness", /dumbbell|yoga|smart watch|running shoes/],
  [/\b(running|jogging|walking|sneakers?|footwear)\b/, "Shoes", /shoe|sneaker/],
  [/\b(yoga|meditation|stretching)\b/, "Yoga", /yoga|exercise mat/],
  [/\b(cooking|kitchen|baking|cook)\b/, "Kitchen", /fryer|mixer|cookware/],
  [
    /\b(study|college|coding|programming|classes|office work|work from home)\b/,
    "Study and work",
    /laptop|computer|tablet/,
  ],
  [/\b(skin ?care|skin|sun protection)\b/, "Skin care", /face wash|sunscreen|moisturi/],
  [/\b(breakfast|snacks?)\b/, "Breakfast", /oats|milk|tea|coffee|biscuit/],
  [/\b(movies|home cinema)\b/, "Home cinema", /tv|speaker|projector/],
  [/\b(decorate|decor|living room)\b/, "Home decor", /frame|sofa|decor/],
];

export function interpret(text, products, previous) {
  const words = text
    .replace(
      /\b(?:can you|could you|do you have|i would like|i'd like|i am|i'm|im|i want|i need|i wish|looking for|look for|looking|searching|planning|interested|want|need|like|would|you|have|any|are|there|here|pair|good|nice|great|new|cheap|affordable|budget|quality|decent|latest|options?|please|show|find|open|search|list|browse|recommend|suggest|add|put|buy|get|view|remove|for|me|my|from|the|in|a|an|to|some|only|all|available|just|of|these|them|ones|one|cart|basket|rupees|rs|cheapest|best|rated|price|what|about|is)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  const feature = /\b(battery|battery life|charging)\b/.test(text)
    ? "battery"
    : /\b(camera|photography|photos?|pictures?|selfies?)\b/.test(text)
      ? "camera"
      : "";
  const direct = words ? searchProducts(products, words) : previous;
  const phones = searchProducts(products, "phone");
  const phoneRequest = /\b(?:phones?|smartphones?|mobiles?|handsets?|android|iphones?)\b/.test(words);
  const refining =
    previous.length &&
    previous.every((p) => phones.some((phone) => phone.slug === p.slug)) &&
    (feature || /^(?:only |about )?(?:android|samsung|apple|oppo|vivo|iphone)$/.test(words));
  const brand = products.find(
    (p) => p.brand && (" " + words + " ").includes(" " + p.brand.toLowerCase() + " "),
  )?.brand;

  if (phoneRequest || (refining && !/\b(laptop|dslr|sony|digital|mirrorless)\b/.test(words))) {
    let items = refining ? previous : phones;
    if (brand) items = items.filter((p) => p.brand === brand);
    if (/\bandroid\b/.test(words))
      items = items.filter((p) => !/\b(apple|iphone)\b/i.test(p.brand + " " + p.name));
    if (/\biphones?\b/.test(words)) items = items.filter((p) => /iphone/i.test(p.name));
    if (direct.length && words && !feature)
      items = items.filter((p) => direct.some((match) => match.slug === p.slug));
    return { items, words, title: "Smartphones", feature, related: !direct.length };
  }
  if (direct.length || !words) return { items: direct, words };
  // Try an explicit product type before interpreting the reason for buying it.
  const type = words.match(
    /\b(laptops?|shoes?|watches|watch|smart ?watch(?:es)?|dresses|dress|shirts?|cameras?|speakers?|perfume|headphones?|sunglasses|sofas?|televisions?|tv|fridge|refrigerators?)\b/,
  );
  if (type) {
    const items = searchProducts(products, type[0]).filter((p) => !brand || p.brand === brand);
    if (items.length) return { items, words, title: type[0], related: true };
  }
  for (const [pattern, title, names] of needs) {
    if (!pattern.test(text)) continue;
    const items = products.filter((p) => names.test(p.name.toLowerCase()) && (!brand || p.brand === brand));
    if (items.length) return { items, words, title, related: true };
  }
  return { items: [], words };
}

export function phoneFeature(items, feature) {
  const pattern = feature === "battery" ? /(\d+)\s*mAh/i : /(\d+)\s*MP/i;
  const value = (p) => Number(p.highlights?.join(" ").match(pattern)?.[1] || 0);
  items.sort((a, b) => value(b) - value(a) || a.price - b.price);
  const first = items[0];
  if (!value(first)) return "I can’t verify that feature from these listings.";
  return feature === "battery"
    ? first.name + " has the largest listed battery here at " + value(first) + " mAh."
    : first.name + " has a " + value(first) + " MP camera. Resolution is only one part of photo quality.";
}
