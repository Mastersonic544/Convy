// ─────────────────────────────────────────────────────────────────────────────
// arabicTranslit — offline Arabic→French transliteration for person names
// (RNE director names are written in Arabic only). Dictionary-first for accuracy
// on common Tunisian names + compound rules (عبد الـ → Abdel…, …الله → …allah),
// with a phonetic letter-by-letter fallback. No network — runs fully in-browser.
// ─────────────────────────────────────────────────────────────────────────────

// Strip tashkeel/diacritics + tatweel; normalise alef/ya/hamza variants.
// NFKC folds Arabic presentation-form glyphs (FB50–FDFF / FE70–FEFF) back to
// their base letters, so text extracted from some PDFs still maps correctly.
function normalizeAr(s) {
  return (s || '')
    .normalize('NFKC')
    .replace(/[ًٌٍَُِّْٰ]/g, '') // harakat / shadda / sukun / superscript alef
    .replace(/[ـ]/g, '') // tatweel
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .trim()
}

// Common Tunisian first names + name components → French spelling (normalised keys).
const DICT = {
  محمد: 'Mohamed', احمد: 'Ahmed', علي: 'Ali', صالح: 'Salah', مرشد: 'Morched',
  خلف: 'Khalf', الله: 'Allah', عبد: 'Abd', الرحمن: 'Errahmane', الرحيم: 'Errahim',
  الرؤوف: 'Raouf', الرءوف: 'Raouf', العزيز: 'Aziz', الكريم: 'Karim', المجيد: 'Mejid',
  الحميد: 'Hamid', الستار: 'Settar', القادر: 'Kader', الجليل: 'Jalil', السلام: 'Salem',
  حمادي: 'Hammadi', حسن: 'Hassen', حسين: 'Hossine', الحسين: 'Houcine', منصف: 'Moncef',
  منصور: 'Mansour', مختار: 'Mokhtar', الطيب: 'Taieb', الهادي: 'Hedi', العربي: 'Larbi',
  بشير: 'Bechir', البشير: 'Bechir', الصادق: 'Sadok', رضا: 'Ridha', نبيل: 'Nabil',
  كمال: 'Kamel', جمال: 'Jamel', طارق: 'Tarek', خالد: 'Khaled', وليد: 'Walid',
  ياسين: 'Yassine', امين: 'Amine', الامين: 'Lamine', انيس: 'Anis', سامي: 'Sami',
  معز: 'Moez', مهدي: 'Mehdi', زياد: 'Ziad', اكرم: 'Akram', اسامة: 'Oussama',
  حمزة: 'Hamza', ايمن: 'Aymen', بلال: 'Bilel', سفيان: 'Sofiane', مراد: 'Mourad',
  نزار: 'Nizar', عماد: 'Imed', عمر: 'Omar', عثمان: 'Othmane', ابراهيم: 'Brahim',
  اسماعيل: 'Ismail', يوسف: 'Youssef', موسى: 'Moussa', عيسى: 'Aissa', ادريس: 'Driss',
  منير: 'Mounir', لطفي: 'Lotfi', فتحي: 'Fethi', رفيق: 'Rafik', توفيق: 'Taoufik',
  شكري: 'Chokri', فوزي: 'Faouzi', رمزي: 'Ramzi', سمير: 'Samir', نور: 'Nour',
  حاتم: 'Hatem', غازي: 'Ghazi', صابر: 'Saber', ماهر: 'Maher', زهير: 'Zoheir',
  // female
  فاطمة: 'Fatma', خديجة: 'Khadija', عائشة: 'Aicha', مريم: 'Meriem', سامية: 'Samia',
  نجلاء: 'Najla', سلمى: 'Salma', امال: 'Amel', امل: 'Amel', هدى: 'Houda',
  سناء: 'Sana', سنا: 'Sana', ليلى: 'Leila', نادية: 'Nadia', سعاد: 'Souad',
  وفاء: 'Wafa', ايمان: 'Imen', رانية: 'Rania', اسماء: 'Asma', احلام: 'Ahlem',
  ريم: 'Rim', سيرين: 'Sirine', ياسمين: 'Yasmine', دلال: 'Dalel', نوال: 'Nawel',
  // common surnames
  غربال: 'Gharbal', بن: 'Ben', ابن: 'Ben', ابو: 'Abou', بو: 'Bou',
  الطرابلسي: 'Trabelsi', طرابلسي: 'Trabelsi', الصفاقسي: 'Sfaxi', القروي: 'Karoui',
}

// Known female first names / ة-ending → Mme. Otherwise M.
const FEMALE = new Set([
  'فاطمة', 'خديجة', 'عائشة', 'مريم', 'سامية', 'نجلاء', 'سلمى', 'امال', 'امل', 'هدى',
  'سناء', 'سنا', 'ليلى', 'نادية', 'سعاد', 'وفاء', 'ايمان', 'رانية', 'اسماء', 'احلام',
  'ريم', 'سيرين', 'ياسمين', 'دلال', 'نوال',
])

const LETTERS = {
  ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh',
  ر: 'r', ز: 'z', س: 's', ش: 'ch', ص: 's', ض: 'dh', ط: 't', ظ: 'dh', ع: 'a',
  غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'ou',
  ي: 'i', ة: 'a',
}

function letterFallback(tok) {
  let t = tok
  if (t.startsWith('ال') && t.length > 3) t = t.slice(2) // drop article
  let out = ''
  for (const ch of t) out += LETTERS[ch] != null ? LETTERS[ch] : ''
  return out
}

const cap = (w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : '')

function translitToken(tok) {
  return DICT[tok] || cap(letterFallback(tok))
}

// Transliterate a full Arabic name to a French/Latin string.
export function transliterateArabicName(name) {
  const norm = normalizeAr(name)
  const toks = norm.split(/\s+/).filter(Boolean)
  const out = []
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]
    // X الله → Xallah (e.g. خلف الله → Khalfallah, عبد الله → Abdallah)
    if (i + 1 < toks.length && toks[i + 1] === 'الله') {
      const base = t === 'عبد' ? 'Abd' : translitToken(t)
      out.push(cap(base + 'allah'))
      i++
      continue
    }
    // عبد الـX → Abdel-X (e.g. عبد الرؤوف → Abderraouf-ish)
    if (t === 'عبد' && i + 1 < toks.length && toks[i + 1].startsWith('ال')) {
      const rest = DICT[toks[i + 1]] || cap(letterFallback(toks[i + 1]))
      out.push('Abd' + 'el' + rest.toLowerCase())
      i++
      continue
    }
    out.push(translitToken(t))
  }
  return out.join(' ').replace(/\s+/g, ' ').trim()
}

// Infer civility from the (Arabic) first name.
export function arabicGender(name) {
  const first = normalizeAr(name).split(/\s+/)[0] || ''
  if (FEMALE.has(first) || /ة$/.test(first)) return 'Mme'
  return 'M.'
}

export const arabicTranslit = { transliterateArabicName, arabicGender }
