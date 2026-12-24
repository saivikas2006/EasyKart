import { money, readBudget } from "./commands.js";

// Match product types in the live catalog. Preferences matter more than who the gift is for.
const ideas = [
  [/frame|photo album/, "memories", "Pair it with a family photo and a note about why that day mattered."],
  [
    /classic watch|analog watch/,
    "style",
    "An everyday keepsake. Add a note about a favourite moment together.",
  ],
  [/perfume|fragrance/, "fragrance", "A personal treat if you know which scents they enjoy."],
  [/speaker|headphone|earbud/, "music", "Make a playlist of songs you both love to go with it."],
  [/\btea\b/, "tea", "Plan a quiet tea break together and bring a favourite snack."],
  [/yoga|exercise mat/, "fitness", "A practical pick for someone who likes stretching or yoga."],
  [/air fryer|mixer|cookware/, "cooking", "Pick a recipe to try together and bring the ingredients."],
  [/coffee/, "coffee", "Make a special breakfast together with a favourite cup of coffee."],
  [/smart ?watch/, "fitness", "A wearable option for someone who likes tracking daily activity."],
  [
    /sunglasses|handbag|scarf|jewell?ery/,
    "style",
    "Choose a style that matches an accessory they already love.",
  ],
  [/camera/, "photos", "A way to capture family trips and celebrations."],
  [/makeup|lipstick/, "beauty", "Consider this if you already know their favourite shades."],
  [/dress|shirt/, "clothing", "A nice pick for a special outing if you know their size."],
  [
    /running shoes|sports shoes|badminton|dumbbell/,
    "sports",
    "Plan an active day together around a favourite sport.",
  ],
  [
    /smart ?phone|iphone|galaxy|laptop/,
    "technology",
    "A bigger gift if they've been hoping for a device upgrade.",
  ],
];

const interests = {
  music: /music|song|\bsing(ing)?\b|speaker|headphone/,
  cooking: /cook|bak(e|ing)|kitchen|recipe|air fryer|mixer/,
  memories: /personal|meaningful|sentimental|memor(y|ies)|frame|decor/,
  fitness: /fitness|yoga|meditat|workout|wellness|smart ?watch/,
  style: /\bwatch(es)?\b|fashion|accessor|style|sunglass/,
  fragrance: /perfume|fragrance|scent/,
  beauty: /beauty|makeup|lipstick/,
  coffee: /coffee/,
  tea: /\btea\b/,
  photos: /photograph|camera/,
  sports: /sports?|walking|running|badminton/,
  clothing: /dress|clothing|shirt/,
  technology: /laptop|phones?|tech|gadget/,
};

function recipient(text) {
  if (/\b(moms?|mums?|mommy|mummy|mothers?|amma|maa)\b/.test(text)) return "Mom";
  if (/\b(dads?|fathers?|papa|nanna)\b/.test(text)) return "Dad";
  const other = text.match(/\b(sister|brother|wife|husband|friend|partner|grandmother|grandfather)\b/);
  return other ? "your " + other[1] : "";
}

export function giftRequest(text, previous) {
  const who = recipient(text);
  const occasion = /\bbirth\s*day\b|\bbday\b/.test(text)
    ? "Birthday"
    : /anniversary/.test(text)
      ? "Anniversary"
      : /mother[’']?s day/.test(text)
        ? "Mother’s Day"
        : "";
  const fresh = Boolean(
    occasion ||
    /\b(gifts?|gifting|presents?|surprise)\b/.test(text) ||
    (who && /\b(special|something|suggest|looking for|pick|recommend)\b/.test(text)),
  );
  const budget = readBudget(text);
  const amount = budget.text.trim().match(/^(?:i can spend |my budget is )?(\d+)(k)?(?: rupees)?$/);
  const more = /\b(more ideas|other ideas|something else|other options|show more)\b/.test(text);
  const followUp =
    /^(all interests|all ideas|any interest|any date|later is fine|what about|how about|under|below|within|up ?to|less than|budget|my budget|only|just|nothing|without|no |avoid|something|i don't want |she |he |they |more |any |too expensive|cheaper|tomorrow|by tomorrow|no budget|all budgets|i can spend)/.test(
      text,
    );
  const bareInterest = Object.values(interests).some(
    (pattern) => text.replace(pattern, "").trim() === "" && pattern.test(text),
  );
  const refine =
    more ||
    followUp ||
    amount ||
    bareInterest ||
    (Number.isFinite(budget.max) && /^(?:show me )?(?:something|options|ones)?$/.test(budget.text.trim()));
  if (!fresh && !(previous && refine)) return null;
  if (/^(open|add|put|remove|select|confirm|place|checkout)\b/.test(text)) return null;
  const prior =
    (who && previous?.who && previous.who !== who) ||
    (occasion && previous?.occasion && previous.occasion !== occasion)
      ? {}
      : previous || {};
  const excluded = new Set(prior.excluded || []);
  const likes = [];
  for (const [topic, pattern] of Object.entries(interests)) {
    const at = text.search(pattern);
    if (at < 0) continue;
    if (
      /\b(no|not|avoid|without|hate[s]?|dislikes?|doesn['’]?t (?:like|want)|don't want)\s+(?:any\s+)?$/.test(
        text.slice(0, at),
      )
    ) {
      excluded.add(topic);
    } else {
      excluded.delete(topic);
      likes.push(topic);
    }
  }

  let max = budget.max;
  if (amount) max = Number(amount[1]) * (amount[2] ? 1000 : 1);
  const cheaper = /too expensive|cheaper/.test(text);
  if (cheaper && prior.firstPrice) max = prior.firstPrice;
  const reset = /no budget|all budgets|any price/.test(text);
  const all = /all interests|any interest|anything else|all ideas/.test(text);
  return {
    scope: prior.scope,
    who: who || prior.who || "",
    occasion: occasion || prior.occasion || "",
    tomorrow: /any date|later is fine/.test(text) ? false : /tomorrow/.test(text) || Boolean(prior.tomorrow),
    max: reset ? Infinity : Number.isFinite(max) ? max : (prior.max ?? Infinity),
    exclusive: !reset && (Number.isFinite(max) ? budget.exclusive || cheaper : prior.exclusive || false),
    likes: all ? [] : (likes.length ? likes : prior.likes || []).filter((topic) => !excluded.has(topic)),
    excluded: [...excluded],
    offset: more ? (prior.offset || 0) + 3 : 0,
  };
}

export function rankGifts(products, request) {
  const ideasFor = [];
  for (const p of products) {
    if (request.scope && !request.scope.includes(p.slug)) continue;
    if (p.isActive === false || !(p.stock > 0) || !Number.isFinite(p.price)) continue;
    if (p.price > request.max || (request.exclusive && p.price === request.max)) continue;
    const label = (p.name + " " + p.slug).toLowerCase().replaceAll("-", " ");
    const index = ideas.findIndex(([type]) => type.test(label));
    if (index === -1 && !request.scope && !["accessories", "beauty", "fashion"].includes(p.category)) continue;
    const [, topic, reason] = ideas[index] || [null, p.category, "Consider how it fits their everyday style."];
    if (request.excluded.includes(topic)) continue;
    const fast = /^(today|tomorrow|1 day|same day|next day)$/i.test(p.delivery?.eta?.trim() || "");
    const preferred = request.likes.includes(topic);
    const score =
      (preferred ? 100 : 0) +
      (request.tomorrow && fast ? 30 : 0) +
      (index === -1 ? 0 : ideas.length - index) +
      (Number(p.rating) || 0) / 10;
    ideasFor.push({ product: p, topic, reason, preferred, score, fast });
  }
  const sorted = ideasFor.sort((a, b) => b.score - a.score);
  const relevant = request.likes.length ? sorted.filter((item) => item.preferred) : sorted;
  const pool = relevant.length ? relevant : sorted;
  const start = request.offset < pool.length ? request.offset : 0;
  return {
    candidates: pool.slice(start).concat(pool.slice(0, start)),
    alternatives: Boolean(request.likes.length && !relevant.length),
  };
}

export function describeGifts(request, picks, alternatives) {
  const { who, occasion, tomorrow, max, exclusive } = request;
  const title = (occasion ? occasion + " gifts" : "Gift ideas") + (who ? " for " + who : "");
  const limit = Number.isFinite(max) ? (exclusive ? "Under " : "Up to ") + money(max) : "";
  const timing = tomorrow ? "Delivery by tomorrow isn’t guaranteed. Checkout estimates five days." : "";
  const first = picks[0]?.product;
  const intro = alternatives
    ? "I couldn’t match that interest within your filters. Here are a few alternatives."
    : "For " +
      (who || "a gift") +
      (who && occasion ? "’s " + occasion.toLowerCase() : "") +
      ", I’d pick the " +
      first?.name +
      " at " +
      money(first?.price ?? 0) +
      ". " +
      (picks[0]?.reason || "");
  const question = !limit
    ? "What’s your budget?"
    : !request.likes.length
      ? "What do they enjoy?"
      : "Would you like to open one?";
  return {
    title,
    limit,
    timing,
    text: first
      ? [intro, timing, question].filter(Boolean).join(" ")
      : "I couldn't find an in-stock gift within those filters. Try a higher budget or say “All budgets”.",
  };
}
