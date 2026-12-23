/* ─────────────────────────────────────────────────────────────
   YŌKAI VEIL — CATALOG
   Every product is one line:  { name, price, front, back }
   • front / back — path to the photo, e.g. 'assets/products/men-pants-1-front.jpg'
                    leave '' (empty) to show the placeholder
   • best photo ratio: 5:7 (or 3:4) — the picture is cropped to fit the frame
   • price is a number, the currency symbol is set below
   • each section has exactly 4 cards — add / remove lines freely
   ───────────────────────────────────────────────────────────── */
window.CURRENCY = '₽';

window.CATEGORIES = [
  { id: 'tshirts', label: 'T-SHIRTS' },
  { id: 'pants', label: 'PANTS' },
  { id: 'footwear', label: 'FOOTWEAR' },
  { id: 'accessories', label: 'ACCESSORIES' },
  { id: 'hoodies', label: 'HOODIES' },
  { id: 'zip', label: 'ZIP HOODIES' },
  { id: 'bombers', label: 'BOMBERS' }
];

window.CATALOG = {
  men: {
    tshirts: [
      { name: 'KAGE TEE', price: 3900, front: '', back: '' },
      { name: 'ONI GRAPHIC TEE', price: 4300, front: '', back: '' },
      { name: 'TORN LONGSLEEVE', price: 4900, front: '', back: '' },
      { name: 'ASH BOXY TEE', price: 3700, front: '', back: '' },
    ],
    pants: [
      { name: 'YAMI FLARES', price: 8900, front: '', back: '' },
      { name: 'KURO CARGO', price: 9500, front: '', back: '' },
      { name: 'SHREDDED WIDE', price: 9900, front: '', back: '' },
      { name: 'ASH DENIM', price: 7900, front: '', back: '' },
    ],
    footwear: [
      { name: 'TABI BOOT', price: 14900, front: '', back: '' },
      { name: 'IRON PLATFORM', price: 15900, front: '', back: '' },
      { name: 'VEIL SNEAKER', price: 12900, front: '', back: '' },
      { name: 'CHAIN BOOT', price: 15400, front: '', back: '' },
    ],
    accessories: [
      { name: 'CHAIN HARNESS', price: 3900, front: '', back: '' },
      { name: 'SPIKE CHOKER', price: 2400, front: '', back: '' },
      { name: 'VEIL BALACLAVA', price: 2900, front: '', back: '' },
      { name: 'BONE RING SET', price: 1900, front: '', back: '' },
    ],
    hoodies: [
      { name: 'NOIR HOODIE', price: 8900, front: '', back: '' },
      { name: 'DISTRESSED HOODIE', price: 9400, front: '', back: '' },
      { name: 'LACED HOODIE', price: 9900, front: '', back: '' },
      { name: 'OVERSIZED HOODIE', price: 8700, front: '', back: '' },
    ],
    zip: [
      { name: 'KAGE ZIP', price: 10900, front: '', back: '' },
      { name: 'SPLIT ZIP', price: 11400, front: '', back: '' },
      { name: 'STRAP ZIP', price: 11900, front: '', back: '' },
      { name: 'ACID ZIP', price: 9900, front: '', back: '' },
    ],
    bombers: [
      { name: 'ARMOR BOMBER', price: 17900, front: '', back: '' },
      { name: 'PADDED BOMBER', price: 16900, front: '', back: '' },
      { name: 'LEATHER BOMBER', price: 18900, front: '', back: '' },
      { name: 'CARGO BOMBER', price: 14900, front: '', back: '' },
    ],
  },
  women: {
    tshirts: [
      { name: 'MIKO TEE', price: 3700, front: '', back: '' },
      { name: 'CORSET TEE', price: 4500, front: '', back: '' },
      { name: 'MESH LONGSLEEVE', price: 4300, front: '', back: '' },
      { name: 'CROPPED TEE', price: 3500, front: '', back: '' },
    ],
    pants: [
      { name: 'TENEBRE WIDE', price: 8900, front: '', back: '' },
      { name: 'LEATHER FLARES', price: 11900, front: '', back: '' },
      { name: 'STRAP CARGO', price: 9500, front: '', back: '' },
      { name: 'LACE-UP PANT', price: 9900, front: '', back: '' },
    ],
    footwear: [
      { name: 'POINT BOOT', price: 14900, front: '', back: '' },
      { name: 'PLATFORM BOOT', price: 15900, front: '', back: '' },
      { name: 'TABI HEEL', price: 13900, front: '', back: '' },
      { name: 'BUCKLE BOOT', price: 15400, front: '', back: '' },
    ],
    accessories: [
      { name: 'SPIKE GLOVES', price: 3400, front: '', back: '' },
      { name: 'CHAIN BELT', price: 2900, front: '', back: '' },
      { name: 'VEIL SCARF', price: 2600, front: '', back: '' },
      { name: 'BONE EARRINGS', price: 1900, front: '', back: '' },
    ],
    hoodies: [
      { name: 'YŪREI HOODIE', price: 8900, front: '', back: '' },
      { name: 'CROPPED HOODIE', price: 8400, front: '', back: '' },
      { name: 'LACED HOODIE', price: 9900, front: '', back: '' },
      { name: 'RAW-EDGE HOODIE', price: 9200, front: '', back: '' },
    ],
    zip: [
      { name: 'MIKO ZIP', price: 10900, front: '', back: '' },
      { name: 'CORSET ZIP', price: 11900, front: '', back: '' },
      { name: 'SPLIT ZIP', price: 11400, front: '', back: '' },
      { name: 'ASH ZIP', price: 9900, front: '', back: '' },
    ],
    bombers: [
      { name: 'SHADOW BOMBER', price: 16900, front: '', back: '' },
      { name: 'CROPPED BOMBER', price: 15900, front: '', back: '' },
      { name: 'LEATHER BOMBER', price: 18900, front: '', back: '' },
      { name: 'FUR-TRIM BOMBER', price: 19900, front: '', back: '' },
    ],
  },
};

/* ─────────────────────────────────────────────────────────────
   PRODUCT DETAILS shown in the pop-up window when a card is clicked.
   Defaults per category (SAMPLE text — edit to your real materials).
   To override for one piece, add fields to its line, e.g.
     { name:'…', price:…, front:'', back:'', model:'assets/…jpg',
       material:'100% cotton, 320 gsm', fit:'Oversized', care:['Wash cold','Do not bleach'] }
   • model — extra photo of the piece on a model (optional)
   ───────────────────────────────────────────────────────────── */
window.PRODUCT_INFO = {
  tshirts:     { sizes: ['XS','S','M','L','XL'], table: 'top',  material: '100% heavy cotton, 280 gsm', fit: 'Oversized, dropped shoulder', care: ['Wash cold, inside out, 30°C','Do not bleach','Dry flat or low tumble','Iron on reverse, low heat'] },
  pants:       { sizes: ['XS','S','M','L','XL'], table: 'pant', material: '98% cotton, 2% elastane, washed', fit: 'Wide leg, mid rise', care: ['Wash cold, inside out, 30°C','Do not bleach','Hang dry','Iron on reverse, medium heat'] },
  footwear:    { sizes: 'shoe', table: 'shoe', material: 'Leather upper, rubber sole', fit: 'True to size, chunky sole', care: ['Wipe with a damp cloth','Do not machine wash','Keep away from heat','Use a leather conditioner'] },
  accessories: { sizes: ['ONE SIZE'], table: null, material: 'Metal hardware, waxed cotton, leather', fit: 'Adjustable', care: ['Keep dry','Wipe metal parts with a soft cloth','Store separately from other items'] },
  hoodies:     { sizes: ['XS','S','M','L','XL'], table: 'top',  material: '100% cotton fleece, 420 gsm', fit: 'Oversized, boxy', care: ['Wash cold, inside out, 30°C','Do not bleach','Do not tumble dry','Iron on reverse, low heat'] },
  zip:         { sizes: ['XS','S','M','L','XL'], table: 'top',  material: '100% cotton fleece, 420 gsm, metal zip', fit: 'Oversized, long sleeve', care: ['Zip up before washing','Wash cold, inside out, 30°C','Do not tumble dry','Do not bleach'] },
  bombers:     { sizes: ['XS','S','M','L','XL'], table: 'top',  material: 'Nylon shell, quilted lining, ribbed cuffs', fit: 'Cropped, boxy', care: ['Dry clean or hand wash cold','Do not bleach','Hang dry','Do not iron'] }
};

/* ─────────────────────────────────────────────────────────────
   STOCK — what is sold out (SAMPLE data, edit freely)
     soldOut: true        → the whole piece is gone (card says SOLD OUT, button becomes NOTIFY ME)
     sold: ['XS','S']     → only these sizes are gone (they get crossed out in the pop-up)
   ───────────────────────────────────────────────────────────── */
window.CATALOG.men.hoodies[2].sold = ['XS', 'S'];
window.CATALOG.men.pants[1].soldOut = true;
window.CATALOG.women.footwear[0].sold = ['36', '37', '38'];
window.CATALOG.men.bombers[3].soldOut = true;
