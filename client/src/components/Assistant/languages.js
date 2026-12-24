// Short phrases often come back in English letters, even when spoken in Telugu.
const clues = {
  te: /[\u0c00-\u0c7f]|காவா(?:ளி|லி)|நா(?:க்)?கு.*காவலி|ಕಾವಾಲಿ|कावाली|\b(naa?ku|kaa?[vw]aa?l[iy]|kaava?lee|ch[ou]+pi\w*|lopu|amma ki)\b/u,
  hi: /[\u0900-\u097f]|\b(mujhe|mujko|mujhko|chahiye|chaahiye|chaiye|dikha\w*|hazaar|namaste|mere liye)\b/u,
  ta: /[\u0b80-\u0bff]|\b(enakku|enaku|venum|vendum|kaattu\w*|kaatu\w*|vanakkam)\b/u,
  ml: /[\u0d00-\u0d7f]|\b(enikku|eniku|venam|kaanikk\w*|kanikku|kanikkamo|kaanikku|namaskaram)\b/u,
  kn: /[\u0c80-\u0cff]|\b(nanage|nange|beku|beeku|torisi|thorisi|thoris\w*|namaskara)\b/u,
};

const items = [
  ["iphone", /ఐ\s*ఫోన్|आई\s*फोन|ஐ\s*போன்|ഐ\s*ഫോൺ|ಐ\s*ಫೋನ್|\bi\s*phone/],
  [
    "phone",
    /ఫోన|పోను|ఫొన్|ఫౌన్|మొబై|మోబై|फ़?ो(?:न|ण|ं)|मोबाइल|मोबाईल|मबाईल|मोबाई|मोबिल|போன|தொலைபேசி|கைபேசி|மொபை|மோபி|ഫോ(?:ൺ|ന)|മൊബൈ|ഫൊൺ|ಫೋ(?:ನ|ಣ)|ಮೊಬೈ|\b(?:smart\s*)?(?:phones?|mobiles?|fone|phonu|fonu|fonelu|phonelu|mobail|mobilelu|handset)\b/u,
  ],
  [
    "laptop",
    /ల్యాప్|లాప్.?టా|కంప్యూట|लैपट|लैप ट|कंप्यूटर|மடிக்கணினி|லேப்|லாப்டா|ലാപ്|ലാപ്പ്|ಲ್ಯಾಪ್|ಲಾಪ್|ಕಂಪ್ಯೂಟ|\b(lap\s*tops?|laptoplu|computer)\b/,
  ],
  [
    "shoes",
    /షూ|బూట|చెప్పు|जू[तठ]|शूज|शूज़|காலணி|ஷூ|ചെരു[പവ]|ഷൂ|ಶೂ|ಬೂಟ|ಪಾದರಕ್ಷ|\b(shoes?|shoeslu|joot[ae]|jut[ea]|bootlu|sneakers?)\b/,
  ],
  ["t-shirt", /టీ.?షర్ట|टी.?शर्ट|டி.?ஷர்ட்|ടി.?ഷർട്ട്|ಟಿ.?ಶರ್ಟ್|\bt.?shirt/],
  ["shirt", /చొక్కా|షర్ట|शर्ट|कमीज|சட்டை|ஷர்ட்|ഷർട്ട്|ಶರ್ಟ್|ಅಂಗಿ|\bshirts?/],
  ["dress", /డ్రెస్|గౌను|पोशाक|ड्रेस|ஆடை|டிரஸ்|വസ്ത്ര|ഡ്രസ്|ಉಡುಪು|ಡ್ರೆಸ್|\bdress/],
  ["smart watch", /స్మార్ట్.?వా|स्मार्ट.?वॉ|ஸ்மார்ட்.?வா|സ്മാർട്ട്.?വാ|ಸ್ಮಾರ್ಟ್.?ವಾ|\bsmart ?watch/],
  ["watch", /వాచ్|గడియా|घड़ी|घडी|वॉच|கடிகார|வாட்ச்|വാച്ച്|ಗಡಿಯಾರ|ವಾಚ್|\b(watch|ghadi)/],
  ["camera", /కెమెర|కామెర|कैमरा|கேமர|ക്യാമറ|ಕ್ಯಾಮೆರ|\bcamera/],
  ["tv", /టీవీ|టివి|टीवी|டிவி|தொலைக்காட்சி|ടിവി|ಟಿವಿ|\b(tv|television)\b/],
  ["speaker", /స్పీక|स्पीकर|ஸ்பீக்க|സ്പീക്ക|ಸ್ಪೀಕ|\bspeaker/],
  ["sunglasses", /కళ్లద్ద|चश्म|கண்ணாடி|കണ്ണട|ಕನ್ನಡಕ|\bsunglass/],
  ["sofa", /సోఫ|सोफा|சோபா|സോഫ|ಸೋಫ|\bsofa/],
  ["bed", /మంచం|बिस्तर|पलंग|கட்டில்|കട്ടിൽ|ಹಾಸಿಗೆ|\bbed\b/],
  ["refrigerator", /ఫ్రిజ్|फ्रिज|குளிர்சாதன|ஃப்ரிட்ஜ்|ഫ്രിഡ്ജ്|ಫ್ರಿಜ್|\b(fridge|refrigerator)/],
  ["mixer", /మిక్స|मिक्स|மிக்ஸ|മിക്സ|ಮಿಕ್ಸ|\bmix(er|ie)/],
  ["air fryer", /ఎయిర్.?ఫ్రై|एयर.?फ्रायर|ஏர்.?பிரையர்|എയർ.?ഫ്രയർ|ಏರ್.?ಫ್ರೈ|\bair fryer/],
  ["rice", /బియ్యం|బాస్మతి|चावल|बासमती|அரிசி|അരി|ಅಕ್ಕಿ|\b(rice|biyyam|chawal|arisi|akki)\b/],
  ["milk", /పాలు|दूध|பால்|പാൽ|ಹಾಲು|\b(milk|paalu|doodh|halu)\b/],
  ["tea", /(?:^| )టీ(?: |$)|చాయ్|चाय|தேநீர்|டீ|ചായ|ಚಹಾ|\b(tea|chai)\b/],
  ["coffee", /కాఫీ|कॉफी|காபி|കാപ്പി|ಕಾಫಿ|\bcoffee/],
  ["oil", /నూనె|तेल|எண்ணெய்|എണ്ണ|ಎಣ್ಣೆ|\boil\b/],
  ["atta", /గోధుమ|आटा|கோதுமை|ഗോതമ്പ്|ಗೋಧಿ|\batta\b/],
  ["biscuits", /బిస్కె|बिस्कु|பிஸ்கட்|ബിസ്ക|ಬಿಸ್ಕ|\bbiscuit/],
  ["oats", /ఓట్స్|ओट्स|ஓட்ஸ்|ഓട്സ്|ಓಟ್ಸ್|\boats/],
  ["perfume", /పర్ఫ్యూ|परफ्यू|इत्र|வாசனை|பெர்ஃப்யூ|പെർഫ്യൂ|ಸುಗಂಧ|\bperfume/],
  ["lipstick", /లిప్.?స్టి|लिपस्टिक|லிப்ஸ்டிக்|ലിപ്സ്റ്റിക്|ಲಿಪ್ಸ್ಟಿಕ್|\blipstick/],
  ["makeup", /మేకప్|मेकअप|மேக்கப்|മേക്കപ്പ്|ಮೇಕಪ್|\bmakeup/],
  ["cricket", /క్రికెట్|क्रिकेट|கிரிக்கெட்|ക്രിക്കറ്റ്|ಕ್ರಿಕೆಟ್|\bcricket/],
  ["football", /ఫుట్.?బాల్|फुटबॉल|கால்பந்து|ഫുട്ബോൾ|ಫುಟ್ಬಾಲ್|\bfootball/],
  ["yoga", /యోగా|योग|யோகா|യോഗ|ಯೋಗ|\byoga/],
  ["dumbbell", /డంబెల్|डंबल|டம்பல்|ഡംബെൽ|ಡಂಬೆಲ್|\bdumbbell/],
  ["badminton", /బ్యాడ్మింట|बैडमिंटन|பேட்மிண்டன்|ബാഡ്മിന്റൺ|ಬ್ಯಾಡ್ಮಿಂಟ|\bbadminton/],
  ["sunscreen", /సన్.?స్క్రీన్|सनस्क्रीन|சன்.?ஸ்கிரீன்|സൺസ്ക്രീൻ|ಸನ್.?ಸ್ಕ್ರೀನ್|\bsunscreen/],
  ["face wash", /ఫేస్.?వాష్|फेस.?वॉश|ஃபேஸ்.?வாஷ்|ഫേസ്.?വാഷ്|ಫೇಸ್.?ವಾಶ್|\bface wash/],
  ["vacuum", /వాక్యూమ్|वैक्यूम|வாக்யூம்|വാക്വം|ವ್ಯಾಕ್ಯೂಮ್|\bvacuum/],
  ["wall frame", /ఫ్రేమ్|फ्रेम|ஃபிரேம்|ഫ്രെയിം|ಫ್ರೇಮ್|\bframe/],
];

const labels = {
  te: ["నమస్కారం! మీకు ఏం కావాలి?", "మీ కోసం ఈ వస్తువులు దొరికాయి.", "మీ బడ్జెట్ ఎంత?", "ఏ వస్తువు కావాలో మరోసారి చెప్పండి.", "రూపాయలు"],
  hi: [
    "नमस्ते! आपको क्या चाहिए?",
    "आपके लिए ये विकल्प मिले हैं।",
    "आपका बजट कितना है?",
    "कृपया फिर से बताएं कि आपको क्या चाहिए।",
    "रुपये",
  ],
  ta: [
    "வணக்கம்! உங்களுக்கு என்ன வேண்டும்?",
    "உங்களுக்காக இவற்றைக் கண்டேன்.",
    "உங்கள் பட்ஜெட் என்ன?",
    "என்ன பொருள் வேண்டும் என்று மீண்டும் சொல்லுங்கள்.",
    "ரூபாய்",
  ],
  ml: [
    "നമസ്കാരം! എന്താണ് വേണ്ടത്?",
    "നിങ്ങൾക്കായി ഇവ കണ്ടെത്തി.",
    "നിങ്ങളുടെ ബജറ്റ് എത്രയാണ്?",
    "ഏത് സാധനമാണ് വേണ്ടതെന്ന് വീണ്ടും പറയൂ.",
    "രൂപ",
  ],
  kn: [
    "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಏನು ಬೇಕು?",
    "ನಿಮಗಾಗಿ ಇವುಗಳನ್ನು ಕಂಡುಕೊಂಡೆ.",
    "ನಿಮ್ಮ ಬಜೆಟ್ ಎಷ್ಟು?",
    "ಯಾವ ವಸ್ತು ಬೇಕೆಂದು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.",
    "ರೂಪಾಯಿ",
  ],
};

export function understand(input, detected) {
  const raw = input
    .toLowerCase()
    .normalize("NFC")
    .replace(/[\u200c\u200d]/g, "")
    .replace(/(\d),(?=\d)/g, "$1");
  // On short clips, words such as “kavali” can be clearer than the model’s language guess.
  const lang = Object.keys(clues).find((code) => clues[code].test(raw)) || (labels[detected] ? detected : "en");
  if (!labels[lang]) return { query: input, lang: "en" };
  let words = raw;
  if (lang === "te") {
    words = words.replace(/\b(?:phon|fon|thon|phown)\b/g, "phone");
    // In a spoken Telugu request, Whisper can join the sound of "phone" to "naaku".
    if (detected === "ta") words = words.replace(/(?:துவன்|பொன்)(?=\s*காவா?(?:ளி|லி))/u, " phone ");
  }
  const text = words.replace(/[०-९౦-౯௦-௯൦-൯೦-೯]/g, (d) => String((d.charCodeAt(0) & 15) - 6));
  if (
    /\b(otp|password|cvv|pin code|card number|confirm|cancel|stop|remove|delete|add|place|order|don.t|do not)\b|@|\d{9,}/.test(
      text,
    )
  )
    return { lang, query: input };
  const item = items.find(([, pattern]) => pattern.test(text))?.[0];
  const number = text.match(/(\d{1,7})\s*(k|వేల|వెయ్యి|हज़ार|हजार|ஆயிர|ആയിര|ಸಾವಿರ|thousand|velu|hazaar)?/);
  const limit = number && Number(number[1]) * (number[2] ? 1000 : 1);
  const budget = limit >= 50 ? "under " + limit : "";
  const brand = /సామ్.?సం|सैमसंग|சாம்சங்|സാംസങ്|ಸ್ಯಾಮ್ಸಂಗ್|samsung/.test(text)
    ? "samsung"
    : /వివో|वीवो|விவோ|വിവോ|ವಿವೋ|vivo/.test(text)
      ? "vivo"
      : /ఒప్పో|ओप्पो|ஒப்போ|ഓപ്പോ|ಒಪ್ಪೋ|oppo/.test(text)
        ? "oppo"
        : "";
  let query;
  if (/వినడం ఆపు|सुनना बंद|கேட்பதை நிறுத்து|കേൾക്കുന്നത് നിർത്തൂ|ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸು/.test(text)) query = "stop listening";
  else if (/మొదటి|पहला|पहली|முதல்|ആദ്യ|ಮೊದಲ|\b(first|modati|pehla)\b/.test(text)) query = "open the first one";
  else if (/రెండవ|రెండో|दूसर|இரண்டா|രണ്ടാമ|ಎರಡನ|\b(second|rendo|dusra)\b/.test(text)) query = "open the second one";
  else if (/కార్ట్|कार्ट|கார்ட்|കാർട്ട്|ಕಾರ್ಟ್|\bcart\b/.test(text)) query = "show my cart";
  else if (item) query = [brand, item, budget].filter(Boolean).join(" ");
  else if (
    /పుట్టిన|బహుమతి|గిఫ్ట్|जन्मदिन|उपहार|गिफ्ट|பிறந்த|பரிசு|ജന്മദിന|സമ്മാന|ಹುಟ್ಟುಹಬ್ಬ|ಉಡುಗೊರೆ|\b(gift|birthday)/.test(text)
  ) {
    const mom = /అమ్మ|माँ|मां|मम्मी|அம்மா|അമ്മ|ಅಮ್ಮ|\b(amma|maa|mom)/.test(text);
    query = (mom ? "birthday gift for mom " : "birthday gift ") + budget;
  } else if (budget) query = budget;
  else if (
    /నమస్కా|హాయ్|హలో|नमस्ते|हेलो|வணக்கம்|നമസ്കാരം|ನಮಸ್ಕಾರ|\b(hello|hi|hey|namaste|vanakkam|namaskara\w*)\b/.test(text)
  )
    query = "hi";
  else query = input;
  return { lang, query };
}

export function regionalReply(answer, lang, query) {
  if (!labels[lang]) return answer;
  const [hello, found, ask, again, currency] = labels[lang];
  let text;
  if (query === "hi") text = hello;
  else if (answer.count) {
    const phones = answer.title.startsWith("Smartphones");
    const smallest = answer.startPrice.toLocaleString("en-IN");
    const n = answer.count;
    const phoneCount = {
      te: n === 1 ? "ఒక ఫోన్ దొరికింది." : "మీ కోసం " + n + " ఫోన్లు దొరికాయి.",
      hi: n === 1 ? "एक फ़ोन मिला।" : "आपके लिए " + n + " फ़ोन मिले।",
      ta: n === 1 ? "ஒரு போன் கிடைத்தது." : n + " போன்கள் கிடைத்தன.",
      ml: n === 1 ? "ഒരു ഫോൺ കണ്ടെത്തി." : n + " ഫോണുകൾ കണ്ടെത്തി.",
      kn: n === 1 ? "ಒಂದು ಫೋನ್ ಸಿಕ್ಕಿದೆ." : n + " ಫೋನ್‌ಗಳು ಸಿಕ್ಕಿವೆ.",
    }[lang];
    const starting = {
      te: "ధరలు ₹" + smallest + " నుంచి మొదలవుతాయి.",
      hi: "कीमत ₹" + smallest + " से शुरू है।",
      ta: "விலை ₹" + smallest + " முதல்.",
      ml: "വില ₹" + smallest + " മുതൽ.",
      kn: "ಆರಂಭಿಕ ಬೆಲೆ ₹" + smallest + ".",
    }[lang];
    text =
      (phones ? phoneCount : found) +
      " " +
      (n === 1 ? answer.picks[0].name + " · ₹" + smallest + "." : starting);
    if (phones && n > 1 && !query.includes("under")) text += " " + ask;
  } else if (answer.text.startsWith("I’m not sure which")) text = again;
  if (!text) return answer;
  return {
    ...answer,
    lang,
    text,
    spoken: text.replace(/₹([\d,]+)/g, (_, n) => n.replaceAll(",", "") + " " + currency),
    english: answer.text,
  };
}
