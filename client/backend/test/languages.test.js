import test from "node:test";
import assert from "node:assert/strict";
import { understand, regionalReply } from "../../src/components/Assistant/languages.js";
import { clean, findItems } from "../../src/components/Assistant/commands.js";
import { transcribe } from "../utils/recognition.js";
import products from "../data/products.js";

const phrases = {
  en: ["Show me phones", "I want a mobile phone"],
  hi: ["मुझे फ़ोन दिखाओ", "mujhe phone chahiye"],
  te: ["నాకు ఫోన్ కావాలి", "Naku phone kavali", "naaku phone kaavaali", "Naku Phone Kawali."],
  ta: ["எனக்கு மொபைல் போன் வேண்டும்", "enakku phone venum"],
  ml: ["എനിക്ക് ഫോൺ വേണം", "enikku phone venam"],
  kn: ["ನನಗೆ ಫೋನ್ ಬೇಕು", "nanage phone beku"],
};
test("Six languages, mixed spellings and no language selection", () => {
  for (const [lang, examples] of Object.entries(phrases)) {
    for (const input of examples) {
      const result = understand(input);
      assert.equal(result.lang, lang, input);
      const { matches, title } = findItems(clean(result.query), products, []);
      assert.equal(matches.length, 4, input);
      const answer = regionalReply(
        { text: "Found 4 phones.", count: 4, title, startPrice: 16999 },
        lang,
        result.query,
      );
      assert.equal(answer.lang || "en", lang);
      if (lang !== "en") assert.match(answer.text, /16,999/);
    }
  }
  assert.equal(understand("Show me laptops").lang, "en");
});

test("Recover Telugu shopping words when short audio is decoded in a different script", () => {
  for (const [text, guess] of [
    ["Naku Thon Kavali", "kn"],
    ["நாக்குப் போன் காவாளி.", "ta"],
    ["நாகுத்துவன் காவலி.", "ta"],
    ["Naku laptop kavali", "en"],
  ]) {
    const result = understand(text, guess);
    assert.equal(result.lang, "te");
    assert.equal(result.query, text.includes("laptop") ? "laptop" : "phone");
  }
  assert.equal(understand("எனக்கு மடிக்கணினி வேண்டும்", "ta").query, "laptop");
  assert.equal(understand("எனக்கு போன் வேண்டும்", "ta").lang, "ta");
});

test("Budgets, brands and other items use the current store inventory", () => {
  for (const [input, items] of [
    ["నాకు 20000 లోపు ఫోన్ కావాలి", 1],
    ["నాకు ౨౫౦౦౦ లోపు ఫోన్ కావాలి", 3],
    ["मुझे सैमसंग फोन चाहिए", 1],
    ["నాకు ల్యాప్‌టాప్ కావాలి", 2],
    ["எனக்கு ஷூ வேண்டும்", 3],
    ["എനിക്ക് പാൽ വേണം", 1],
    ["ನನಗೆ ಕ್ಯಾಮೆರಾ ಬೇಕು", 1],
  ]) {
    const { query } = understand(input);
    assert.equal(findItems(clean(query), products, []).matches.length, items, input + " -> " + query);
  }
  assert.equal(understand("Confirm order 9274", "te").query, "Confirm order 9274");
  assert.equal(understand("నాకు ఫోన్ కావాలి", "en").lang, "te");
});

test("Every new clip can switch languages and retains the original reply language", async () => {
  const codes = ["en", "hi", "te", "ta", "ml", "kn"];
  const lang_to_id = Object.fromEntries(codes.map((code, i) => ["<|" + code + "|>", i]));
  for (const [i, code] of codes.entries()) {
    const fake = async (_, options) => {
      const logits = { data: new Float32Array(12) };
      logits.data[10] = 100;
      logits.data[i] = 25;
      const choose = options.logits_processor[0];
      for (const [step, expected] of [
        [1, i],
        [2, ["te", "ml", "kn"].includes(code) ? 6 : 8],
        [3, 9],
      ]) {
        const scores = choose([Array(step)], logits).data;
        assert.equal(scores.indexOf(0), expected);
        assert.equal(scores[10], -Infinity);
      }
      return { text: phrases[code][0] };
    };
    fake.model = {
      generation_config: {
        lang_to_id,
        task_to_id: { transcribe: 8, translate: 6 },
        no_timestamps_token_id: 9,
        decoder_start_token_id: 7,
      },
    };
    assert.deepEqual(await transcribe(fake, new Float32Array()), { lang: code, text: phrases[code][0] });
  }
});
