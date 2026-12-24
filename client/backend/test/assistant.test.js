import test from "node:test";
import assert from "node:assert/strict";
import products from "../data/products.js";
import {
  clean,
  confirmed,
  findItems,
  isBuyNow,
  isWakePhrase,
  reviewKey,
  selection,
} from "../../src/components/Assistant/commands.js";
import { englishVoice, speechResult, spokenText } from "../../src/components/Assistant/speech.js";
import { giftRequest, rankGifts, describeGifts } from "../../src/components/Assistant/gifts.js";
import { searchResults } from "../../src/utils/products.js";
import { recommend } from "../routes/assistantRoutes.js";

test("Buy Now accepts a direct follow-up without treating questions or refusals as commands", () => {
  for (const phrase of ["Buy now.", "Easy, buy it now", "By now", "Buy this phone", "Please purchase this one", "Okay, buy now", "Buy the phone now"]) {
    assert.equal(isBuyNow(clean(phrase)), true, phrase);
  }
  for (const phrase of ["don’t buy now", "bye now", "which phone should I buy", "buy a phone", "add to cart"]) {
    assert.equal(isBuyNow(clean(phrase)), false, phrase);
  }
});

test("Easy finds the four phones, including Galaxy and iPhone, without matching laptops", () => {
  for (const phrase of [
    "Hey Easy, show me smart phones!",
    "Hey EasyKart show me mobiles",
    "Hi Easy, find smartphones",
  ]) {
    const { matches } = findItems(clean(phrase), products, []);
    assert.deepEqual(
      matches.map((p) => p.slug),
      ["iphone", "oppo", "samsung-galaxy-m06", "vivo"],
    );
    assert.equal(selection("open the cheapest", matches).slug, "samsung-galaxy-m06");
    const { matches: filtered } = findItems(clean("Under ₹25,000"), products, matches);
    assert.equal(filtered.length, 3);
    assert.equal(selection("open the second one", filtered).slug, "samsung-galaxy-m06");
    assert.equal(selection("add the fourth one", filtered), undefined);
    assert.equal(selection("add it to cart", filtered), undefined);
  }
});

test("Search page and spoken number share product order and ignore unknown slugs", () => {
  const items = searchResults(products, new URLSearchParams("items=vivo,missing,iphone"));
  assert.equal(selection("open number 2", items).slug, "iphone");
  assert.equal(findItems("show samsung phones under 20k", products, []).matches.length, 1);
  assert.equal(findItems("show me smart phones below twenty five thousand", products, []).matches.length, 3);
  assert.equal(selection("open the 2nd one", items).slug, "iphone");
});

test("COD requires an exact, current confirmation after review", () => {
  const cart = {
    paymentMethod: "COD",
    shippingAddress: { city: "Vadodara" },
    total: 118,
    cartItems: [{ product: { _id: "product", price: 100 }, quantity: 1 }],
  };
  const review = { key: reviewKey(cart), code: "1029", expires: Date.now() + 90000 };
  const ok = (s, change = {}, page = "/checkout") => confirmed(clean(s), review, { ...cart, ...change }, page);
  const command = "confirm order 1029";
  assert.equal(ok(command), true);
  assert.equal(ok("Hey Easy, confirm order one zero two nine."), true);
  assert.equal(ok("confirm order 1 0 2 9"), true);
  for (const text of ["confirm order", "yes", "place order", "do not confirm order 1029", "confirm order 1028"])
    assert.equal(ok(text), false);
  for (const change of [
    { paymentMethod: "RAZORPAY" },
    { total: 200 },
    { cartItems: [] },
    { shippingAddress: null },
    { coupon: { code: "SAVE10" } },
  ])
    assert.equal(ok(command, change), false);
  assert.equal(ok(command, {}, "/cart"), false);
  review.expires = 0;
  assert.equal(ok(command), false);
});

test("Generative advice uses structured output and has no checkout tools", async () => {
  const result = { answer: "Consider the Galaxy.", slugs: ["samsung-galaxy-m06"] };
  const ask = { question: "Suggest a phone", catalog: [], viewing: [] };
  const advice = await recommend(ask, "fake-test-key", async (url, options) => {
    assert.equal(url, "https://api.openai.com/v1/responses");
    const body = JSON.parse(options.body);
    assert.equal(body.text.format.strict, true);
    assert.equal(body.store, false);
    assert.equal(body.tools, undefined);
    assert.deepEqual(JSON.parse(body.input), ask);
    return {
      ok: true,
      json: async () => ({
        output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(result) }] }],
      }),
    };
  });
  assert.deepEqual(advice, result);
  await assert.rejects(
    recommend(ask, "fake-test-key", async () => ({ ok: false })),
    /unavailable/,
  );
});

test("Optional greetings are removed only at the start of a request", () => {
  for (const phrase of ["Hi Easy!", "Hello, Easy", "Hey Easy show phones", "Hi E Z"]) {
    assert.ok(isWakePhrase(phrase));
  }
  for (const phrase of [
    "Hi",
    "This is easy",
    "I said hi Easy",
    "Hey Easygoing",
    "place an order",
    "I need a phone",
    "I easily found a phone",
  ]) {
    assert.equal(isWakePhrase(phrase), false);
  }
  assert.equal(clean("Hi Easy, I need a birthday gift."), "i need a birthday gift");
});

test("English replies prefer Indian English, and can use another available English voice", () => {
  const other = { lang: "fr-FR" };
  const us = { lang: "en-US", localService: true };
  const india = { lang: "en_IN" };
  assert.equal(englishVoice([other, us, india]), india);
  assert.equal(englishVoice([other, us]), us);
  assert.equal(englishVoice([other]), undefined);
  assert.equal(englishVoice([]), undefined);
  assert.equal(spokenText("1 × iPhone, 2 × Yoga Mat"), "1 iPhone, 2 Yoga Mat");
  assert.equal(spokenText("From ₹16,999 to ₹1,00,000."), "From 16999 rupees to 100000 rupees.");
});

test("The same speech input accepts requests with and without a greeting", () => {
  const part = (transcript, isFinal = true) => Object.assign([{ transcript }], { isFinal });
  for (const phrase of [
    "I need a phone",
    "Show me phones",
    "Hi Easy, show me phones",
    "I Easy I am looking for a phone",
  ]) {
    const { text, final } = speechResult([part(phrase)]);
    assert.equal(text, phrase);
    assert.equal(final, true);
    assert.equal(findItems(clean(text), products, []).matches.length, 4);
  }
  for (const phrase of ["Hello", "Hi Easy", "Something unexpected", "Stop listening"]) {
    assert.deepEqual(speechResult([part(phrase)]), { text: phrase, final: true });
  }
});

test("Partial speech is previewed and split results make one request", () => {
  const part = (transcript, isFinal) => Object.assign([{ transcript }], { isFinal });
  const first = part("Hi Easy", true);
  assert.deepEqual(speechResult([first, part("show me", false)]), { text: "Hi Easy show me", final: false });
  assert.deepEqual(speechResult([first, part("show me phones", true)]), {
    text: "Hi Easy show me phones",
    final: true,
  });
  assert.equal(speechResult([[{ transcript: "  " }, { transcript: "  hello " }]]).text, "hello");
});

test("A birthday request shows real gifts, a personal idea and a delivery warning", () => {
  const request = giftRequest(clean("I am looking for something special for my mom tomorrow is her birthday"));
  const { candidates } = rankGifts(products, request);
  const reply = describeGifts(request, candidates);
  assert.equal(reply.title, "Birthday gifts for Mom");
  assert.match(reply.timing, /isn’t guaranteed/);
  assert.equal(candidates[0].product.slug, "wall-frame");
  assert.match(reply.text, /family photo/);
  assert.equal(giftRequest(clean("Hi Easy tomorrow is my moms birthday")).who, "Mom");
  assert.equal(giftRequest("open the first one", request), null);
  assert.equal(giftRequest("show me phones under 20k", request), null);
});

test("Easy keeps birthday and budget context, handles exclusions and resets for another recipient", () => {
  const initial = giftRequest("tomorrow is my mother's birthday");
  const budget = giftRequest("under one thousand rupees", initial);
  assert.equal(budget.max, 1000);
  assert.equal(giftRequest("one thousand", initial).max, 1000);
  const scented = giftRequest("no perfume", budget);
  const yoga = giftRequest("she loves yoga", scented);
  assert.equal(yoga.who, "Mom");
  assert.equal(yoga.tomorrow, true);
  assert.equal(yoga.max, 1000);
  assert.deepEqual(
    rankGifts(products, yoga).candidates.map((c) => c.product.slug),
    ["yoga-mat"],
  );
  assert.ok(
    rankGifts(products, scented).candidates.every(
      (c) => c.product.price < 1000 && c.product.slug !== "perfume",
    ),
  );
  const music = giftRequest("music", yoga);
  assert.ok(rankGifts(products, music).alternatives);
  const full = giftRequest("all budgets", music);
  assert.equal(rankGifts(products, full).candidates[0].product.slug, "bluetooth-speaker");
  const dad = giftRequest("find a gift for my dad", music);
  assert.equal(dad.who, "Dad");
  assert.equal(dad.max, Infinity);
  assert.equal(dad.tomorrow, false);
  assert.deepEqual(dad.excluded, []);
});

test("Gift cards exclude unavailable products and respect exact price boundaries", () => {
  const tea = products.find((p) => p.slug === "tea");
  const stock = [tea, { ...tea, stock: 0 }, { ...tea, isActive: false }];
  const request = giftRequest("birthday gift under 299");
  assert.equal(rankGifts(stock, request).candidates.length, 0);
  const upTo = giftRequest("up to 299", request);
  assert.equal(rankGifts(stock, upTo).candidates.length, 1);
  assert.equal(rankGifts(products, { ...upTo, scope: ["tea"] }).candidates[0].product.slug, "tea");
});

test("Easy understands conversational phone requests and speech recognition variants", () => {
  for (const name of [
    "Hi Easy",
    "Hi Zee",
    "Hi Z",
    "Hi E Z",
    "Hey Izzy",
    "Hello Eazy",
    "I Easy",
    "I Zee",
    "I E Z",
    "Hai Easy",
    "HiEasy",
  ]) {
    assert.ok(isWakePhrase(name));
    assert.equal(clean(name), "");
  }
  for (const phrase of [
    "Hi Zee, I am looking for a phone.",
    "Hi Easy! I’m looking for a new mobile.",
    "Could you suggest a good smartphone for me?",
    "I would like to buy a cell phone",
  ]) {
    const { matches, title } = findItems(clean(phrase), products, []);
    assert.equal(title, "Smartphones");
    assert.deepEqual(
      matches.map((p) => p.slug),
      ["iphone", "oppo", "samsung-galaxy-m06", "vivo"],
    );
  }
  assert.equal(isWakePhrase("Hi everyone, I need a phone"), false);
  assert.equal(isWakePhrase("I said hi Zee"), false);
});

test("Budget, brand, battery and camera follow-ups stay within the visible phone choices", () => {
  const ask = (phrase, scope = []) => findItems(clean(phrase), products, scope);
  const phones = ask("Looking for a phone").matches;
  const shortlist = ask("My budget is twenty five thousand rupees", phones).matches;
  assert.equal(shortlist.length, 3);
  const battery = ask("Which has the best battery?", shortlist);
  assert.equal(battery.matches[0].slug, "samsung-galaxy-m06");
  assert.match(battery.detail, /6000 mAh/);
  assert.equal(battery.matches.length, 3);
  assert.equal(ask("What about Samsung?", phones).matches.length, 1);
  assert.equal(ask("20k", phones).matches[0].slug, "samsung-galaxy-m06");
  assert.equal(ask("Show a phone under ₹5,000").matches.length, 0);
  assert.equal(ask("I need an Android phone").matches.length, 3);
  const camera = ask("A mobile with a good camera under 25,000");
  assert.match(camera.detail, /64 MP/);
  assert.ok(camera.matches.every((p) => p.price < 25000));
  assert.deepEqual(
    phones.map((p) => p.slug),
    ["iphone", "oppo", "samsung-galaxy-m06", "vivo"],
  );
});

test("Shopping goals lead to related in-stock products without collecting unrelated items", () => {
  const ask = (phrase) => findItems(clean(phrase), products, []).matches.map((p) => p.slug);
  assert.deepEqual(ask("I need something for listening to music"), ["bluetooth-speaker"]);
  assert.deepEqual(ask("I want a laptop for college under 60000"), ["acer-laptop"]);
  assert.deepEqual(ask("I need something for my kitchen"), ["air-fryer", "kitchen-mixer"]);
  assert.ok(ask("I want to work out at home").includes("dumbbell"));
  assert.deepEqual(ask("I am looking for a spaceship"), []);
  assert.equal(
    findItems(
      "phone",
      products.map((p) => ({ ...p, stock: 0 })),
      [],
    ).matches.length,
    0,
  );
});
