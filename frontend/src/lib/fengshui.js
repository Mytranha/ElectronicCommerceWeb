// Rule-based gift recommendation (expert system) combining budget, the recipient's
// Five-Element destiny (Ngũ Hành), the occasion and product quality signals.

export const ELEMENTS = {
  Metal: {
    vi: 'Kim',
    materials: 'Ceramics with gold/bronze accents, gift sets',
    categories: ['Traditional Ceramics', 'Gift Bundles'],
    tags: ['Ceramics', 'Bundle'],
    rationale: 'Earth generates Metal (Thổ sinh Kim): high-fired Chu Dau and Bat Trang ceramics with gold or bronze accents are believed to bring prosperity and leadership.',
  },
  Wood: {
    vi: 'Mộc',
    materials: 'Silk, bamboo crafts, tea',
    categories: ['Silk & Lacquer', 'Tea & Incense'],
    tags: ['Silk', 'Tea', 'Craft', 'Art'],
    rationale: 'Van Phuc silk, woven bamboo and Shan Tuyet tea carry living Wood energy, associated with growth and harmony.',
  },
  Water: {
    vi: 'Thủy',
    materials: 'Mother-of-pearl lacquer, glazed ceramics, silk',
    categories: ['Silk & Lacquer', 'Traditional Ceramics'],
    tags: ['Lacquer', 'Silk', 'Ceramics', 'Bundle'],
    rationale: 'Metal generates Water (Kim sinh Thủy): mother-of-pearl lacquerware and smooth glazes are associated with wisdom and good relationships.',
  },
  Fire: {
    vi: 'Hỏa',
    materials: 'Agarwood incense, coffee, warm-toned lacquer',
    categories: ['Tea & Incense', 'Silk & Lacquer'],
    tags: ['Incense', 'Tea', 'Coffee', 'Herb', 'Lacquer'],
    rationale: 'Wood feeds Fire (Mộc sinh Hỏa): Quang Nam agarwood, roasted coffee and red-brown lacquer are associated with energy and recognition.',
  },
  Earth: {
    vi: 'Thổ',
    materials: 'Purple clay, terracotta, honey and rice gift sets',
    categories: ['Traditional Ceramics', 'Gift Bundles'],
    tags: ['Ceramics', 'Bundle', 'Rice', 'Honey'],
    rationale: 'Fire generates Earth (Hỏa sinh Thổ): clay teapots, terracotta and harvest hampers are associated with stability and trust.',
  },
};

// Generating cycle (tương sinh): the key element generates (supports) the value element.
const GENERATES = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
export const supporterOf = (element) => Object.keys(GENERATES).find((k) => GENERATES[k] === element);

export const OCCASIONS = {
  any: { label: 'Any occasion', tags: [], categories: [] },
  tet: { label: 'Tet / Lunar New Year', tags: ['Tea', 'Bundle', 'Honey', 'Rice', 'Snack', 'Coffee'], categories: ['Gift Bundles', 'Tea & Incense'] },
  business: { label: 'Business partner', tags: ['Bundle', 'Ceramics', 'Lacquer'], categories: ['Gift Bundles', 'Traditional Ceramics'] },
  housewarming: { label: 'Housewarming', tags: ['Ceramics', 'Art', 'Incense', 'Lacquer'], categories: ['Traditional Ceramics', 'Silk & Lacquer'] },
  wedding: { label: 'Wedding', tags: ['Silk', 'Ceramics', 'Lacquer', 'Bundle'], categories: ['Silk & Lacquer', 'Traditional Ceramics'] },
  elders: { label: 'Parents & elders', tags: ['Tea', 'Health', 'Herb', 'Incense', 'Honey'], categories: ['Tea & Incense'] },
};

const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const CAN_VALUE = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
const CHI_VALUE = [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2];
const VALUE_ELEMENT = { 1: 'Metal', 2: 'Water', 3: 'Fire', 4: 'Earth', 5: 'Wood' };

// Element (mệnh nạp âm) of a lunar birth year, using the Can + Chi value method.
export function elementFromBirthYear(year) {
  const y = Number(year);
  if (!Number.isInteger(y) || y < 1900 || y > 2100) return null;
  const can = (((y - 4) % 10) + 10) % 10;
  const chi = (((y - 4) % 12) + 12) % 12;
  let value = CAN_VALUE[can] + CHI_VALUE[chi];
  if (value > 5) value -= 5;
  return { element: VALUE_ELEMENT[value], lunarName: `${CAN[can]} ${CHI[chi]}` };
}

export function recommend(products, { budget, element, occasion = 'any' }) {
  const rule = ELEMENTS[element];
  const support = ELEMENTS[supporterOf(element)];
  const occ = OCCASIONS[occasion] || OCCASIONS.any;

  const scored = products
    .filter((p) => p.price <= budget && p.stock > 0)
    .map((p) => {
      let score = 0;
      const reasons = [];

      const catMatch = rule.categories.includes(p.category);
      const tagMatch = rule.tags.includes(p.tag);
      if (catMatch) score += 30;
      if (tagMatch) score += 25;
      if (catMatch || tagMatch) {
        reasons.push(`Matches ${element} (${rule.vi}) materials`);
      } else if (support && (support.categories.includes(p.category) || support.tags.includes(p.tag))) {
        score += 20;
        reasons.push(`${supporterOf(element)} supports ${element} (tương sinh)`);
      }

      if (occasion !== 'any' && (occ.tags.includes(p.tag) || occ.categories.includes(p.category))) {
        score += 15;
        reasons.push(`Suits ${occ.label.toLowerCase()}`);
      }

      const ratio = p.price / budget;
      score += ratio >= 0.5 ? 15 : Math.round((15 * ratio) / 0.5);
      if (ratio >= 0.5) reasons.push(`Uses ${Math.round(ratio * 100)}% of your budget`);

      score += { 5: 10, 4: 6, 3: 3 }[p.ocop] || 0;
      if (p.ocop === 5) reasons.push('OCOP 5★ certified');
      if (p.reviewCount) {
        score += Math.round((p.rating / 5) * 5);
        if (p.rating >= 4.5) reasons.push(`Rated ${p.rating}/5 by buyers`);
      }
      return { product: p, score: Math.min(100, score), reasons };
    })
    .sort((a, b) => b.score - a.score || b.product.ocop - a.product.ocop);

  return { rationale: rule.rationale, results: scored };
}
