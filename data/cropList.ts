
export interface GenericCrop {
    name: string;
    defaultSpacing: number; // inches
    category: 'Vegetable' | 'Fruit' | 'Herb' | 'Flower' | 'Grain';
    family?: string;
    seedDepth?: string;
    plantHeight?: string;
    daysToMaturity?: string;
    shelfLifeYears?: number;
}

// Shelf Life Logic Helper applied to data
// 1 Year: Onions, Parsnips, Parsley, Spinach.
// 2-3 Years: Corn, Beans, Peas, Carrots, Squash.
// 4-5 Years: Tomatoes, Peppers, Cucumbers, Lettuce, Basil, Brassicas.

export const GENERIC_CROPS: GenericCrop[] = [
    // --- Solanaceae (Nightshades) ---
    { name: 'Tomato (Slicer)', defaultSpacing: 24, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '4-8 ft', daysToMaturity: '75-90', shelfLifeYears: 4 },
    { name: 'Tomato (Cherry)', defaultSpacing: 24, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '4-8 ft', daysToMaturity: '60-70', shelfLifeYears: 4 },
    { name: 'Tomato (Paste)', defaultSpacing: 24, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '3-5 ft', daysToMaturity: '70-85', shelfLifeYears: 4 },
    { name: 'Bell Pepper', defaultSpacing: 12, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '24-36"', daysToMaturity: '70-85', shelfLifeYears: 4 },
    { name: 'Hot Pepper', defaultSpacing: 12, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '24-36"', daysToMaturity: '80-100', shelfLifeYears: 4 },
    { name: 'Eggplant', defaultSpacing: 18, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '24-48"', daysToMaturity: '70-85', shelfLifeYears: 4 },
    { name: 'Potato', defaultSpacing: 12, category: 'Vegetable', family: 'Solanaceae', seedDepth: '4-6"', plantHeight: '24-36"', daysToMaturity: '90-120', shelfLifeYears: 1 }, 
    { name: 'Tomatillo', defaultSpacing: 24, category: 'Vegetable', family: 'Solanaceae', seedDepth: '1/4"', plantHeight: '3-4 ft', daysToMaturity: '75-90', shelfLifeYears: 4 },

    // --- Brassicas ---
    { name: 'Broccoli', defaultSpacing: 18, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/2"', plantHeight: '18-30"', daysToMaturity: '55-70', shelfLifeYears: 4 },
    { name: 'Cauliflower', defaultSpacing: 18, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/2"', plantHeight: '18-30"', daysToMaturity: '60-80', shelfLifeYears: 4 },
    { name: 'Cabbage', defaultSpacing: 12, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/2"', plantHeight: '12-18"', daysToMaturity: '70-100', shelfLifeYears: 4 },
    { name: 'Kale', defaultSpacing: 12, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '18-30"', daysToMaturity: '50-65', shelfLifeYears: 4 },
    { name: 'Radish', defaultSpacing: 3, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/2"', plantHeight: '6-12"', daysToMaturity: '25-30', shelfLifeYears: 5 },
    { name: 'Arugula', defaultSpacing: 6, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '40', shelfLifeYears: 3 },
    { name: 'Brussels Sprouts', defaultSpacing: 18, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '24-36"', daysToMaturity: '90-110', shelfLifeYears: 4 },
    { name: 'Kohlrabi', defaultSpacing: 6, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '55', shelfLifeYears: 4 },
    { name: 'Turnip', defaultSpacing: 4, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '40-60', shelfLifeYears: 5 },
    { name: 'Bok Choy', defaultSpacing: 6, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '45', shelfLifeYears: 4 },
    { name: 'Collard Greens', defaultSpacing: 12, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '18-24"', daysToMaturity: '60-80', shelfLifeYears: 4 },
    { name: 'Mustard Greens', defaultSpacing: 6, category: 'Vegetable', family: 'Brassicaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '40-50', shelfLifeYears: 4 },

    // --- Legumes ---
    { name: 'Bush Bean', defaultSpacing: 4, category: 'Vegetable', family: 'Fabaceae', seedDepth: '1"', plantHeight: '18-24"', daysToMaturity: '50-60', shelfLifeYears: 3 },
    { name: 'Pole Bean', defaultSpacing: 6, category: 'Vegetable', family: 'Fabaceae', seedDepth: '1"', plantHeight: '6-10 ft', daysToMaturity: '60-70', shelfLifeYears: 3 },
    { name: 'Pea', defaultSpacing: 4, category: 'Vegetable', family: 'Fabaceae', seedDepth: '1"', plantHeight: '3-6 ft', daysToMaturity: '60-70', shelfLifeYears: 3 },
    { name: 'Lima Bean', defaultSpacing: 6, category: 'Vegetable', family: 'Fabaceae', seedDepth: '1"', plantHeight: '18-24"', daysToMaturity: '65-80', shelfLifeYears: 3 },
    { name: 'Soybean', defaultSpacing: 6, category: 'Vegetable', family: 'Fabaceae', seedDepth: '1"', plantHeight: '24-36"', daysToMaturity: '75-90', shelfLifeYears: 3 },

    // --- Cucurbits ---
    { name: 'Cucumber', defaultSpacing: 12, category: 'Vegetable', family: 'Cucurbitaceae', seedDepth: '1/2"', plantHeight: 'Vine', daysToMaturity: '55-65', shelfLifeYears: 5 },
    { name: 'Zucchini', defaultSpacing: 24, category: 'Vegetable', family: 'Cucurbitaceae', seedDepth: '1"', plantHeight: '24-36"', daysToMaturity: '50-60', shelfLifeYears: 4 },
    { name: 'Winter Squash', defaultSpacing: 24, category: 'Vegetable', family: 'Cucurbitaceae', seedDepth: '1"', plantHeight: 'Vine', daysToMaturity: '90-110', shelfLifeYears: 4 },
    { name: 'Pumpkin', defaultSpacing: 24, category: 'Vegetable', family: 'Cucurbitaceae', seedDepth: '1"', plantHeight: 'Vine', daysToMaturity: '100-120', shelfLifeYears: 4 },
    { name: 'Melon', defaultSpacing: 24, category: 'Fruit', family: 'Cucurbitaceae', seedDepth: '1/2"', plantHeight: 'Vine', daysToMaturity: '80-90', shelfLifeYears: 5 },
    { name: 'Watermelon', defaultSpacing: 24, category: 'Fruit', family: 'Cucurbitaceae', seedDepth: '1"', plantHeight: 'Vine', daysToMaturity: '80-100', shelfLifeYears: 5 },
    { name: 'Luffa', defaultSpacing: 12, category: 'Vegetable', family: 'Cucurbitaceae', seedDepth: '1"', plantHeight: 'Vine', daysToMaturity: '110-150', shelfLifeYears: 4 },

    // --- Roots & Alliums ---
    { name: 'Carrot', defaultSpacing: 3, category: 'Vegetable', family: 'Apiaceae', seedDepth: '1/4"', plantHeight: '12"', daysToMaturity: '70-80', shelfLifeYears: 3 },
    { name: 'Beet', defaultSpacing: 4, category: 'Vegetable', family: 'Amaranthaceae', seedDepth: '1/2"', plantHeight: '12"', daysToMaturity: '55-65', shelfLifeYears: 4 },
    { name: 'Onion', defaultSpacing: 4, category: 'Vegetable', family: 'Amaryllidaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '100-120', shelfLifeYears: 1 },
    { name: 'Garlic', defaultSpacing: 6, category: 'Vegetable', family: 'Amaryllidaceae', seedDepth: '2"', plantHeight: '18-24"', daysToMaturity: '240', shelfLifeYears: 1 },
    { name: 'Spinach', defaultSpacing: 4, category: 'Vegetable', family: 'Amaranthaceae', seedDepth: '1/2"', plantHeight: '8-12"', daysToMaturity: '40-50', shelfLifeYears: 2 },
    { name: 'Parsnip', defaultSpacing: 3, category: 'Vegetable', family: 'Apiaceae', seedDepth: '1/2"', plantHeight: '18-24"', daysToMaturity: '100-120', shelfLifeYears: 1 },
    { name: 'Leek', defaultSpacing: 6, category: 'Vegetable', family: 'Amaryllidaceae', seedDepth: '1/4"', plantHeight: '18-24"', daysToMaturity: '100-120', shelfLifeYears: 2 },
    { name: 'Shallot', defaultSpacing: 6, category: 'Vegetable', family: 'Amaryllidaceae', seedDepth: '1"', plantHeight: '12-18"', daysToMaturity: '90-120', shelfLifeYears: 1 },
    { name: 'Scallion', defaultSpacing: 2, category: 'Vegetable', family: 'Amaryllidaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '60', shelfLifeYears: 1 },

    // --- Other Veggies ---
    { name: 'Lettuce', defaultSpacing: 8, category: 'Vegetable', family: 'Asteraceae', seedDepth: '1/8"', plantHeight: '6-12"', daysToMaturity: '45-60', shelfLifeYears: 5 },
    { name: 'Corn', defaultSpacing: 12, category: 'Vegetable', family: 'Poaceae', seedDepth: '1"', plantHeight: '6-8 ft', daysToMaturity: '70-90', shelfLifeYears: 2 },
    { name: 'Swiss Chard', defaultSpacing: 8, category: 'Vegetable', family: 'Amaranthaceae', seedDepth: '1/2"', plantHeight: '18-24"', daysToMaturity: '55-65', shelfLifeYears: 4 },
    { name: 'Okra', defaultSpacing: 12, category: 'Vegetable', family: 'Malvaceae', seedDepth: '1"', plantHeight: '4-6 ft', daysToMaturity: '50-65', shelfLifeYears: 2 },
    { name: 'Sweet Potato', defaultSpacing: 12, category: 'Vegetable', family: 'Convolvulaceae', seedDepth: 'Slips', plantHeight: 'Vine', daysToMaturity: '90-120', shelfLifeYears: 0 },
    { name: 'Asparagus', defaultSpacing: 18, category: 'Vegetable', family: 'Asparagaceae', seedDepth: '6"', plantHeight: '3-5 ft', daysToMaturity: 'Year 2+', shelfLifeYears: 3 },
    { name: 'Celery', defaultSpacing: 10, category: 'Vegetable', family: 'Apiaceae', seedDepth: '1/8"', plantHeight: '18-24"', daysToMaturity: '85-120', shelfLifeYears: 5 },

    // --- Herbs ---
    { name: 'Basil', defaultSpacing: 12, category: 'Herb', family: 'Lamiaceae', seedDepth: '1/4"', plantHeight: '18-24"', daysToMaturity: '60', shelfLifeYears: 5 },
    { name: 'Cilantro', defaultSpacing: 6, category: 'Herb', family: 'Apiaceae', seedDepth: '1/2"', plantHeight: '12-18"', daysToMaturity: '50', shelfLifeYears: 2 },
    { name: 'Parsley', defaultSpacing: 6, category: 'Herb', family: 'Apiaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '70', shelfLifeYears: 1 },
    { name: 'Dill', defaultSpacing: 8, category: 'Herb', family: 'Apiaceae', seedDepth: '1/4"', plantHeight: '24-36"', daysToMaturity: '45', shelfLifeYears: 3 },
    { name: 'Oregano', defaultSpacing: 12, category: 'Herb', family: 'Lamiaceae', seedDepth: 'Surface', plantHeight: '12-24"', daysToMaturity: 'Perennial', shelfLifeYears: 4 },
    { name: 'Thyme', defaultSpacing: 12, category: 'Herb', family: 'Lamiaceae', seedDepth: 'Surface', plantHeight: '6-12"', daysToMaturity: 'Perennial', shelfLifeYears: 4 },
    { name: 'Rosemary', defaultSpacing: 24, category: 'Herb', family: 'Lamiaceae', seedDepth: 'Cuttings', plantHeight: '2-4 ft', daysToMaturity: 'Perennial', shelfLifeYears: 3 },
    { name: 'Sage', defaultSpacing: 18, category: 'Herb', family: 'Lamiaceae', seedDepth: '1/4"', plantHeight: '18-24"', daysToMaturity: 'Perennial', shelfLifeYears: 2 },
    { name: 'Mint', defaultSpacing: 12, category: 'Herb', family: 'Lamiaceae', seedDepth: '1/8"', plantHeight: '12-24"', daysToMaturity: 'Perennial', shelfLifeYears: 4 },
    { name: 'Chives', defaultSpacing: 6, category: 'Herb', family: 'Amaryllidaceae', seedDepth: '1/4"', plantHeight: '12-18"', daysToMaturity: '80', shelfLifeYears: 2 },
    { name: 'Lemon Balm', defaultSpacing: 12, category: 'Herb', family: 'Lamiaceae', seedDepth: 'Surface', plantHeight: '18-24"', daysToMaturity: 'Perennial', shelfLifeYears: 3 },
    { name: 'Lavender', defaultSpacing: 18, category: 'Herb', family: 'Lamiaceae', seedDepth: '1/8"', plantHeight: '18-36"', daysToMaturity: 'Perennial', shelfLifeYears: 4 },
    { name: 'Chamomile', defaultSpacing: 8, category: 'Herb', family: 'Asteraceae', seedDepth: 'Surface', plantHeight: '12-24"', daysToMaturity: '60-65', shelfLifeYears: 3 },

    // --- Flowers & Fruit ---
    { name: 'Sunflower', defaultSpacing: 12, category: 'Flower', family: 'Asteraceae', seedDepth: '1"', plantHeight: '6-10 ft', daysToMaturity: '80-100', shelfLifeYears: 5 },
    { name: 'Strawberry', defaultSpacing: 12, category: 'Fruit', family: 'Rosaceae', seedDepth: 'Surface', plantHeight: '8-10"', daysToMaturity: 'Year 2', shelfLifeYears: 2 },
    { name: 'Marigold', defaultSpacing: 8, category: 'Flower', family: 'Asteraceae', seedDepth: '1/8"', plantHeight: '12-18"', daysToMaturity: '50', shelfLifeYears: 2 },
    { name: 'Nasturtium', defaultSpacing: 8, category: 'Flower', family: 'Tropaeolaceae', seedDepth: '1/2"', plantHeight: '12"', daysToMaturity: '55', shelfLifeYears: 4 },
    { name: 'Zinnia', defaultSpacing: 8, category: 'Flower', family: 'Asteraceae', seedDepth: '1/4"', plantHeight: '18-30"', daysToMaturity: '60', shelfLifeYears: 4 },
    { name: 'Cosmos', defaultSpacing: 12, category: 'Flower', family: 'Asteraceae', seedDepth: '1/4"', plantHeight: '24-48"', daysToMaturity: '75-90', shelfLifeYears: 3 },
    { name: 'Petunia', defaultSpacing: 10, category: 'Flower', family: 'Solanaceae', seedDepth: 'Surface', plantHeight: '6-12"', daysToMaturity: '70-80', shelfLifeYears: 4 },
    { name: 'Snapdragon', defaultSpacing: 10, category: 'Flower', family: 'Plantaginaceae', seedDepth: 'Surface', plantHeight: '12-36"', daysToMaturity: '80-100', shelfLifeYears: 3 },
    { name: 'Blueberry', defaultSpacing: 36, category: 'Fruit', family: 'Ericaceae', seedDepth: 'Cuttings', plantHeight: '3-6 ft', daysToMaturity: 'Year 2+', shelfLifeYears: 0 },
    { name: 'Raspberry', defaultSpacing: 24, category: 'Fruit', family: 'Rosaceae', seedDepth: 'Canes', plantHeight: '3-6 ft', daysToMaturity: 'Year 2', shelfLifeYears: 0 },
    { name: 'Blackberry', defaultSpacing: 36, category: 'Fruit', family: 'Rosaceae', seedDepth: 'Canes', plantHeight: '4-8 ft', daysToMaturity: 'Year 2', shelfLifeYears: 0 },
    { name: 'Apple Tree', defaultSpacing: 120, category: 'Fruit', family: 'Rosaceae', seedDepth: 'Sapling', plantHeight: '10-20 ft', daysToMaturity: 'Year 3+', shelfLifeYears: 0 },
    { name: 'Lemon Tree', defaultSpacing: 96, category: 'Fruit', family: 'Rutaceae', seedDepth: 'Sapling', plantHeight: '6-12 ft', daysToMaturity: 'Year 3+', shelfLifeYears: 0 },
];
