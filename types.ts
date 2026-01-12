
// types.ts

export type Zone = '5' | '6' | '7' | '8' | '9' | '10';

export interface Garden {
  id: string;
  name: string;
  season: string;
  householdAdults: number;
  kids: number;
  zip: string;
  city: string;
  zone: Zone;
  frostDate: {
    last: string; // YYYY-MM-DD
    first: string; // YYYY-MM-DD
  };
  layoutSqFt: number;
  width: number; // feet
  length: number; // feet
}

export type PlantStage = 'Seedling' | 'Transplant' | 'Vegetative' | 'Flowering' | 'Fruiting' | 'Harvest';

export type FertilizerType = 'Organic' | 'Synthetic' | 'Slow-Release' | 'Liquid';

export interface GardenPlant {
  id: string;
  gardenId: string;
  varietyId: string;
  count: number;
  stage: PlantStage;
  fertilizerType: FertilizerType;
  bedId?: string;
  x?: number;
  y?: number;
}

export interface Timing {
  startWeek: number;
  endWeek: number;
}

export interface PlantSchedule {
  startIndoors?: Timing;
  transplant?: Timing;
  startOutdoors?: Timing;
  harvest?: Timing;
}

export interface PlantVariety {
  id: string;
  crop: string;
  variety: string;
  sprite: string;
  tags: string[];
  spacing: {
    inRowInches: number;
    betweenRowsInches: number;
  };
  schedules: Partial<Record<Zone, PlantSchedule>>;
  // Seed Bank Fields
  purchasedDate?: string; // ISO Date
  shelfLife?: number; // Years
  quantityOwned?: number; // Total seeds/plants available
}

export type TaskType = 'StartIndoors' | 'Transplant' | 'StartOutdoors' | 'Care' | 'Water' | 'Fertilize' | 'Harvest' | 'Prep' | 'Custom';

export interface Task {
  id: string;
  gardenId: string;
  gardenPlantId?: string;
  varietyId?: string;
  customCropName?: string; // For tasks related to plants not yet in the DB
  type: TaskType;
  title?: string; // Short title
  startDate?: string; // ISO date string
  dueDate: string; // ISO date string (End Date)
  completed: boolean;
  notes: string;
  isGenerated?: boolean;
}

export type JournalEntryType = 'Note' | 'Observation' | 'Pest' | 'Disease' | 'Soil' | 'Weather';

export interface JournalEntry {
  id: string;
  gardenId: string;
  gardenPlantId?: string;
  cropName?: string; // For generic tagging
  date: string; // ISO date string
  type: JournalEntryType;
  text: string;
}

export type HarvestUnit = 'lb' | 'oz' | 'kg' | 'item';

export interface HarvestEntry {
  id: string;
  gardenId: string;
  gardenPlantId: string;
  date: string; // ISO date string
  qty: number;
  unit: HarvestUnit;
}

export type BedType = 'bed' | 'structure' | 'path' | 'obstacle' | 'shade';

export interface Bed {
  id: string;
  gardenId: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  type: BedType;
  rotation?: number;
  shape?: 'rectangle' | 'circle';
}
