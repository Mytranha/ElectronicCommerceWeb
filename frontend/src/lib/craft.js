// Craft Passport content: how each kind of product is made, shown on the product page,
// on the printed certificate and on the public verification page.
export const CRAFT_JOURNEYS = {
  'Traditional Ceramics': [
    ['Clay selection', 'River clay is aged and kneaded for weeks to remove air.'],
    ['Throwing & shaping', 'Shaped by hand on the wheel or pressed in moulds by the artisan.'],
    ['Hand painting', 'Motifs painted freehand with cobalt or natural oxides.'],
    ['Kiln firing', 'Fired for 12–24 hours at up to 1,300 °C.'],
    ['Quality check', 'Tapped and inspected for hairline cracks before it is numbered.'],
  ],
  'Silk & Lacquer': [
    ['Raw material', 'Silk cocoons, son lacquer resin or bamboo sourced in the village.'],
    ['Weaving / layering', 'Woven on the loom or built up in 10–20 lacquer coats.'],
    ['Inlay & detail', 'Mother-of-pearl, eggshell or embroidery added by hand.'],
    ['Polishing', 'Wet-sanded and polished by hand between each layer.'],
    ['Quality check', 'Checked for even colour and finish before it is numbered.'],
  ],
  'Tea & Incense': [
    ['Harvest', 'Picked or gathered by hand in the growing region.'],
    ['Processing', 'Withered, rolled, roasted, dried or distilled in small batches.'],
    ['Curing', 'Rested so aroma and flavour settle.'],
    ['Packing', 'Sealed in food-safe, moisture-proof packaging.'],
    ['Batch check', 'Each batch is tasted or tested before it is numbered.'],
  ],
  'Gift Bundles': [
    ['Curation', 'Pieces chosen from partner villages to work together.'],
    ['Pairing', 'Matched by colour, story and feng shui meaning.'],
    ['Assembly', 'Assembled by hand in a fitted box.'],
    ['Presentation', 'Wrapped with a story card about each village.'],
    ['Final check', 'Every piece is checked and the set is numbered.'],
  ],
};

export const journeyFor = (category) => CRAFT_JOURNEYS[category] || CRAFT_JOURNEYS['Gift Bundles'];

export const verifyUrl = (serial) => `${window.location.origin}/verify/${serial}`;

// A gift card drafted in the Gift Concierge is carried to checkout.
const DRAFT_KEY = 'vch_gift_draft';
export function saveGiftDraft(draft) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
}
export function readGiftDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY)) || null;
  } catch {
    return null;
  }
}
export function clearGiftDraft() {
  localStorage.removeItem(DRAFT_KEY);
}
