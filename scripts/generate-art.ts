import { seeds } from "../data/products";
import { writeProductArt } from "../lib/art";

writeProductArt(seeds);
console.log(`Wrote ${seeds.length} placeholder illustrations.`);
