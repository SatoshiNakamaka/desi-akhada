// Complete Indian (IFCT-aligned) + Global Staples, Count/Size Portions & Live API Search

export const DAILY_VALUES = {
  kcal: 2000,
  protein: 60,
  carbs: 275,
  fat: 70,
  fiber: 30,
  sugar: 50,
  calcium: 1000,    // mg
  iron: 18,         // mg
  magnesium: 400,   // mg
  phosphorus: 700,  // mg
  potassium: 3500,  // mg
  sodium: 2300,     // mg
  zinc: 11,         // mg
  vitA: 900,        // mcg
  vitC: 90,         // mg
  vitD: 20,         // mcg
  vitB12: 2.4,      // mcg
  folate: 400       // mcg
};

export const MICRO_META = [
  { key: 'calcium', label: 'Calcium', unit: 'mg' },
  { key: 'iron', label: 'Iron', unit: 'mg' },
  { key: 'magnesium', label: 'Magnesium', unit: 'mg' },
  { key: 'phosphorus', label: 'Phosphorus', unit: 'mg' },
  { key: 'potassium', label: 'Potassium', unit: 'mg' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
  { key: 'zinc', label: 'Zinc', unit: 'mg' },
  { key: 'vitA', label: 'Vitamin A', unit: 'µg' },
  { key: 'vitC', label: 'Vitamin C', unit: 'mg' },
  { key: 'vitD', label: 'Vitamin D', unit: 'µg' },
  { key: 'vitB12', label: 'Vitamin B12', unit: 'µg' },
  { key: 'folate', label: 'Folate (B9)', unit: 'µg' }
];

// Per 100g nutritional profiles + realistic Count & Size (Small/Medium/Large) gram weights
export const LOCAL_FOODS = [
  {
    id: 'ind-paneer',
    name: 'Paneer (Cottage Cheese, Fresh)',
    localName: 'Chhena / Paneer',
    category: 'Dairy & Fats',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'cube/block', plural: 'servings', sizes: { Small: 50, Medium: 100, Large: 150 } },
    per100g: { kcal: 265, protein: 18.3, carbs: 3.4, fat: 20.8, fiber: 0, sugar: 2.6, calcium: 480, iron: 0.2, magnesium: 24, phosphorus: 320, potassium: 125, sodium: 22, zinc: 2.7, vitA: 195, vitC: 0, vitD: 0.3, vitB12: 0.8, folate: 18 }
  },
  {
    id: 'ind-soya-chunks',
    name: 'Soya Chunks (Textured Soy Protein, Dry)',
    localName: 'Nutrela / Soya Badi',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 30, Medium: 50, Large: 75 } },
    per100g: { kcal: 345, protein: 52.0, carbs: 33.0, fat: 0.5, fiber: 13.0, sugar: 4.5, calcium: 350, iron: 20.0, magnesium: 290, phosphorus: 680, potassium: 1800, sodium: 15, zinc: 4.8, vitA: 4, vitC: 0, vitD: 0, vitB12: 0, folate: 210 }
  },
  {
    id: 'ind-ragi',
    name: 'Ragi (Finger Millet Flour)',
    localName: 'Nachni / Ragi',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (flour)', plural: 'katoris', sizes: { Small: 40, Medium: 65, Large: 90 } },
    per100g: { kcal: 320, protein: 7.3, carbs: 72.0, fat: 1.3, fiber: 11.5, sugar: 0.6, calcium: 344, iron: 3.9, magnesium: 137, phosphorus: 283, potassium: 408, sodium: 11, zinc: 2.3, vitA: 42, vitC: 0, vitD: 0, vitB12: 0, folate: 18 }
  },
  {
    id: 'ind-ragi-mudde',
    name: 'Ragi Mudde (Cooked Finger Millet Ball)',
    localName: 'Ragi Mudde / Sangati',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'mudde ball', plural: 'mudde balls', sizes: { Small: 150, Medium: 220, Large: 300 } },
    per100g: { kcal: 115, protein: 2.6, carbs: 25.5, fat: 0.5, fiber: 4.1, sugar: 0.2, calcium: 122, iron: 1.4, magnesium: 49, phosphorus: 100, potassium: 145, sodium: 180, zinc: 0.8, vitA: 15, vitC: 0, vitD: 0, vitB12: 0, folate: 6 }
  },
  {
    id: 'ind-jowar-roti',
    name: 'Jowar Roti (Sorghum Flatbread)',
    localName: 'Jolada Rotti',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'roti', plural: 'rotis', sizes: { Small: 45, Medium: 65, Large: 85 } },
    per100g: { kcal: 235, protein: 7.1, carbs: 49.5, fat: 1.4, fiber: 6.8, sugar: 1.1, calcium: 20, iron: 2.9, magnesium: 112, phosphorus: 195, potassium: 245, sodium: 190, zinc: 1.2, vitA: 5, vitC: 0, vitD: 0, vitB12: 0, folate: 14 }
  },
  {
    id: 'ind-bajra-roti',
    name: 'Bajra Roti (Pearl Millet Flatbread)',
    localName: 'Sajje Rotti / Bajra',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'roti', plural: 'rotis', sizes: { Small: 45, Medium: 65, Large: 85 } },
    per100g: { kcal: 252, protein: 8.1, carbs: 47.0, fat: 3.6, fiber: 7.9, sugar: 0.9, calcium: 30, iron: 5.6, magnesium: 96, phosphorus: 210, potassium: 220, sodium: 185, zinc: 2.2, vitA: 12, vitC: 0, vitD: 0, vitB12: 0, folate: 32 }
  },
  {
    id: 'ind-chapati',
    name: 'Whole Wheat Chapati / Roti',
    localName: 'Gehu Roti / Phulka',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'chapati', plural: 'chapatis', sizes: { Small: 30, Medium: 40, Large: 55 } },
    per100g: { kcal: 240, protein: 7.8, carbs: 48.0, fat: 1.7, fiber: 6.5, sugar: 1.4, calcium: 26, iron: 2.7, magnesium: 88, phosphorus: 215, potassium: 235, sodium: 210, zinc: 1.8, vitA: 2, vitC: 0, vitD: 0, vitB12: 0, folate: 26 }
  },
  {
    id: 'ind-dosa',
    name: 'Plain Dosa (Crisp Rice & Lentil Crepe)',
    localName: 'Dose / Dosa',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'dosa', plural: 'dosas', sizes: { Small: 70, Medium: 100, Large: 140 } },
    per100g: { kcal: 168, protein: 3.9, carbs: 29.0, fat: 3.7, fiber: 1.2, sugar: 0.4, calcium: 18, iron: 0.9, magnesium: 22, phosphorus: 64, potassium: 86, sodium: 280, zinc: 0.5, vitA: 4, vitC: 0, vitD: 0, vitB12: 0, folate: 18 }
  },
  {
    id: 'ind-rice-cooked',
    name: 'Steamed White / Basmati Rice (Cooked)',
    localName: 'Chawal / Anna',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori / bowl', plural: 'katoris', sizes: { Small: 100, Medium: 160, Large: 240 } },
    per100g: { kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4, sugar: 0.1, calcium: 10, iron: 0.2, magnesium: 12, phosphorus: 43, potassium: 35, sodium: 1, zinc: 0.5, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 3 }
  },
  {
    id: 'ind-poha',
    name: 'Flattened Rice (Poha, Dry)',
    localName: 'Avalakki / Poha',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 40, Medium: 60, Large: 85 } },
    per100g: { kcal: 346, protein: 6.6, carbs: 77.3, fat: 1.2, fiber: 2.4, sugar: 0.5, calcium: 20, iron: 20.0, magnesium: 52, phosphorus: 165, potassium: 140, sodium: 10, zinc: 1.1, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 12 }
  },
  {
    id: 'ind-moong-dal',
    name: 'Yellow Moong Dal (Split Green Gram, Dry)',
    localName: 'Moong Dal / Hesaru Bele',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 40, Medium: 60, Large: 90 } },
    per100g: { kcal: 348, protein: 24.5, carbs: 59.9, fat: 1.2, fiber: 8.2, sugar: 2.0, calcium: 75, iron: 3.9, magnesium: 135, phosphorus: 380, potassium: 1150, sodium: 16, zinc: 2.8, vitA: 24, vitC: 0, vitD: 0, vitB12: 0, folate: 145 }
  },
  {
    id: 'ind-toor-dal',
    name: 'Toor Dal (Pigeon Pea Split, Dry)',
    localName: 'Arhar / Togari Bele',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 40, Medium: 60, Large: 90 } },
    per100g: { kcal: 335, protein: 22.3, carbs: 57.6, fat: 1.7, fiber: 9.1, sugar: 2.4, calcium: 73, iron: 2.7, magnesium: 133, phosphorus: 304, potassium: 1104, sodium: 28, zinc: 2.6, vitA: 18, vitC: 0, vitD: 0, vitB12: 0, folate: 173 }
  },
  {
    id: 'ind-rajma',
    name: 'Rajma (Red Kidney Beans, Dry)',
    localName: 'Rajma',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 45, Medium: 65, Large: 95 } },
    per100g: { kcal: 333, protein: 22.9, carbs: 60.6, fat: 1.3, fiber: 15.2, sugar: 2.1, calcium: 143, iron: 5.1, magnesium: 140, phosphorus: 407, potassium: 1406, sodium: 24, zinc: 2.8, vitA: 2, vitC: 4.5, vitD: 0, vitB12: 0, folate: 394 }
  },
  {
    id: 'ind-chana',
    name: 'Kabuli Chana (Chickpeas, Dry)',
    localName: 'Chole / Chana',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori (dry)', plural: 'katoris', sizes: { Small: 45, Medium: 65, Large: 95 } },
    per100g: { kcal: 360, protein: 20.5, carbs: 61.0, fat: 6.0, fiber: 12.2, sugar: 4.8, calcium: 57, iron: 4.3, magnesium: 79, phosphorus: 252, potassium: 718, sodium: 24, zinc: 2.8, vitA: 3, vitC: 4.0, vitD: 0, vitB12: 0, folate: 557 }
  },
  {
    id: 'ind-sattu',
    name: 'Chana Sattu (Roasted Bengal Gram Flour)',
    localName: 'Akhada Sattu',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'scoop / tbsp', plural: 'scoops', sizes: { Small: 20, Medium: 35, Large: 50 } },
    per100g: { kcal: 376, protein: 22.4, carbs: 58.2, fat: 5.3, fiber: 11.4, sugar: 2.8, calcium: 62, iron: 5.8, magnesium: 118, phosphorus: 310, potassium: 820, sodium: 22, zinc: 3.1, vitA: 8, vitC: 0, vitD: 0, vitB12: 0, folate: 190 }
  },
  {
    id: 'ind-sprouted-moong',
    name: 'Sprouted Green Moong',
    localName: 'Ankurit Moong',
    category: 'Protein',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori', plural: 'katoris', sizes: { Small: 60, Medium: 100, Large: 150 } },
    per100g: { kcal: 30, protein: 3.0, carbs: 5.9, fat: 0.2, fiber: 1.8, sugar: 4.1, calcium: 13, iron: 0.9, magnesium: 21, phosphorus: 54, potassium: 149, sodium: 6, zinc: 0.4, vitA: 2, vitC: 13.2, vitD: 0, vitB12: 0, folate: 61 }
  },
  {
    id: 'ind-buffalo-milk',
    name: 'Buffalo Milk (Whole)',
    localName: 'Bhains Ka Doodh',
    category: 'Dairy & Fats',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'glass', plural: 'glasses', sizes: { Small: 150, Medium: 250, Large: 350 } },
    per100g: { kcal: 107, protein: 4.3, carbs: 5.2, fat: 7.5, fiber: 0, sugar: 5.2, calcium: 195, iron: 0.2, magnesium: 31, phosphorus: 117, potassium: 178, sodium: 52, zinc: 0.5, vitA: 69, vitC: 2.2, vitD: 0.1, vitB12: 0.4, folate: 6 }
  },
  {
    id: 'ind-cow-milk',
    name: 'Cow Milk (Whole)',
    localName: 'Gai Ka Doodh',
    category: 'Dairy & Fats',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'glass', plural: 'glasses', sizes: { Small: 150, Medium: 250, Large: 350 } },
    per100g: { kcal: 67, protein: 3.3, carbs: 4.8, fat: 3.7, fiber: 0, sugar: 4.8, calcium: 120, iron: 0.1, magnesium: 12, phosphorus: 93, potassium: 150, sodium: 44, zinc: 0.4, vitA: 46, vitC: 1.0, vitD: 0.1, vitB12: 0.45, folate: 5 }
  },
  {
    id: 'ind-curd',
    name: 'Curd / Plain Yogurt (Dahi)',
    localName: 'Dahi / Mosaru',
    category: 'Dairy & Fats',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori', plural: 'katoris', sizes: { Small: 100, Medium: 150, Large: 225 } },
    per100g: { kcal: 60, protein: 3.5, carbs: 4.7, fat: 3.3, fiber: 0, sugar: 4.7, calcium: 149, iron: 0.1, magnesium: 14, phosphorus: 95, potassium: 155, sodium: 46, zinc: 0.6, vitA: 32, vitC: 0.8, vitD: 0.1, vitB12: 0.4, folate: 7 }
  },
  {
    id: 'ind-ghee',
    name: 'Desi Cow Ghee (Clarified Butter)',
    localName: 'Shuddh Ghee',
    category: 'Dairy & Fats',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'spoon', plural: 'spoons', sizes: { Small: 5, Medium: 10, Large: 15 } },
    per100g: { kcal: 900, protein: 0, carbs: 0, fat: 99.8, fiber: 0, sugar: 0, calcium: 4, iron: 0, magnesium: 0, phosphorus: 3, potassium: 5, sodium: 2, zinc: 0, vitA: 840, vitC: 0, vitD: 1.8, vitB12: 0.1, folate: 0 }
  },
  {
    id: 'ind-makhana',
    name: 'Makhana (Fox Nuts / Lotus Seeds, Roasted)',
    localName: 'Phool Makhana',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori', plural: 'katoris', sizes: { Small: 20, Medium: 35, Large: 50 } },
    per100g: { kcal: 347, protein: 9.7, carbs: 76.9, fat: 0.1, fiber: 14.5, sugar: 0, calcium: 60, iron: 1.4, magnesium: 210, phosphorus: 200, potassium: 500, sodium: 5, zinc: 1.2, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 15 }
  },
  {
    id: 'ind-idli',
    name: 'Steamed Rice & Urad Idli',
    localName: 'Idli',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'idli', plural: 'idlis', sizes: { Small: 35, Medium: 50, Large: 65 } },
    per100g: { kcal: 146, protein: 4.6, carbs: 29.8, fat: 0.6, fiber: 1.6, sugar: 0.4, calcium: 24, iron: 1.1, magnesium: 28, phosphorus: 76, potassium: 98, sodium: 260, zinc: 0.6, vitA: 2, vitC: 0, vitD: 0, vitB12: 0, folate: 22 }
  },
  {
    id: 'ind-onion',
    name: 'Red / Yellow Onion (Raw)',
    localName: 'Pyaz / Eerulli',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'onion', plural: 'onions', sizes: { Small: 70, Medium: 110, Large: 150 } },
    per100g: { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fiber: 1.7, sugar: 4.2, calcium: 23, iron: 0.2, magnesium: 10, phosphorus: 29, potassium: 146, sodium: 4, zinc: 0.2, vitA: 0, vitC: 7.4, vitD: 0, vitB12: 0, folate: 19 }
  },
  {
    id: 'ind-tomato',
    name: 'Tomato (Fresh Ripe)',
    localName: 'Tamatar',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'tomato', plural: 'tomatoes', sizes: { Small: 75, Medium: 120, Large: 180 } },
    per100g: { kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, sugar: 2.6, calcium: 10, iron: 0.3, magnesium: 11, phosphorus: 24, potassium: 237, sodium: 5, zinc: 0.2, vitA: 42, vitC: 13.7, vitD: 0, vitB12: 0, folate: 15 }
  },
  {
    id: 'ind-potato',
    name: 'Potato (Boiled / Raw)',
    localName: 'Aloo / Batate',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'potato', plural: 'potatoes', sizes: { Small: 100, Medium: 170, Large: 250 } },
    per100g: { kcal: 77, protein: 2.0, carbs: 17.5, fat: 0.1, fiber: 2.2, sugar: 0.8, calcium: 12, iron: 0.8, magnesium: 23, phosphorus: 57, potassium: 421, sodium: 6, zinc: 0.3, vitA: 0, vitC: 19.7, vitD: 0, vitB12: 0, folate: 16 }
  },
  {
    id: 'ind-palak',
    name: 'Spinach (Palak, Raw)',
    localName: 'Palak',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'bunch / cup', plural: 'cups', sizes: { Small: 50, Medium: 100, Large: 160 } },
    per100g: { kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sugar: 0.4, calcium: 99, iron: 2.7, magnesium: 79, phosphorus: 49, potassium: 558, sodium: 79, zinc: 0.5, vitA: 469, vitC: 28.1, vitD: 0, vitB12: 0, folate: 194 }
  },
  {
    id: 'ind-bhindi',
    name: 'Okra / Ladyfinger (Bhindi)',
    localName: 'Bhindi / Bendekayi',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'katori', plural: 'katoris', sizes: { Small: 65, Medium: 100, Large: 150 } },
    per100g: { kcal: 33, protein: 1.9, carbs: 7.5, fat: 0.2, fiber: 3.2, sugar: 1.5, calcium: 82, iron: 0.6, magnesium: 57, phosphorus: 61, potassium: 299, sodium: 7, zinc: 0.6, vitA: 36, vitC: 23.0, vitD: 0, vitB12: 0, folate: 60 }
  },
  {
    id: 'ind-jaggery',
    name: 'Organic Cane Jaggery (Gud)',
    localName: 'Gud / Bella',
    category: 'Grains & Millets',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'piece', plural: 'pieces', sizes: { Small: 10, Medium: 20, Large: 35 } },
    per100g: { kcal: 383, protein: 0.4, carbs: 95.0, fat: 0.1, fiber: 0, sugar: 89.0, calcium: 80, iron: 11.0, magnesium: 75, phosphorus: 40, potassium: 1050, sodium: 30, zinc: 0.4, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0 }
  },
  {
    id: 'ind-coconut-water',
    name: 'Tender Coconut Water',
    localName: 'Nariyal Pani',
    category: 'Fruits & Veg',
    origin: 'India',
    source: 'IFCT India',
    portions: { unit: 'coconut / glass', plural: 'glasses', sizes: { Small: 200, Medium: 300, Large: 420 } },
    per100g: { kcal: 19, protein: 0.7, carbs: 3.7, fat: 0.2, fiber: 1.1, sugar: 2.6, calcium: 24, iron: 0.3, magnesium: 25, phosphorus: 20, potassium: 250, sodium: 105, zinc: 0.1, vitA: 0, vitC: 2.4, vitD: 0, vitB12: 0, folate: 3 }
  },
  {
    id: 'glb-oats',
    name: 'Rolled Oats (Dry)',
    localName: 'Jai / Oats',
    category: 'Grains & Millets',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'cup / katori', plural: 'cups', sizes: { Small: 40, Medium: 60, Large: 90 } },
    per100g: { kcal: 379, protein: 13.2, carbs: 67.7, fat: 6.5, fiber: 10.1, sugar: 0.9, calcium: 52, iron: 4.3, magnesium: 138, phosphorus: 410, potassium: 362, sodium: 6, zinc: 3.6, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 32 }
  },
  {
    id: 'glb-whey',
    name: 'Whey Protein Concentrate (Standard)',
    localName: 'Whey Protein',
    category: 'Protein',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'scoop', plural: 'scoops', sizes: { Small: 25, Medium: 33, Large: 42 } },
    per100g: { kcal: 380, protein: 76.0, carbs: 8.5, fat: 4.5, fiber: 0, sugar: 5.0, calcium: 420, iron: 0.8, magnesium: 65, phosphorus: 340, potassium: 480, sodium: 240, zinc: 1.4, vitA: 15, vitC: 0, vitD: 0, vitB12: 2.1, folate: 12 }
  },
  {
    id: 'glb-chicken-breast',
    name: 'Chicken Breast (Skinless, Raw)',
    localName: 'Murgh Seena',
    category: 'Protein',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'breast fillet', plural: 'fillets', sizes: { Small: 120, Medium: 175, Large: 240 } },
    per100g: { kcal: 120, protein: 22.5, carbs: 0, fat: 2.6, fiber: 0, sugar: 0, calcium: 5, iron: 0.4, magnesium: 28, phosphorus: 213, potassium: 334, sodium: 45, zinc: 0.7, vitA: 9, vitC: 0, vitD: 0.1, vitB12: 0.3, folate: 9 }
  },
  {
    id: 'glb-egg-whole',
    name: 'Whole Chicken Egg (Raw / Boiled)',
    localName: 'Anda',
    category: 'Protein',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'egg', plural: 'eggs', sizes: { Small: 42, Medium: 50, Large: 58 } },
    per100g: { kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5, fiber: 0, sugar: 0.4, calcium: 56, iron: 1.8, magnesium: 12, phosphorus: 198, potassium: 138, sodium: 142, zinc: 1.3, vitA: 160, vitC: 0, vitD: 2.0, vitB12: 0.9, folate: 47 }
  },
  {
    id: 'glb-egg-white',
    name: 'Egg White (Albumen)',
    localName: 'Ande Ki Safedi',
    category: 'Protein',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'egg white', plural: 'egg whites', sizes: { Small: 28, Medium: 33, Large: 40 } },
    per100g: { kcal: 52, protein: 10.9, carbs: 0.7, fat: 0.2, fiber: 0, sugar: 0.7, calcium: 7, iron: 0.1, magnesium: 11, phosphorus: 15, potassium: 163, sodium: 166, zinc: 0.03, vitA: 0, vitC: 0, vitD: 0, vitB12: 0.1, folate: 4 }
  },
  {
    id: 'glb-almonds',
    name: 'Almonds (Raw)',
    localName: 'Badam',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'almond', plural: 'almonds', sizes: { Small: 1.0, Medium: 1.2, Large: 1.5 } },
    per100g: { kcal: 579, protein: 21.2, carbs: 21.6, fat: 49.9, fiber: 12.5, sugar: 4.4, calcium: 269, iron: 3.7, magnesium: 270, phosphorus: 481, potassium: 733, sodium: 1, zinc: 3.1, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 44 }
  },
  {
    id: 'glb-walnuts',
    name: 'Walnuts (Halves)',
    localName: 'Akhrot',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'half', plural: 'halves', sizes: { Small: 2.0, Medium: 2.8, Large: 3.8 } },
    per100g: { kcal: 654, protein: 15.2, carbs: 13.7, fat: 65.2, fiber: 6.7, sugar: 2.6, calcium: 98, iron: 2.9, magnesium: 158, phosphorus: 346, potassium: 441, sodium: 2, zinc: 3.1, vitA: 1, vitC: 1.3, vitD: 0, vitB12: 0, folate: 98 }
  },
  {
    id: 'glb-peanuts',
    name: 'Peanuts (Raw / Dry Roasted)',
    localName: 'Moongphali / Shenga',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'handful', plural: 'handfuls', sizes: { Small: 20, Medium: 30, Large: 45 } },
    per100g: { kcal: 567, protein: 25.8, carbs: 16.1, fat: 49.2, fiber: 8.5, sugar: 4.7, calcium: 92, iron: 4.6, magnesium: 168, phosphorus: 376, potassium: 705, sodium: 18, zinc: 3.3, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 240 }
  },
  {
    id: 'glb-chia',
    name: 'Chia Seeds',
    localName: 'Chia Beej',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'tbsp', plural: 'tbsp', sizes: { Small: 8, Medium: 12, Large: 16 } },
    per100g: { kcal: 486, protein: 16.5, carbs: 42.1, fat: 30.7, fiber: 34.4, sugar: 0, calcium: 631, iron: 7.7, magnesium: 335, phosphorus: 860, potassium: 407, sodium: 16, zinc: 4.6, vitA: 5, vitC: 1.6, vitD: 0, vitB12: 0, folate: 49 }
  },
  {
    id: 'glb-pumpkin-seeds',
    name: 'Pumpkin Seeds (Pepitas)',
    localName: 'Kaddu Ke Beej',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'tbsp', plural: 'tbsp', sizes: { Small: 10, Medium: 15, Large: 22 } },
    per100g: { kcal: 559, protein: 30.2, carbs: 10.7, fat: 49.0, fiber: 6.0, sugar: 1.4, calcium: 46, iron: 8.8, magnesium: 592, phosphorus: 1233, potassium: 809, sodium: 7, zinc: 7.8, vitA: 1, vitC: 1.9, vitD: 0, vitB12: 0, folate: 58 }
  },
  {
    id: 'glb-banana',
    name: 'Banana (Ripe)',
    localName: 'Kela / Balehannu',
    category: 'Fruits & Veg',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'banana', plural: 'bananas', sizes: { Small: 90, Medium: 118, Large: 140 } },
    per100g: { kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6, sugar: 12.2, calcium: 5, iron: 0.3, magnesium: 27, phosphorus: 22, potassium: 358, sodium: 1, zinc: 0.2, vitA: 3, vitC: 8.7, vitD: 0, vitB12: 0, folate: 20 }
  },
  {
    id: 'glb-apple',
    name: 'Apple (Fresh with Skin)',
    localName: 'Seb',
    category: 'Fruits & Veg',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'apple', plural: 'apples', sizes: { Small: 140, Medium: 182, Large: 225 } },
    per100g: { kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2, fiber: 2.4, sugar: 10.4, calcium: 6, iron: 0.1, magnesium: 5, phosphorus: 11, potassium: 107, sodium: 1, zinc: 0.04, vitA: 3, vitC: 4.6, vitD: 0, vitB12: 0, folate: 3 }
  },
  {
    id: 'glb-sweet-potato',
    name: 'Sweet Potato (Boiled / Baked)',
    localName: 'Shakarkandi / Genasu',
    category: 'Fruits & Veg',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'sweet potato', plural: 'sweet potatoes', sizes: { Small: 90, Medium: 130, Large: 200 } },
    per100g: { kcal: 86, protein: 1.6, carbs: 20.1, fat: 0.1, fiber: 3.0, sugar: 4.2, calcium: 30, iron: 0.6, magnesium: 25, phosphorus: 47, potassium: 337, sodium: 55, zinc: 0.3, vitA: 709, vitC: 2.4, vitD: 0, vitB12: 0, folate: 11 }
  },
  {
    id: 'glb-avocado',
    name: 'Avocado (Raw, Edible Flesh)',
    localName: 'Makhan Phal',
    category: 'Fruits & Veg',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'avocado', plural: 'avocados', sizes: { Small: 100, Medium: 150, Large: 200 } },
    per100g: { kcal: 160, protein: 2.0, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7, calcium: 12, iron: 0.6, magnesium: 29, phosphorus: 52, potassium: 485, sodium: 7, zinc: 0.6, vitA: 7, vitC: 10.0, vitD: 0, vitB12: 0, folate: 81 }
  },
  {
    id: 'glb-salmon',
    name: 'Atlantic Salmon (Raw)',
    localName: 'Rawas / Salmon',
    category: 'Protein',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'fillet', plural: 'fillets', sizes: { Small: 115, Medium: 170, Large: 230 } },
    per100g: { kcal: 208, protein: 20.4, carbs: 0, fat: 13.4, fiber: 0, sugar: 0, calcium: 9, iron: 0.3, magnesium: 27, phosphorus: 240, potassium: 363, sodium: 59, zinc: 0.4, vitA: 58, vitC: 0, vitD: 11.0, vitB12: 3.2, folate: 26 }
  },
  {
    id: 'glb-quinoa',
    name: 'Quinoa (Uncooked)',
    localName: 'Quinoa',
    category: 'Grains & Millets',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'cup (dry)', plural: 'cups', sizes: { Small: 45, Medium: 85, Large: 130 } },
    per100g: { kcal: 368, protein: 14.1, carbs: 64.2, fat: 6.1, fiber: 7.0, sugar: 0, calcium: 47, iron: 4.6, magnesium: 197, phosphorus: 457, potassium: 563, sodium: 5, zinc: 3.1, vitA: 1, vitC: 0, vitD: 0, vitB12: 0, folate: 184 }
  },
  {
    id: 'glb-greek-yogurt',
    name: 'Greek Yogurt (Plain, Low-Fat)',
    localName: 'Hung Curd / Chakka',
    category: 'Dairy & Fats',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'cup / katori', plural: 'cups', sizes: { Small: 100, Medium: 150, Large: 225 } },
    per100g: { kcal: 73, protein: 9.9, carbs: 3.9, fat: 1.9, fiber: 0, sugar: 3.6, calcium: 115, iron: 0.1, magnesium: 11, phosphorus: 137, potassium: 141, sodium: 34, zinc: 0.6, vitA: 90, vitC: 0.8, vitD: 0, vitB12: 0.5, folate: 12 }
  },
  {
    id: 'glb-broccoli',
    name: 'Broccoli (Raw)',
    localName: 'Hari Gobhi',
    category: 'Fruits & Veg',
    origin: 'Global',
    source: 'USDA / Global',
    portions: { unit: 'cup florets', plural: 'cups', sizes: { Small: 65, Medium: 90, Large: 140 } },
    per100g: { kcal: 34, protein: 2.8, carbs: 6.6, fat: 0.4, fiber: 2.6, sugar: 1.7, calcium: 47, iron: 0.7, magnesium: 21, phosphorus: 66, potassium: 316, sodium: 33, zinc: 0.4, vitA: 31, vitC: 89.2, vitD: 0, vitB12: 0, folate: 63 }
  }
];

const remoteCache = new Map();

export function emptyNutrients() {
  return {
    kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0,
    calcium: 0, iron: 0, magnesium: 0, phosphorus: 0, potassium: 0,
    sodium: 0, zinc: 0, vitA: 0, vitC: 0, vitD: 0, vitB12: 0, folate: 0
  };
}

// Always returns a valid Count + Small/Medium/Large config (including for live API or saved foods)
export function getPortionConfig(food) {
  if (food?.portions?.sizes) return food.portions;

  if (food?.defaultBatchGrams) {
    const base = food.defaultBatchGrams;
    return {
      unit: 'serving',
      plural: 'servings',
      sizes: {
        Small: Math.max(10, Math.round(base * 0.65)),
        Medium: Math.round(base),
        Large: Math.round(base * 1.4)
      }
    };
  }

  const name = (food?.name || '').toLowerCase();
  if (/roti|chapati|paratha|naan|tortilla|dosa|idli|slice|bread/.test(name)) {
    return { unit: 'piece', plural: 'pieces', sizes: { Small: 35, Medium: 55, Large: 80 } };
  }
  if (/egg/.test(name)) {
    return { unit: 'egg', plural: 'eggs', sizes: { Small: 42, Medium: 50, Large: 58 } };
  }
  if (/milk|juice|lassi|shake|water|tea|coffee/.test(name)) {
    return { unit: 'glass', plural: 'glasses', sizes: { Small: 150, Medium: 250, Large: 350 } };
  }
  if (/oil|ghee|butter|honey|peanut butter|sauce/.test(name)) {
    return { unit: 'tbsp', plural: 'tbsp', sizes: { Small: 7, Medium: 14, Large: 21 } };
  }
  if (/apple|orange|mango|onion|tomato|potato|banana|pear|peach/.test(name)) {
    return { unit: 'piece', plural: 'pieces', sizes: { Small: 90, Medium: 140, Large: 195 } };
  }
  return { unit: 'serving / katori', plural: 'servings', sizes: { Small: 60, Medium: 100, Large: 160 } };
}

export function scaleNutrients(per100g, grams) {
  const factor = (Number(grams) || 0) / 100;
  const out = {};
  for (const key of Object.keys(DAILY_VALUES)) {
    out[key] = (per100g[key] || 0) * factor;
  }
  return out;
}

export function sumNutrients(itemsWithGrams) {
  const total = emptyNutrients();
  for (const item of itemsWithGrams) {
    const scaled = scaleNutrients(item.food.per100g, item.grams);
    for (const key of Object.keys(total)) {
      total[key] += scaled[key];
    }
  }
  return total;
}

// Converts an AI camera detected item (with absolute portion macros) into our unified per-100g food object
export function normalizeScannedItem(raw, idx) {
  const grams = Math.max(1, Number(raw.grams) || 100);
  const per100g = emptyNutrients();
  for (const key of Object.keys(DAILY_VALUES)) {
    const val = Number(raw[key]) || 0;
    per100g[key] = (val / grams) * 100;
  }
  if (!per100g.kcal) {
    per100g.kcal = per100g.protein * 4 + per100g.carbs * 4 + per100g.fat * 9;
  }

  return {
    food: {
      id: `scan-${Date.now()}-${idx}`,
      name: raw.name || `Detected Item ${idx + 1}`,
      localName: raw.estimatedCount || `${Math.round(grams)}g estimated`,
      category: 'AI Scanned',
      origin: 'India',
      source: 'AI Camera Scan',
      per100g
    },
    grams: Math.round(grams),
    estimatedCount: raw.estimatedCount || `${Math.round(grams)}g`
  };
}

function parseUsdaFood(item) {
  const n = emptyNutrients();
  const list = item.foodNutrients || [];
  for (const fn of list) {
    const id = fn.nutrientId;
    const val = Number(fn.value) || 0;
    if (id === 1008) n.kcal = val;
    else if (id === 1003) n.protein = val;
    else if (id === 1005) n.carbs = val;
    else if (id === 1004) n.fat = val;
    else if (id === 1079) n.fiber = val;
    else if (id === 2000) n.sugar = val;
    else if (id === 1087) n.calcium = val;
    else if (id === 1089) n.iron = val;
    else if (id === 1090) n.magnesium = val;
    else if (id === 1091) n.phosphorus = val;
    else if (id === 1092) n.potassium = val;
    else if (id === 1093) n.sodium = val;
    else if (id === 1095) n.zinc = val;
    else if (id === 1106) n.vitA = val;
    else if (id === 1162) n.vitC = val;
    else if (id === 1114) n.vitD = val;
    else if (id === 1178) n.vitB12 = val;
    else if (id === 1177) n.folate = val;
  }
  if (!n.kcal) {
    n.kcal = Math.round(n.protein * 4 + n.carbs * 4 + n.fat * 9);
  }
  return {
    id: `usda-${item.fdcId}`,
    name: toTitleCase(item.description || 'Food Item'),
    localName: item.brandOwner ? item.brandOwner : 'Global Database',
    category: 'Global / Live API',
    origin: 'Global',
    source: 'USDA Global',
    per100g: n
  };
}

function parseOffFood(p) {
  const nu = p.nutriments || {};
  const n = emptyNutrients();
  n.kcal = Number(nu['energy-kcal_100g']) || 0;
  n.protein = Number(nu.proteins_100g) || 0;
  n.carbs = Number(nu.carbohydrates_100g) || 0;
  n.fat = Number(nu.fat_100g) || 0;
  n.fiber = Number(nu.fiber_100g) || 0;
  n.sugar = Number(nu.sugars_100g) || 0;
  n.calcium = (Number(nu.calcium_100g) || 0) * 1000;
  n.iron = (Number(nu.iron_100g) || 0) * 1000;
  n.magnesium = (Number(nu.magnesium_100g) || 0) * 1000;
  n.phosphorus = (Number(nu.phosphorus_100g) || 0) * 1000;
  n.potassium = (Number(nu.potassium_100g) || 0) * 1000;
  n.sodium = (Number(nu.sodium_100g) || 0) * 1000;
  n.zinc = (Number(nu.zinc_100g) || 0) * 1000;
  n.vitA = (Number(nu['vitamin-a_100g']) || 0) * 1_000_000;
  n.vitC = (Number(nu['vitamin-c_100g']) || 0) * 1000;
  n.vitD = (Number(nu['vitamin-d_100g']) || 0) * 1_000_000;
  n.vitB12 = (Number(nu['vitamin-b12_100g']) || 0) * 1_000_000;
  n.folate = (Number(nu['vitamin-b9_100g']) || 0) * 1_000_000;

  if (!n.kcal && (n.protein || n.carbs || n.fat)) {
    n.kcal = Math.round(n.protein * 4 + n.carbs * 4 + n.fat * 9);
  }

  const isIndia = Array.isArray(p.countries_tags) && p.countries_tags.some((t) => t.includes('india'));
  return {
    id: `off-${p.code || Math.random().toString(36).slice(2, 9)}`,
    name: p.product_name.trim(),
    localName: p.brands ? p.brands.split(',')[0].trim() : isIndia ? 'India Catalog' : 'World Catalog',
    category: 'Global / Live API',
    origin: isIndia ? 'India' : 'Global',
    source: isIndia ? 'OpenFoodFacts IN' : 'OpenFoodFacts',
    per100g: n
  };
}

function toTitleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function searchRemoteFoods(query, signal) {
  const clean = query.trim().toLowerCase();
  if (clean.length < 2) return [];
  if (remoteCache.has(clean)) return remoteCache.get(clean);

  const usdaUrl = `[https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&pageSize=10&query=$](https://api.nal.usda.gov/fdc/v1/foods/search?api_key=DEMO_KEY&pageSize=10&query=$){encodeURIComponent(clean)}`;
  const offUrl = `[https://world.openfoodfacts.org/cgi/search.pl?search_terms=$](https://world.openfoodfacts.org/cgi/search.pl?search_terms=$){encodeURIComponent(clean)}&search_simple=1&action=process&json=1&page_size=10&fields=code,product_name,brands,countries_tags,nutriments`;

  const [usdaRes, offRes] = await Promise.allSettled([
    fetch(usdaUrl, { signal }).then((r) => (r.ok ? r.json() : null)),
    fetch(offUrl, { signal }).then((r) => (r.ok ? r.json() : null))
  ]);

  const combined = [];
  const seen = new Set();

  if (usdaRes.status === 'fulfilled' && Array.isArray(usdaRes.value?.foods)) {
    for (const f of usdaRes.value.foods) {
      const parsed = parseUsdaFood(f);
      const key = parsed.name.toLowerCase().slice(0, 32);
      if (!seen.has(key) && (parsed.per100g.kcal > 0 || parsed.per100g.protein > 0)) {
        seen.add(key);
        combined.push(parsed);
      }
    }
  }

  if (offRes.status === 'fulfilled' && Array.isArray(offRes.value?.products)) {
    for (const p of offRes.value.products) {
      if (!p?.product_name) continue;
      const parsed = parseOffFood(p);
      const key = parsed.name.toLowerCase().slice(0, 32);
      if (!seen.has(key) && (parsed.per100g.kcal > 0 || parsed.per100g.protein > 0)) {
        seen.add(key);
        combined.push(parsed);
      }
    }
  }

  remoteCache.set(clean, combined);
  return combined;
}
