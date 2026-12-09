// Gift Concierge engine: a rule-based expert system (no external AI service).
// 1. Works out the recipient's destiny (mệnh nạp âm) from the lunar birth year.
// 2. Gives every product a Five-Element (Ngũ Hành) nature from its material.
// 3. Scores products with the generating / controlling cycles, the relationship,
//    the occasion, budget fit, OCOP rating and reviews.
// 4. Builds gift bundles under the budget (exhaustive search over the best candidates).

export const ELEMENTS = {
  Metal: {
    vi: 'Kim',
    colors: [['White', '#F5F5F4'], ['Silver', '#C0C4C8'], ['Gold', '#D4A72C'], ['Earth yellow', '#C8A165']],
    avoidColors: 'red and pink',
    direction: 'West or North-West',
    trait: 'decisive, principled, values quality',
  },
  Wood: {
    vi: 'Mộc',
    colors: [['Green', '#3F8F5B'], ['Jade', '#7DB79A'], ['Deep blue', '#1F4E79'], ['Black', '#2B2B2B']],
    avoidColors: 'white and silver',
    direction: 'East or South-East',
    trait: 'kind, creative, always growing',
  },
  Water: {
    vi: 'Thủy',
    colors: [['Deep blue', '#1F4E79'], ['Black', '#2B2B2B'], ['White', '#F5F5F4'], ['Silver', '#C0C4C8']],
    avoidColors: 'yellow and brown',
    direction: 'North',
    trait: 'wise, adaptable, good with people',
  },
  Fire: {
    vi: 'Hỏa',
    colors: [['Red', '#B83227'], ['Pink', '#E58FA0'], ['Purple', '#6D3A8C'], ['Green', '#3F8F5B']],
    avoidColors: 'black and deep blue',
    direction: 'South',
    trait: 'warm, passionate, a natural leader',
  },
  Earth: {
    vi: 'Thổ',
    colors: [['Earth yellow', '#C8A165'], ['Brown', '#7A4E2D'], ['Red', '#B83227'], ['Terracotta', '#B84A27']],
    avoidColors: 'green',
    direction: 'centre, North-East or South-West',
    trait: 'steady, trustworthy, family-minded',
  },
};

// Generating cycle (tương sinh): key generates value.
export const GENERATES = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
// Controlling cycle (tương khắc): key controls (weakens) value.
export const CONTROLS = { Metal: 'Wood', Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal' };
export const supporterOf = (el) => Object.keys(GENERATES).find((k) => GENERATES[k] === el);
export const controllerOf = (el) => Object.keys(CONTROLS).find((k) => CONTROLS[k] === el);

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const ZODIAC = ['Rat', 'Buffalo', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];

// The 30 nạp âm destinies of the 60-year cycle (each covers two consecutive years).
const NAP_AM = [
  ['Hải Trung Kim', 'Gold in the sea', 'Metal'],
  ['Lư Trung Hỏa', 'Fire in the furnace', 'Fire'],
  ['Đại Lâm Mộc', 'Wood of the great forest', 'Wood'],
  ['Lộ Bàng Thổ', 'Earth by the roadside', 'Earth'],
  ['Kiếm Phong Kim', 'Metal of the sword edge', 'Metal'],
  ['Sơn Đầu Hỏa', 'Fire on the mountain top', 'Fire'],
  ['Giản Hạ Thủy', 'Water of the mountain stream', 'Water'],
  ['Thành Đầu Thổ', 'Earth of the city wall', 'Earth'],
  ['Bạch Lạp Kim', 'Metal of white wax', 'Metal'],
  ['Dương Liễu Mộc', 'Wood of the willow', 'Wood'],
  ['Tuyền Trung Thủy', 'Water of the spring', 'Water'],
  ['Ốc Thượng Thổ', 'Earth of the roof tiles', 'Earth'],
  ['Tích Lịch Hỏa', 'Fire of the thunderbolt', 'Fire'],
  ['Tùng Bách Mộc', 'Wood of pine and cypress', 'Wood'],
  ['Trường Lưu Thủy', 'Water of the long river', 'Water'],
  ['Sa Trung Kim', 'Gold in the sand', 'Metal'],
  ['Sơn Hạ Hỏa', 'Fire at the mountain foot', 'Fire'],
  ['Bình Địa Mộc', 'Wood of the open plain', 'Wood'],
  ['Bích Thượng Thổ', 'Earth of the plastered wall', 'Earth'],
  ['Kim Bạch Kim', 'Metal of gold and silver leaf', 'Metal'],
  ['Phú Đăng Hỏa', 'Fire of the lamp', 'Fire'],
  ['Thiên Hà Thủy', 'Water of the heavenly river', 'Water'],
  ['Đại Trạch Thổ', 'Earth of the great road', 'Earth'],
  ['Thoa Xuyến Kim', 'Metal of hairpins and bracelets', 'Metal'],
  ['Tang Đố Mộc', 'Wood of the mulberry tree', 'Wood'],
  ['Đại Khê Thủy', 'Water of the great creek', 'Water'],
  ['Sa Trung Thổ', 'Earth within the sand', 'Earth'],
  ['Thiên Thượng Hỏa', 'Fire of the heavens', 'Fire'],
  ['Thạch Lựu Mộc', 'Wood of the pomegranate', 'Wood'],
  ['Đại Hải Thủy', 'Water of the great sea', 'Water'],
];

// Destiny of a lunar birth year. 1984 (Giáp Tý) starts the current 60-year cycle.
export function destinyFromYear(year) {
  const y = Number(year);
  if (!Number.isInteger(y) || y < 1900 || y > 2100) return null;
  const pos = (((y - 1984) % 60) + 60) % 60;
  const [napAm, meaning, element] = NAP_AM[Math.floor(pos / 2)];
  return {
    year: y,
    element,
    napAm,
    meaning,
    lunarName: `${CAN[pos % 10]} ${CHI[pos % 12]}`,
    zodiac: ZODIAC[pos % 12],
  };
}

// Kept for older callers.
export const elementFromBirthYear = (year) => {
  const d = destinyFromYear(year);
  return d && { element: d.element, lunarName: d.lunarName };
};

// ---------- Product nature ----------
const TAG_ELEMENT = {
  Ceramics: 'Earth',
  Silk: 'Wood',
  Lacquer: 'Water',
  Art: 'Wood',
  Craft: 'Wood',
  Tea: 'Wood',
  Incense: 'Fire',
  Coffee: 'Fire',
  Herb: 'Wood',
  Honey: 'Earth',
  Rice: 'Earth',
  Health: 'Water',
  Snack: 'Earth',
  Bundle: 'Earth',
};

const MATERIAL_NOTE = {
  Earth: 'fired clay and harvest produce carry Earth',
  Metal: 'gold leaf and bronze carry Metal',
  Wood: 'silk, bamboo, paper and tea leaves carry Wood',
  Water: 'mother-of-pearl and glossy lacquer carry Water',
  Fire: 'agarwood, roasting and flame carry Fire',
};

export function productElement(p) {
  const text = `${p.name} ${p.desc || ''}`.toLowerCase();
  if (/gold|bronze|silver/.test(text)) return 'Metal';
  if (/agarwood|incense|candle/.test(text)) return 'Fire';
  if (/mother-of-pearl|lacquer/.test(text)) return 'Water';
  return TAG_ELEMENT[p.tag] || 'Earth';
}

export const RELATIONSHIPS = {
  elders: { label: 'Parents & grandparents', icon: '👵', tags: ['Tea', 'Health', 'Herb', 'Incense', 'Honey', 'Ceramics'] },
  partner: { label: 'Business partner or boss', icon: '🤝', tags: ['Bundle', 'Ceramics', 'Lacquer', 'Art'] },
  team: { label: 'My team / many clients', icon: '🏢', tags: ['Bundle', 'Tea', 'Coffee', 'Snack', 'Honey'] },
  friend: { label: 'A friend', icon: '🎁', tags: ['Craft', 'Silk', 'Coffee', 'Tea', 'Art'] },
  love: { label: 'My partner / a couple', icon: '💞', tags: ['Silk', 'Ceramics', 'Lacquer', 'Incense'] },
  foreign: { label: 'A foreign guest', icon: '✈️', tags: ['Silk', 'Lacquer', 'Art', 'Craft', 'Coffee'] },
};

export const OCCASIONS = {
  tet: { label: 'Tết / Lunar New Year', icon: '🧧', tags: ['Tea', 'Bundle', 'Honey', 'Rice', 'Snack', 'Coffee'], wish: ['An Khang Thịnh Vượng', 'Peace, health and prosperity in the new year'] },
  business: { label: 'Opening / partnership', icon: '📈', tags: ['Bundle', 'Ceramics', 'Lacquer'], wish: ['Hợp Tác Phát Đạt', 'To a partnership that grows year after year'] },
  housewarming: { label: 'Housewarming', icon: '🏡', tags: ['Ceramics', 'Art', 'Incense', 'Lacquer'], wish: ['An Cư Lạc Nghiệp', 'A peaceful home and a thriving life'] },
  wedding: { label: 'Wedding', icon: '💍', tags: ['Silk', 'Ceramics', 'Lacquer', 'Bundle'], wish: ['Trăm Năm Hạnh Phúc', 'A hundred years of happiness together'] },
  longevity: { label: 'Birthday / longevity', icon: '🎂', tags: ['Tea', 'Health', 'Herb', 'Incense'], wish: ['Phúc Như Đông Hải', 'Blessings as vast as the Eastern Sea'] },
  thanks: { label: 'Thank-you', icon: '🙏', tags: ['Tea', 'Coffee', 'Craft', 'Silk'], wish: ['Tri Ân', 'With heartfelt gratitude'] },
};

// ---------- Scoring ----------
export function relationOf(personEl, itemEl) {
  if (itemEl === personEl) return { key: 'same', points: 32, label: `Same element (${ELEMENTS[itemEl].vi}) – hợp mệnh` };
  if (GENERATES[itemEl] === personEl) return { key: 'feeds', points: 36, label: `${ELEMENTS[itemEl].vi} sinh ${ELEMENTS[personEl].vi} – brings support` };
  if (CONTROLS[personEl] === itemEl) return { key: 'rules', points: 12, label: `${ELEMENTS[personEl].vi} khắc ${ELEMENTS[itemEl].vi} – neutral` };
  if (GENERATES[personEl] === itemEl) return { key: 'drains', points: 6, label: `${ELEMENTS[personEl].vi} sinh ${ELEMENTS[itemEl].vi} – mildly draining` };
  return { key: 'clash', points: -30, label: `${ELEMENTS[itemEl].vi} khắc ${ELEMENTS[personEl].vi} – avoid` };
}

export function scoreProducts(products, { element, relationship, occasion, budget }) {
  const rel = RELATIONSHIPS[relationship];
  const occ = OCCASIONS[occasion];
  return products
    .filter((p) => p.stock > 0 && p.price <= budget)
    .map((p) => {
      const itemEl = productElement(p);
      const fit = element ? relationOf(element, itemEl) : { key: 'none', points: 15, label: null };
      let score = fit.points;
      const reasons = [];
      if (fit.label) reasons.push(fit.label);
      if (rel?.tags.includes(p.tag)) {
        score += 18;
        reasons.push(`Loved by ${rel.label.toLowerCase()}`);
      }
      if (occ?.tags.includes(p.tag)) {
        score += 16;
        reasons.push(`Suits ${occ.label.split(' /')[0].toLowerCase()}`);
      }
      score += { 5: 12, 4: 7, 3: 3 }[p.ocop] || 0;
      if (p.ocop === 5) reasons.push('OCOP 5★');
      if (p.reviewCount) {
        score += Math.round((p.rating / 5) * 8);
        if (p.rating >= 4.5) reasons.push(`${p.rating.toFixed(1)}★ from buyers`);
      }
      const ratio = p.price / budget;
      score += Math.round(Math.min(ratio, 0.8) * 12);
      return { product: p, element: itemEl, fit: fit.key, score: Math.max(0, Math.min(100, score)), reasons };
    })
    .sort((a, b) => b.score - a.score || b.product.price - a.product.price);
}

// Exhaustive search over combinations of up to 3 of the best candidates.
export function buildBundles(scored, budget) {
  const pool = scored.filter((s) => s.fit !== 'clash').slice(0, 16);
  const combos = [];
  const n = pool.length;
  const consider = (picks) => {
    const total = picks.reduce((s, x) => s + x.product.price, 0);
    if (total > budget) return;
    const tags = new Set(picks.map((x) => x.product.tag));
    const avg = picks.reduce((s, x) => s + x.score, 0) / picks.length;
    const use = total / budget;
    const variety = tags.size === picks.length ? 6 * (picks.length - 1) : -8;
    const budgetFit = use >= 0.75 ? 10 : use >= 0.5 ? 5 : 0;
    combos.push({ items: picks, total, use, score: Math.round(avg + variety + budgetFit) });
  };
  for (let i = 0; i < n; i += 1) {
    consider([pool[i]]);
    for (let j = i + 1; j < n; j += 1) {
      consider([pool[i], pool[j]]);
      for (let k = j + 1; k < n; k += 1) consider([pool[i], pool[j], pool[k]]);
    }
  }
  combos.sort((a, b) => b.score - a.score || b.total - a.total);

  const key = (c) => c.items.map((x) => x.product.id).sort().join('+');
  const overlap = (a, b) => a.items.some((x) => b.items.some((y) => y.product.id === x.product.id));
  const picked = [];
  const take = (name, blurb, filter) => {
    const found = combos.find((c) => filter(c) && !picked.some((p) => key(p) === key(c) || overlap(p, c)));
    if (found) picked.push({ ...found, name, blurb });
  };
  take('Signature set', 'The strongest feng shui match that makes full use of your budget.', (c) => c.items.length >= 2);
  take('Thoughtful & light', 'A meaningful gift that keeps plenty of the budget free.', (c) => c.use <= 0.6);
  take('One statement piece', 'A single masterpiece, when one great object says more than many.', (c) => c.items.length === 1);
  if (picked.length < 3) take('Another idea', 'A different combination worth considering.', () => true);
  return picked.map((b) => ({ ...b, score: Math.min(100, b.score) }));
}

export function materialNote(el) {
  return MATERIAL_NOTE[el];
}
