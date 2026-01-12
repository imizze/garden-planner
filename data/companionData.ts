
// A comprehensive list of companion planting rules.
// Keys match the crop names in GENERIC_CROPS where possible.

export const COMPANION_DATA: Record<string, { good: string[], bad: string[] }> = {
  'Asparagus': {
    good: ['Tomato', 'Parsley', 'Basil', 'Spinach', 'Lettuce', 'Dill', 'Coriander', 'Comfrey', 'Marigold'],
    bad: ['Onion', 'Garlic', 'Potato', 'Gladiolus']
  },
  'Basil': {
    good: ['Tomato', 'Pepper', 'Asparagus', 'Oregano', 'Petunia', 'Borage', 'Chamomile', 'Marigold'],
    bad: ['Rue', 'Sage', 'Thyme'] // Herbs that like different conditions
  },
  'Bush Bean': {
    good: ['Corn', 'Cucumber', 'Potato', 'Strawberry', 'Carrot', 'Cauliflower', 'Cabbage', 'Beet', 'Celery', 'Marigold', 'Summer Savory'],
    bad: ['Onion', 'Garlic', 'Leek', 'Pepper', 'Sunflower', 'Basil', 'Fennel', 'Kohlrabi']
  },
  'Pole Bean': {
    good: ['Corn', 'Cucumber', 'Potato', 'Strawberry', 'Carrot', 'Radish', 'Summer Savory'],
    bad: ['Onion', 'Garlic', 'Leek', 'Pepper', 'Sunflower', 'Beet', 'Cabbage', 'Broccoli', 'Cauliflower', 'Kohlrabi', 'Fennel']
  },
  'Bean': { // Fallback for unspecified beans
    good: ['Corn', 'Cucumber', 'Potato', 'Strawberry', 'Carrot', 'Cauliflower', 'Cabbage', 'Eggplant', 'Pea', 'Radish', 'Squash'],
    bad: ['Onion', 'Garlic', 'Leek', 'Shallot', 'Scallion', 'Pepper', 'Sunflower', 'Fennel']
  },
  'Beet': {
    good: ['Onion', 'Lettuce', 'Cabbage', 'Broccoli', 'Kale', 'Bush Bean', 'Garlic', 'Mint', 'Kohlrabi'],
    bad: ['Pole Bean', 'Mustard', 'Field Mustard']
  },
  'Borage': {
      good: ['Tomato', 'Squash', 'Strawberry'],
      bad: []
  },
  'Broccoli': {
    good: ['Celery', 'Dill', 'Onion', 'Potato', 'Rosemary', 'Beet', 'Lettuce', 'Spinach', 'Chamomile', 'Sage', 'Mint'],
    bad: ['Tomato', 'Pepper', 'Strawberry', 'Mustard', 'Pumpkin', 'Asparagus', 'Pole Bean', 'Corn']
  },
  'Brussels Sprouts': {
    good: ['Dill', 'Celery', 'Onion', 'Potato', 'Hyssop', 'Sage', 'Thyme', 'Mint', 'Rosemary'],
    bad: ['Tomato', 'Strawberry', 'Pole Bean']
  },
  'Cabbage': {
    good: ['Bean', 'Celery', 'Cucumber', 'Dill', 'Kale', 'Lettuce', 'Onion', 'Potato', 'Spinach', 'Thyme', 'Sage', 'Rosemary', 'Mint', 'Chamomile'],
    bad: ['Tomato', 'Pepper', 'Strawberry', 'Mustard', 'Grape', 'Pole Bean']
  },
  'Cauliflower': {
    good: ['Bean', 'Celery', 'Spinach', 'Thyme', 'Sage', 'Rosemary', 'Mint', 'Dill'],
    bad: ['Tomato', 'Strawberry', 'Pole Bean', 'Corn']
  },
  'Carrot': {
    good: ['Tomato', 'Onion', 'Lettuce', 'Pea', 'Radish', 'Rosemary', 'Sage', 'Leek', 'Bean', 'Chives'],
    bad: ['Dill', 'Parsnip', 'Anise', 'Celery']
  },
  'Celery': {
    good: ['Bean', 'Cabbage', 'Leek', 'Onion', 'Spinach', 'Tomato', 'Cauliflower', 'Broccoli'],
    bad: ['Corn', 'Potato', 'Carrot', 'Parsnip']
  },
  'Chives': {
      good: ['Carrot', 'Tomato', 'Rosemary', 'Broccoli', 'Cabbage'],
      bad: ['Bean', 'Pea']
  },
  'Corn': {
    good: ['Bean', 'Cucumber', 'Melon', 'Pumpkin', 'Squash', 'Zucchini', 'Pea', 'Sunflower', 'Potato', 'Parsley'],
    bad: ['Tomato', 'Celery']
  },
  'Cucumber': {
    good: ['Bean', 'Corn', 'Pea', 'Radish', 'Sunflower', 'Lettuce', 'Cabbage', 'Dill', 'Nasturtium', 'Marigold'],
    bad: ['Potato', 'Sage', 'Melon', 'Tomato', 'Basil', 'Rosemary']
  },
  'Dill': {
      good: ['Broccoli', 'Brussels Sprouts', 'Cabbage', 'Cauliflower', 'Cucumber', 'Lettuce', 'Onion'],
      bad: ['Carrot', 'Tomato', 'Caraway']
  },
  'Eggplant': {
    good: ['Bean', 'Pepper', 'Spinach', 'Potato', 'Amaranth', 'Tarragon'],
    bad: ['Fennel', 'Geranium']
  },
  'Fennel': {
    good: [],
    bad: ['Bean', 'Tomato', 'Pepper', 'Cucumber', 'Caraway', 'Basil', 'Kohlrabi', 'Wormwood', 'Coriander'] // Fennel is allelopathic to most
  },
  'Garlic': {
    good: ['Beet', 'Carrot', 'Lettuce', 'Tomato', 'Rosemary', 'Spinach', 'Rose'],
    bad: ['Bean', 'Pea', 'Asparagus', 'Sage', 'Parsley']
  },
  'Kale': {
    good: ['Beet', 'Celery', 'Cucumber', 'Dill', 'Garlic', 'Hyssop', 'Lettuce', 'Onion', 'Pea', 'Potato', 'Spinach'],
    bad: ['Bean', 'Strawberry', 'Tomato']
  },
  'Kohlrabi': {
    good: ['Beet', 'Celery', 'Cucumber', 'Dill', 'Lettuce', 'Onion', 'Potato', 'Spinach'],
    bad: ['Tomato', 'Pole Bean', 'Strawberry', 'Pepper']
  },
  'Lavender': {
      good: ['Cabbage', 'Cauliflower', 'Rosemary', 'Sage', 'Thyme', 'Rue'],
      bad: []
  },
  'Leek': {
    good: ['Carrot', 'Celery', 'Onion', 'Strawberry'],
    bad: ['Bean', 'Pea']
  },
  'Lettuce': {
    good: ['Carrot', 'Radish', 'Strawberry', 'Cucumber', 'Onion', 'Beet', 'Corn', 'Bean', 'Pea', 'Spinach', 'Dill', 'Chervil'],
    bad: ['Broccoli', 'Celery', 'Parsley', 'Cabbage'] // Some sources say cabbage/broccoli is okay, others say bad. Sticking to 'bad' for caution.
  },
  'Marigold': {
      good: ['Tomato', 'Potato', 'Pepper', 'Eggplant', 'Squash', 'Cucumber', 'Melon', 'Bean', 'Basil', 'Broccoli', 'Cabbage', 'Kale'],
      bad: [] // Generally good
  },
  'Melon': { // Watermelon, Cantaloupe
    good: ['Corn', 'Sunflower', 'Morning Glory', 'Radish'],
    bad: ['Cucumber', 'Potato']
  },
  'Watermelon': {
    good: ['Corn', 'Sunflower', 'Potato', 'Radish'],
    bad: ['Cucumber', 'Zucchini', 'Squash']
  },
  'Mint': {
      good: ['Cabbage', 'Tomato', 'Pea'],
      bad: ['Chamomile', 'Parsley'] // Invasive, generally keep contained
  },
  'Mustard Greens': {
    good: [],
    bad: ['Bean', 'Beet', 'Sunflower']
  },
  'Nasturtium': {
      good: ['Cabbage', 'Cucumber', 'Tomato', 'Radish', 'Zucchini', 'Squash', 'Pumpkin', 'Potato'],
      bad: []
  },
  'Onion': {
    good: ['Beet', 'Carrot', 'Lettuce', 'Tomato', 'Strawberry', 'Potato', 'Cabbage', 'Broccoli', 'Chamomile', 'Summer Savory'],
    bad: ['Bean', 'Pea', 'Sage', 'Asparagus']
  },
  'Pea': {
    good: ['Bean', 'Carrot', 'Corn', 'Cucumber', 'Radish', 'Turnip', 'Spinach', 'Mint'],
    bad: ['Onion', 'Garlic', 'Leek', 'Shallot', 'Potato', 'Chives']
  },
  'Pepper': {
    good: ['Basil', 'Onion', 'Spinach', 'Tomato', 'Carrot', 'Eggplant', 'Parsley', 'Marigold', 'Petunia'],
    bad: ['Bean', 'Fennel', 'Kohlrabi', 'Apricot']
  },
  'Hot Pepper': {
    good: ['Basil', 'Onion', 'Spinach', 'Tomato', 'Carrot', 'Eggplant', 'Parsley', 'Marigold'],
    bad: ['Bean', 'Fennel', 'Kohlrabi']
  },
  'Potato': {
    good: ['Bean', 'Corn', 'Cabbage', 'Eggplant', 'Pea', 'Marigold', 'Horseradish'],
    bad: ['Tomato', 'Cucumber', 'Pumpkin', 'Squash', 'Sunflower', 'Raspberry', 'Apple', 'Cherry', 'Celery', 'Rosemary']
  },
  'Pumpkin': {
    good: ['Corn', 'Bean', 'Radish', 'Sunflower', 'Nasturtium', 'Marigold', 'Oregano'],
    bad: ['Potato']
  },
  'Radish': {
    good: ['Bean', 'Carrot', 'Cucumber', 'Lettuce', 'Pea', 'Spinach', 'Squash', 'Melon', 'Nasturtium', 'Parsnip'],
    bad: ['Hyssop', 'Cabbage', 'Cauliflower', 'Broccoli', 'Turnip', 'Brussels Sprouts']
  },
  'Rosemary': {
      good: ['Bean', 'Cabbage', 'Carrot', 'Sage'],
      bad: ['Potato', 'Pumpkin', 'Squash', 'Tomato', 'Cucumber']
  },
  'Sage': {
      good: ['Bean', 'Cabbage', 'Carrot', 'Pea', 'Rosemary', 'Strawberry'],
      bad: ['Basil', 'Cucumber', 'Onion', 'Garlic', 'Rue']
  },
  'Spinach': {
    good: ['Strawberry', 'Bean', 'Pea', 'Carrot', 'Radish', 'Cabbage', 'Cauliflower', 'Eggplant', 'Onion', 'Pepper', 'Celery'],
    bad: ['Potato']
  },
  'Squash': { // Summer/Winter/Zucchini
    good: ['Corn', 'Bean', 'Pea', 'Radish', 'Sunflower', 'Icicle Radish', 'Nasturtium', 'Marigold', 'Borage'],
    bad: ['Potato', 'Pumpkin']
  },
  'Strawberry': {
    good: ['Bean', 'Lettuce', 'Onion', 'Spinach', 'Thyme', 'Borage', 'Sage'],
    bad: ['Cabbage', 'Broccoli', 'Cauliflower', 'Brussels Sprouts', 'Tomato', 'Potato', 'Pepper', 'Eggplant']
  },
  'Sunflower': {
    good: ['Corn', 'Cucumber', 'Squash', 'Pumpkin', 'Melon'],
    bad: ['Potato', 'Pole Bean', 'Hyssop'] // Sunflowers can inhibit Potato and Pole Bean growth
  },
  'Sweet Potato': {
    good: [],
    bad: ['Squash']
  },
  'Thyme': {
      good: ['Cabbage', 'Strawberry', 'Eggplant', 'Potato', 'Tomato'],
      bad: []
  },
  'Tomato': {
    good: ['Basil', 'Carrot', 'Onion', 'Pepper', 'Asparagus', 'Celery', 'Spinach', 'Lettuce', 'Parsley', 'Marigold', 'Nasturtium', 'Borage', 'Chives', 'Sage', 'Mint'],
    bad: ['Corn', 'Potato', 'Cabbage', 'Broccoli', 'Cauliflower', 'Kale', 'Brussels Sprouts', 'Fennel', 'Dill', 'Walnut', 'Rosemary']
  },
  'Turnip': {
    good: ['Pea'],
    bad: ['Potato', 'Radish']
  },
  'Zucchini': {
    good: ['Corn', 'Bean', 'Pea', 'Radish', 'Spinach', 'Nasturtium'],
    bad: ['Potato', 'Pumpkin']
  }
};

export const checkCompanion = (cropA: string, cropB: string): 'good' | 'bad' | 'neutral' => {
    if (!cropA || !cropB) return 'neutral';

    const normA = cropA.toLowerCase().trim();
    const normB = cropB.toLowerCase().trim();
    
    // Sort keys by length descending to ensure "Bush Bean" is matched before "Bean"
    const keys = Object.keys(COMPANION_DATA).sort((a, b) => b.length - a.length);

    const findKey = (name: string) => keys.find(k => name.includes(k.toLowerCase()));
    
    const keyA = findKey(normA);
    const keyB = findKey(normB);

    // Helper to check relationship
    const checkList = (sourceKey: string, targetName: string) => {
        const data = COMPANION_DATA[sourceKey];
        if (!data) return null;
        
        // Check bad first (safety)
        // We iterate through bad list and check if the target crop name contains the bad crop name
        if (data.bad.some(badCrop => targetName.includes(badCrop.toLowerCase()))) return 'bad';
        if (data.good.some(goodCrop => targetName.includes(goodCrop.toLowerCase()))) return 'good';
        return null;
    };

    // 1. Check A against B
    if (keyA) {
        const result = checkList(keyA, normB);
        if (result) return result;
    }

    // 2. Check B against A (Reverse lookup)
    if (keyB) {
        const result = checkList(keyB, normA);
        if (result) return result;
    }

    return 'neutral';
};
