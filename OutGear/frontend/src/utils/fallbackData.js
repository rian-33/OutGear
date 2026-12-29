export const fallbackProducts = [
  {
    id: "tenda-2p",
    name: "Tenda 2 Person Premium",
    category: "tenda",
    description:
      "Tenda double layer tahan badai untuk dua orang. Ringan, mudah dipasang, dan siap menghadapi hujan semalaman.",
    buyPrice: 850000,
    rentPrice: 60000,
    stock: 8,
    code: "OG-TND-002",
    rating: 4.9,
    reviewCount: 28,
    specs: [
      { label: "Berat", value: "2,8 kg" },
      { label: "Kapasitas", value: "2 orang" },
      { label: "Waterproof", value: "3.000 mm" },
      { label: "Frame", value: "Aluminium alloy" },
    ],
  },
  {
    id: "carrier-60l",
    name: "Carrier Gunung 60L",
    category: "tas",
    description:
      "Carrier ergonomis dengan ventilasi punggung optimal untuk pendakian 3–4 hari.",
    buyPrice: 1250000,
    rentPrice: 75000,
    stock: 5,
    code: "OG-CRR-060",
    rating: 4.8,
    reviewCount: 21,
    specs: [
      { label: "Kapasitas", value: "60 liter" },
      { label: "Berat", value: "1,9 kg" },
      { label: "Material", value: "Nylon ripstop" },
      { label: "Frame", value: "Internal aluminium" },
    ],
  },
  {
    id: "sepatu-hiking",
    name: "Sepatu Hiking Waterproof",
    category: "sepatu",
    description:
      "Sepatu gunung anti air dengan traksi cengkeraman tinggi di segala medan.",
    buyPrice: 950000,
    rentPrice: 70000,
    stock: 6,
    code: "OG-SHO-003",
    rating: 4.8,
    reviewCount: 17,
    specs: [
      { label: "Berat", value: "1,2 kg / pasang" },
      { label: "Upper", value: "Suede & mesh" },
      { label: "Waterproof", value: "Membran 10.000 mm" },
      { label: "Outsole", value: "Vibram rubber" },
    ],
  },
  {
    id: "kompor-outdoor",
    name: "Kompor Portable Windproof",
    category: "peralatan",
    description:
      "Kompor mini lipat tahan angin untuk memasak cepat di alam bebas.",
    buyPrice: 450000,
    rentPrice: 35000,
    stock: 10,
    code: "OG-CMP-004",
    rating: 4.7,
    reviewCount: 14,
    specs: [
      { label: "Berat", value: "340 g" },
      { label: "Output", value: "2.600 W" },
      { label: "Bahan bakar", value: "Gas canister" },
      { label: "Material", value: "Stainless steel" },
    ],
  },
  {
    id: "jaket-shell",
    name: "Jaket Mountain Shell",
    category: "jaket",
    description:
      "Jaket windbreaker tahan air dan angin intensitas tinggi untuk cuaca gunung.",
    buyPrice: 750000,
    rentPrice: 50000,
    stock: 4,
    code: "OG-JKT-005",
    rating: 4.9,
    reviewCount: 19,
    specs: [
      { label: "Berat", value: "420 g" },
      { label: "Waterproof", value: "10.000 mm" },
      { label: "Material", value: "3-layer shell" },
      { label: "Fitur", value: "Hem adjustable" },
    ],
  },
  {
    id: "headlamp-led",
    name: "Headlamp LED Ultra Bright",
    category: "lampu",
    description:
      "Lampu kepala LED dengan daya tahan baterai lama dan mode SOS.",
    buyPrice: 250000,
    rentPrice: 20000,
    stock: 12,
    code: "OG-HDL-003",
    rating: 4.8,
    reviewCount: 23,
    specs: [
      { label: "Berat", value: "98 g" },
      { label: "Output", value: "300 lumen" },
      { label: "Baterai", value: "3 × AAA" },
      { label: "Mode", value: "4 mode + SOS" },
    ],
  },
];

export const categoryMeta = {
  tenda: {
    label: "Tenda & Shelter",
    desc: "tenda, flysheet, aksesori",
  },
  tas: {
    label: "Carrier & Tas",
    desc: "carrier, daypack, dry bag",
  },
  sepatu: {
    label: "Sepatu & Boots",
    desc: "hiking, trekking, sandal",
  },
  peralatan: {
    label: "Kompor & Masak",
    desc: "kompor, cookset, gas",
  },
  jaket: {
    label: "Jaket & Pakaian",
    desc: "shell, fleece, base layer",
  },
  lampu: {
    label: "Senter & Headlamp",
    desc: "headlamp, lantern, baterai",
  },
};

export const categoryList = [
  { value: "", label: "Semua kategori" },
  { value: "tenda", label: "Tenda & Shelter" },
  { value: "tas", label: "Carrier & Tas" },
  { value: "sepatu", label: "Sepatu & Boots" },
  { value: "peralatan", label: "Kompor & Masak" },
  { value: "jaket", label: "Jaket & Pakaian" },
  { value: "lampu", label: "Senter & Headlamp" },
];

export function getCategoryLabel(value) {
  if (!value) return "Outdoor Gear";
  const found = categoryList.find((c) => c.value === value);
  return found ? found.label : value;
}

export function filterProducts(products, { category = "", q = "", maxPrice = "" } = {}) {
  return products.filter((p) => {
    if (category && p.category !== category) return false;
    if (q && !p.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (maxPrice && p.rentPrice > Number(maxPrice) && p.buyPrice > Number(maxPrice))
      return false;
    return true;
  });
}
