import { ADULT_SIZES, FREE_SIZE, INFANT_SIZES, KIDS_SIZES } from "@/lib/sizes";
import { FABRICS, MEN_TREE, OCCASIONS, REGIONS, WOMEN_TREE } from "@/lib/taxonomy";
import type { Audience, ProductSeed, Section } from "@/lib/types";

type Trio = [string, string, string];

export type Row = {
  slug: string;
  section: Section;
  category: string;
  styles: string[];
  audience?: Audience;
  name: Trio;
  detail: Trio;
  price: number;
  mrp: number;
  fabric: string;
  region: string;
  occasions: string[];
  colors: string[];
  fit: "adult" | "kids" | "infant" | "free";
  rating: number;
  ratingCount: number;
  stock: number;
  badge?: "New" | "Bestseller";
};

const fabric: Record<string, Trio> = {
  cotton: ["cotton", "सूती", "పత్తి"],
  silk: ["silk", "रेशमी", "పట్టు"],
  "silk-blend": ["silk blend", "रेशम मिश्रित", "పట్టు మిశ్రమ"],
  linen: ["linen", "लिनेन", "లినెన్"],
  denim: ["denim", "डेनिम", "డెనిమ్"],
  "wool-blend": ["wool blend", "ऊन मिश्रित", "ఉన్ని మిశ్రమ"],
  georgette: ["georgette", "जॉर्जेट", "జార్జెట్"],
  velvet: ["velvet", "मखमली", "వెల్వెట్"],
  chanderi: ["Chanderi", "चंदेरी", "చందేరి"],
  tussar: ["tussar", "तसर", "తుస్సర్"],
  fleece: ["fleece", "फ्लीस", "ఫ్లీస్"],
  jersey: ["jersey", "जर्सी", "జెర్సీ"],
  viscose: ["viscose", "विस्कोस", "విస్కోస్"],
  brocade: ["brocade", "ब्रोकेड", "బ్రోకేడ్"],
  net: ["net", "नेट", "నెట్"],
  "cotton-silk": ["cotton silk", "कॉटन-सिल्क", "కాటన్ సిల్క్"],
};

const region: Record<string, Trio> = {
  awadhi: ["Awadhi", "अवधी", "అవధి"],
  rajasthani: ["Rajasthani", "राजस्थानी", "రాజస్థానీ"],
  banarasi: ["Banarasi", "बनारसी", "బనారసీ"],
  "south-silk": ["South silk", "दक्षिण रेशम", "దక్షిణాది పట్టు"],
  kerala: ["Kerala", "केरल", "కేరళ"],
  hyderabadi: ["Hyderabadi", "हैदराबादी", "హైదరాబాదీ"],
  punjabi: ["Punjabi", "पंजाबी", "పంజాబీ"],
  gujarati: ["Gujarati", "गुजराती", "గుజరాతీ"],
  bengali: ["Bengali", "बंगाली", "బెంగాలీ"],
  kutch: ["Kutch", "कच्छ", "కచ్"],
  mughal: ["Mughal", "मुग़ल", "మొఘల్"],
  contemporary: ["contemporary", "समकालीन", "సమకాలీన"],
};

const occasion: Record<string, Trio> = {
  wedding: ["wedding celebrations", "शादी के जश्न", "పెళ్లి వేడుకలు"],
  festive: ["festive gatherings", "त्योहारी मिलन", "పండుగ సమావేశాలు"],
  diwali: ["Diwali evenings", "दिवाली की शामें", "దీపావళి సాయంత్రాలు"],
  eid: ["Eid day", "ईद का दिन", "ఈద్ రోజు"],
  pongal: ["Pongal", "पोंगल", "పొంగల్"],
  office: ["office days", "ऑफिस के दिन", "ఆఫీస్ రోజులు"],
  casual: ["easy everyday wear", "रोजमर्रा का पहनना", "రోజువారీ దుస్తులు"],
  party: ["evening parties", "शाम की पार्टियाँ", "సాయంత్రం పార్టీలు"],
};

const palette: Record<string, { name: Trio; hex: string }> = {
  ivory: { name: ["Ivory", "आइवरी", "ఐవరీ"], hex: "#F4EDE2" },
  pearl: { name: ["Pearl", "मोती", "ముత్యం"], hex: "#F7F4EF" },
  white: { name: ["White", "सफ़ेद", "తెలుపు"], hex: "#F5F5F2" },
  black: { name: ["Black", "काला", "నలుపు"], hex: "#1A1A1A" },
  navy: { name: ["Navy", "नेवी", "నేవీ"], hex: "#1B2A4A" },
  maroon: { name: ["Maroon", "मैरून", "మెరూన్"], hex: "#7A1F2B" },
  wine: { name: ["Wine", "वाइन", "వైన్"], hex: "#6E2430" },
  gold: { name: ["Gold", "सुनहरा", "బంగారు"], hex: "#C9A227" },
  mustard: { name: ["Mustard", "सरसों", "ఆవపిండి"], hex: "#D4A017" },
  olive: { name: ["Olive", "जैतूनी", "ఆలివ్"], hex: "#5E6B3A" },
  indigo: { name: ["Indigo", "नील", "నీలిమందు"], hex: "#2C3E73" },
  charcoal: { name: ["Charcoal", "चारकोल", "బొగ్గు"], hex: "#3A3A3A" },
  sand: { name: ["Sand", "रेतीला", "ఇసుక"], hex: "#D8C3A5" },
  blush: { name: ["Blush", "गुलाबी आभा", "లేత గులాబీ"], hex: "#E7B7C2" },
  emerald: { name: ["Emerald", "पन्ना", "పచ్చ"], hex: "#0E7A5F" },
  teal: { name: ["Teal", "टील", "టీల్"], hex: "#0F6E73" },
  pink: { name: ["Pink", "गुलाबी", "గులాబీ"], hex: "#E38AAA" },
  sage: { name: ["Sage", "सेज", "సేజ్"], hex: "#9CAF96" },
  ruby: { name: ["Ruby", "रूबी", "రూబీ"], hex: "#9B1B30" },
  crimson: { name: ["Crimson", "किरमीजी", "ఎరుపు"], hex: "#C8102E" },
  cream: { name: ["Cream", "क्रीम", "క్రీమ్"], hex: "#F3E6C8" },
  sky: { name: ["Sky", "आसमानी", "ఆకాశం"], hex: "#8FB7D6" },
  grey: { name: ["Grey", "स्लेटी", "బూడిద"], hex: "#8A8682" },
  coral: { name: ["Coral", "कोरल", "కోరల్"], hex: "#E36B5A" },
  beige: { name: ["Beige", "बेज", "బేజ్"], hex: "#D9C7A6" },
  rose: { name: ["Rose", "गुलाबी", "రోజ్"], hex: "#C76B84" },
};

const fits = { adult: ADULT_SIZES, kids: KIDS_SIZES, infant: INFANT_SIZES, free: FREE_SIZE };

export function build(row: Row): ProductSeed {
  const cloth = fabric[row.fabric];
  const hand = region[row.region];
  const when = occasion[row.occasions[0]];
  if (!cloth || !hand || !when) throw new Error(`Missing phrase for ${row.slug}`);
  return {
    slug: row.slug,
    section: row.section,
    category: row.category,
    styles: row.styles,
    audience: row.audience,
    name: { en: row.name[0], hi: row.name[1], te: row.name[2] },
    blurb: {
      en: `${row.detail[0]} Made in ${cloth[0]} with a ${hand[0]} character, for ${when[0]}.`,
      hi: `${row.detail[1]} ${cloth[1]} कपड़ा, ${hand[1]} शैली, ${when[1]} के लिए।`,
      te: `${row.detail[2]} ${cloth[2]} వస్త్రం, ${hand[2]} శైలి, ${when[2]} కోసం.`,
    },
    price: row.price,
    mrp: row.mrp,
    fabric: row.fabric,
    region: row.region,
    occasions: row.occasions,
    colors: row.colors.map((key) => {
      const color = palette[key];
      if (!color) throw new Error(`Unknown colour ${key} on ${row.slug}`);
      return { name: { en: color.name[0], hi: color.name[1], te: color.name[2] }, hex: color.hex };
    }),
    sizes: fits[row.fit],
    rating: row.rating,
    ratingCount: row.ratingCount,
    stock: row.stock,
    badge: row.badge,
  };
}

export function assertCatalog(products: ProductSeed[]) {
  const errors: string[] = [];
  const slugs = new Set<string>();
  for (const product of products) {
    if (slugs.has(product.slug)) errors.push(`duplicate ${product.slug}`);
    slugs.add(product.slug);
    if (!product.name.en || !product.name.hi || !product.name.te) errors.push(`name ${product.slug}`);
    if (product.blurb.en.length < 40 || product.blurb.hi.length < 10 || product.blurb.te.length < 10) errors.push(`blurb ${product.slug}`);
    if (!Number.isInteger(product.price) || product.price < 100 || product.mrp < product.price) errors.push(`price ${product.slug}`);
    if (!product.colors.length || !product.sizes.length) errors.push(`options ${product.slug}`);
    if (product.rating < 1 || product.rating > 5) errors.push(`rating ${product.slug}`);
    if (!(FABRICS as readonly string[]).includes(product.fabric)) errors.push(`fabric ${product.slug}`);
    if (!(REGIONS as readonly string[]).includes(product.region)) errors.push(`region ${product.slug}`);
    if (!product.occasions.every((item) => (OCCASIONS as readonly string[]).includes(item))) errors.push(`occasion ${product.slug}`);
  }
  for (const section of ["men", "women", "kids"] as const) {
    const count = products.filter((product) => product.section === section).length;
    if (count < 30) errors.push(`${section} has ${count}`);
  }
  const men = new Set(products.filter((product) => product.section === "men").map((product) => product.category));
  for (const category of [...MEN_TREE.indian, ...MEN_TREE.western]) {
    if (!men.has(category)) errors.push(`men missing ${category}`);
  }
  const women = new Set(products.filter((product) => product.section === "women").map((product) => product.category));
  for (const category of [...WOMEN_TREE.indian, ...WOMEN_TREE.western]) {
    if (!women.has(category)) errors.push(`women missing ${category}`);
  }
  const kids = products.filter((product) => product.section === "kids");
  for (const audience of ["boys", "girls", "infants"]) {
    if (!kids.some((product) => product.audience === audience)) errors.push(`kids missing ${audience}`);
  }
  for (const style of ["ethnic", "western", "festive", "school"]) {
    if (!kids.some((product) => product.styles.includes(style))) errors.push(`kids missing style ${style}`);
  }
  for (const item of OCCASIONS) {
    if (!products.some((product) => product.occasions.includes(item))) errors.push(`occasion unused ${item}`);
  }
  const discount = products.some((product) => Math.round((1 - product.price / product.mrp) * 100) >= 40);
  if (!discount) errors.push("no style reaches 40% off MRP");
  if (errors.length) throw new Error(errors.join("\n"));
}
