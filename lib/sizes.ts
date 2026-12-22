export const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
export const KIDS_SIZES = ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y", "12-13Y"];
export const INFANT_SIZES = ["0-3M", "3-6M", "6-12M", "12-18M", "18-24M"];
export const FREE_SIZE = ["Free"];

export type SizeRow = {
  size: string;
  chestOrBustIn: string;
  cm: string;
  note: string;
};

/** Rangbaaz garment chart. Chest for men, bust for women. Not copied from another label. */
export const MEN_CHART: SizeRow[] = [
  { size: "XS", chestOrBustIn: "36", cm: "91", note: "Shoulder 16.5 in" },
  { size: "S", chestOrBustIn: "38", cm: "97", note: "Shoulder 17 in" },
  { size: "M", chestOrBustIn: "40", cm: "102", note: "Shoulder 17.5 in" },
  { size: "L", chestOrBustIn: "42", cm: "107", note: "Shoulder 18 in" },
  { size: "XL", chestOrBustIn: "44", cm: "112", note: "Shoulder 18.5 in" },
  { size: "XXL", chestOrBustIn: "46", cm: "117", note: "Shoulder 19 in" },
];

export const WOMEN_CHART: SizeRow[] = [
  { size: "XS", chestOrBustIn: "32", cm: "81", note: "Waist 26 in" },
  { size: "S", chestOrBustIn: "34", cm: "86", note: "Waist 28 in" },
  { size: "M", chestOrBustIn: "36", cm: "91", note: "Waist 30 in" },
  { size: "L", chestOrBustIn: "38", cm: "97", note: "Waist 32 in" },
  { size: "XL", chestOrBustIn: "40", cm: "102", note: "Waist 34.5 in" },
  { size: "XXL", chestOrBustIn: "43", cm: "109", note: "Waist 37 in" },
];

export const KIDS_CHART = [
  { size: "2-3Y", height: "92–98 cm", note: "Age 2 to 3" },
  { size: "4-5Y", height: "104–110 cm", note: "Age 4 to 5" },
  { size: "6-7Y", height: "116–122 cm", note: "Age 6 to 7" },
  { size: "8-9Y", height: "128–134 cm", note: "Age 8 to 9" },
  { size: "10-11Y", height: "140–146 cm", note: "Age 10 to 11" },
  { size: "12-13Y", height: "152–158 cm", note: "Age 12 to 13" },
];

export const INFANT_CHART = [
  { size: "0-3M", height: "up to 60 cm", note: "Newborn to 3 months" },
  { size: "3-6M", height: "60–68 cm", note: "3 to 6 months" },
  { size: "6-12M", height: "68–76 cm", note: "6 to 12 months" },
  { size: "12-18M", height: "76–84 cm", note: "12 to 18 months" },
  { size: "18-24M", height: "84–92 cm", note: "18 to 24 months" },
];

export const SAREE_NOTE =
  "Sarees are free size, about 5.5 metres with an 0.8 metre blouse piece. Blouse stitching is not included.";
