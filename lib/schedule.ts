
// Vegetable data with planting offsets relative to Last Frost Date
// offsetWeeks: Negative = weeks BEFORE frost, Positive = weeks AFTER frost
export const PLANTING_OFFSETS = [
  { name: "Peas", offsetWeeks: -6, method: "Direct Sow" },
  { name: "Spinach", offsetWeeks: -5, method: "Direct Sow" },
  { name: "Lettuce", offsetWeeks: -4, method: "Direct Sow" },
  { name: "Cabbage", offsetWeeks: -4, method: "Transplant" },
  { name: "Broccoli", offsetWeeks: -3, method: "Transplant" },
  { name: "Radishes", offsetWeeks: -3, method: "Direct Sow" },
  { name: "Kale", offsetWeeks: -3, method: "Direct Sow" },
  { name: "Carrots", offsetWeeks: -2, method: "Direct Sow" },
  { name: "Cauliflower", offsetWeeks: -2, method: "Transplant" },
  { name: "Beets", offsetWeeks: -2, method: "Direct Sow" },

  // Warm Weather
  { name: "Corn", offsetWeeks: 0, method: "Direct Sow" },
  { name: "Beans", offsetWeeks: 1, method: "Direct Sow" },
  { name: "Tomatoes", offsetWeeks: 2, method: "Transplant" },
  { name: "Basil", offsetWeeks: 2, method: "Transplant" },
  { name: "Cucumbers", offsetWeeks: 2, method: "Direct Sow" },
  { name: "Peppers", offsetWeeks: 3, method: "Transplant" },
  { name: "Squash", offsetWeeks: 3, method: "Direct Sow" },
  { name: "Zucchini", offsetWeeks: 3, method: "Direct Sow" },
  { name: "Eggplant", offsetWeeks: 3, method: "Transplant" },
  { name: "Melons", offsetWeeks: 4, method: "Direct Sow" },
  { name: "Watermelon", offsetWeeks: 4, method: "Direct Sow" },
  { name: "Pumpkins", offsetWeeks: 4, method: "Direct Sow" },
];

export interface PlantingGuideItem {
    vegetable: string;
    method: string;
    plantingDate: Date;
    rawDate: string; // YYYY-MM-DD
    isUpcoming: boolean; // True if date is in the future
}

/**
 * Calculates planting dates based on the Last Frost Date.
 */
export function calculatePlantingSchedule(lastFrostDateStr: string): PlantingGuideItem[] {
  const frostDate = new Date(lastFrostDateStr + "T00:00:00");

  if (isNaN(frostDate.getTime())) {
    console.error("Invalid Frost Date provided to calculator");
    return [];
  }

  const today = new Date();
  today.setHours(0,0,0,0);

  const schedule = PLANTING_OFFSETS.map(veggie => {
    const plantDate = new Date(frostDate);
    const daysOffset = veggie.offsetWeeks * 7;
    plantDate.setDate(plantDate.getDate() + daysOffset);

    return {
      vegetable: veggie.name,
      method: veggie.method,
      plantingDate: plantDate,
      rawDate: plantDate.toISOString().split('T')[0],
      isUpcoming: plantDate >= today
    };
  });

  return schedule.sort((a, b) => a.plantingDate.getTime() - b.plantingDate.getTime());
}
