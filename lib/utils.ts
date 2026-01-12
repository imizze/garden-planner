
import { GENERIC_CROPS } from '../data/cropList';

/**
 * Gets the ISO week of the year for a given date.
 */
export function getWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

/**
 * Returns a Date object for a specific week number in a given year.
 */
export function getDateOfWeek(weekNumber, year) {
  const simple = new Date(year, 0, 1 + (weekNumber - 1) * 7);
  const dow = simple.getDay();
  const isoWeekStart = simple;
  if (dow <= 4)
      isoWeekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else
      isoWeekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return isoWeekStart;
}

/**
 * Formats a date string (YYYY-MM-DD) into a more readable format.
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

/**
 * Formats a TaskType string into a more readable format.
 */
export function formatTaskType(taskType) {
  return taskType.replace(/([A-Z])/g, ' $1').trim();
}

/**
 * Look up estimated seed shelf life based on crop name.
 * Uses GENERIC_CROPS as the source of truth.
 */
export function getSeedShelfLife(cropName) {
    const preset = GENERIC_CROPS.find(c => c.name.toLowerCase().includes(cropName.toLowerCase()) || cropName.toLowerCase().includes(c.name.toLowerCase()));
    if (preset && preset.shelfLifeYears) {
        return preset.shelfLifeYears;
    }
    
    const lower = cropName.toLowerCase();
    if (lower.includes('onion') || lower.includes('parsnip') || lower.includes('parsley')) return 1;
    if (lower.includes('corn') || lower.includes('bean') || lower.includes('pea') || lower.includes('carrot')) return 3;
    if (lower.includes('tomato') || lower.includes('pepper') || lower.includes('lettuce') || lower.includes('cucumber') || lower.includes('basil') || lower.includes('kale') || lower.includes('cabbage')) return 4;
    
    return 2; 
}

/**
 * Calculates number of plants per square foot based on in-row spacing.
 * Used for Square Foot Gardening visualization.
 */
export function getPlantsPerSqFt(spacingInches) {
    if (spacingInches <= 0) return 1;
    
    const count = Math.floor(144 / (spacingInches * spacingInches));
    
    // Clamp to standard SFG numbers for cleaner visualization
    if (count >= 16) return 16; // 3" spacing
    if (count >= 9) return 9;   // 4" spacing
    if (count >= 4) return 4;   // 6" spacing
    if (count >= 2) return 2;   // trellis crops sometimes
    return 1;                   // 12" spacing or more
}

/**
 * Returns an emoji icon representing the crop.
 */
export function getCropIcon(cropName) {
    if (!cropName) return '🌱';
    const name = cropName.toLowerCase();
    
    if (name.includes('tomato')) return '🍅';
    if (name.includes('corn')) return '🌽';
    if (name.includes('carrot')) return '🥕';
    if (name.includes('cucumber')) return '🥒';
    if (name.includes('broccoli')) return '🥦';
    if (name.includes('garlic')) return '🧄';
    if (name.includes('onion')) return '🧅';
    if (name.includes('potato')) return '🥔';
    if (name.includes('pepper') || name.includes('capsicum')) return '🫑';
    if (name.includes('chili') || name.includes('hot')) return '🌶️';
    if (name.includes('eggplant')) return '🍆';
    if (name.includes('lettuce') || name.includes('spinach') || name.includes('kale') || name.includes('cabbage') || name.includes('greens') || name.includes('chard') || name.includes('bok choy')) return '🥬';
    if (name.includes('mushroom')) return '🍄';
    if (name.includes('pumpkin') || name.includes('squash') || name.includes('zucchini')) return '🎃';
    if (name.includes('strawberry')) return '🍓';
    if (name.includes('blueberry')) return '🫐';
    if (name.includes('cherry')) return '🍒';
    if (name.includes('grape')) return '🍇';
    if (name.includes('melon')) return '🍈';
    if (name.includes('watermelon')) return '🍉';
    if (name.includes('lemon') || name.includes('citrus')) return '🍋';
    if (name.includes('apple')) return '🍎';
    if (name.includes('peach')) return '🍑';
    if (name.includes('pear')) return '🍐';
    if (name.includes('banana')) return '🍌';
    if (name.includes('sunflower')) return '🌻';
    if (name.includes('rose')) return '🌹';
    if (name.includes('tulip')) return '🌷';
    if (name.includes('hibiscus')) return '🌺';
    if (name.includes('flower') || name.includes('blossom')) return '🌼';
    if (name.includes('herb') || name.includes('basil') || name.includes('mint') || name.includes('thyme') || name.includes('sage') || name.includes('rosemary') || name.includes('parsley') || name.includes('cilantro') || name.includes('dill')) return '🌿';
    if (name.includes('tree') || name.includes('sapling')) return '🌳';
    if (name.includes('seed')) return '🌰';
    if (name.includes('bean') || name.includes('pea') || name.includes('soy')) return '🫛';
    if (name.includes('rice')) return '🌾';
    if (name.includes('wheat') || name.includes('grain')) return '🌾';
    if (name.includes('sweet potato') || name.includes('yam')) return '🍠';
    if (name.includes('radish') || name.includes('beet') || name.includes('turnip')) return '🥗'; 
    
    return '🌱';
}
