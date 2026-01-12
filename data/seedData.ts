
import { Garden, GardenPlant, PlantVariety, Task, JournalEntry, HarvestEntry, Bed, Zone } from '../types';
import { FROST_DATES_BY_ZONE } from './zoneData';

const currentYear = new Date().getFullYear();
const gardenId = 'g1';

// --- PLANT VARIETIES (Catalog) ---
const plantVarieties: PlantVariety[] = [
    {
        id: 'v1',
        crop: 'Tomato (Slicer)',
        variety: 'Brandywine',
        sprite: '🍅',
        tags: ['Heirloom', 'Indeterminate'],
        spacing: { inRowInches: 24, betweenRowsInches: 36 },
        schedules: {
            '7': { startIndoors: { startWeek: 6, endWeek: 8 }, transplant: { startWeek: 15, endWeek: 17 }, harvest: { startWeek: 28, endWeek: 36 } }
        },
        purchasedDate: `${currentYear}-01-15`,
        shelfLife: 4,
        quantityOwned: 25
    },
    {
        id: 'v2',
        crop: 'Basil',
        variety: 'Genovese',
        sprite: '🌿',
        tags: ['Herb', 'Annual'],
        spacing: { inRowInches: 12, betweenRowsInches: 12 },
        schedules: {
            '7': { startIndoors: { startWeek: 8, endWeek: 10 }, transplant: { startWeek: 16, endWeek: 18 }, harvest: { startWeek: 20, endWeek: 40 } }
        },
        purchasedDate: `${currentYear}-02-01`,
        shelfLife: 3,
        quantityOwned: 100
    },
    {
        id: 'v3',
        crop: 'Carrot',
        variety: 'Danvers 126',
        sprite: '🥕',
        tags: ['Root', 'Heirloom'],
        spacing: { inRowInches: 3, betweenRowsInches: 12 },
        schedules: {
            '7': { startOutdoors: { startWeek: 10, endWeek: 14 }, harvest: { startWeek: 22, endWeek: 26 } }
        },
        purchasedDate: `${currentYear}-01-20`,
        shelfLife: 3,
        quantityOwned: 500
    },
    {
        id: 'v4',
        crop: 'Bell Pepper',
        variety: 'California Wonder',
        sprite: '🫑',
        tags: ['Heirloom', 'Sweet'],
        spacing: { inRowInches: 18, betweenRowsInches: 24 },
        schedules: {
            '7': { startIndoors: { startWeek: 6, endWeek: 8 }, transplant: { startWeek: 16, endWeek: 18 }, harvest: { startWeek: 30, endWeek: 38 } }
        },
        purchasedDate: `${currentYear}-01-15`,
        shelfLife: 2,
        quantityOwned: 30
    },
    {
        id: 'v5',
        crop: 'Lettuce',
        variety: 'Buttercrunch',
        sprite: '🥬',
        tags: ['Leafy', 'Cool Season'],
        spacing: { inRowInches: 8, betweenRowsInches: 12 },
        schedules: {
            '7': { startOutdoors: { startWeek: 8, endWeek: 12 }, harvest: { startWeek: 14, endWeek: 18 } }
        },
        purchasedDate: `${currentYear}-02-10`,
        shelfLife: 3,
        quantityOwned: 200
    }
];

// --- GARDEN ---
const gardenZone: Zone = '7';
const garden: Garden = {
  id: gardenId,
  name: "My Victory Garden",
  season: `${currentYear} Season`,
  householdAdults: 2,
  kids: 1,
  zip: '27601',
  city: 'Raleigh, NC',
  zone: gardenZone,
  frostDate: {
    last: `${currentYear}-${FROST_DATES_BY_ZONE[gardenZone].last}`,
    first: `${currentYear}-${FROST_DATES_BY_ZONE[gardenZone].first}`,
  },
  layoutSqFt: 800,
  width: 25,
  length: 20,
};

// --- BEDS ---
const beds: Bed[] = [
    { id: 'b1', gardenId, name: 'Salsa Bed', type: 'bed', x: 40, y: 40, width: 48, height: 96, color: '#5d4037', shape: 'rectangle' },
    { id: 'b2', gardenId, name: 'Salad Greens', type: 'bed', x: 120, y: 40, width: 48, height: 96, color: '#5d4037', shape: 'rectangle' },
    { id: 'b3', gardenId, name: 'Root Veg', type: 'bed', x: 200, y: 40, width: 48, height: 48, color: '#5d4037', shape: 'rectangle' },
    { id: 's1', gardenId, name: 'Compost', type: 'structure', x: 240, y: 160, width: 36, height: 36, color: '#00C853', shape: 'rectangle' }
];

// --- PLANTS ---
const gardenPlants: GardenPlant[] = [
    { id: 'gp1', gardenId, varietyId: 'v1', count: 4, stage: 'Vegetative', fertilizerType: 'Organic', bedId: 'b1', x: 12, y: 12 },
    { id: 'gp2', gardenId, varietyId: 'v4', count: 4, stage: 'Vegetative', fertilizerType: 'Organic', bedId: 'b1', x: 12, y: 36 },
    { id: 'gp3', gardenId, varietyId: 'v2', count: 2, stage: 'Vegetative', fertilizerType: 'Organic', bedId: 'b1', x: 12, y: 60 },
    { id: 'gp4', gardenId, varietyId: 'v5', count: 12, stage: 'Harvest', fertilizerType: 'Organic', bedId: 'b2', x: 12, y: 12 },
    { id: 'gp5', gardenId, varietyId: 'v3', count: 32, stage: 'Seedling', fertilizerType: 'Organic', bedId: 'b3', x: 6, y: 6 },
];

// --- TASKS ---
const today = new Date();
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
const nextWeek = new Date(today); nextWeek.setDate(today.getDate() + 7);
const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);

const tasks: Task[] = [
    {
        id: 't1', gardenId, gardenPlantId: 'gp1', varietyId: 'v1', type: 'Water', title: 'Water Tomatoes',
        dueDate: yesterday.toISOString(), completed: false, notes: 'Deep water, check for hornworms', isGenerated: false
    },
    {
        id: 't2', gardenId, gardenPlantId: 'gp4', varietyId: 'v5', type: 'Harvest', title: 'Pick Lettuce',
        dueDate: today.toISOString(), completed: false, notes: 'Harvest outer leaves for salad', isGenerated: false
    },
    {
        id: 't3', gardenId, gardenPlantId: 'gp5', varietyId: 'v3', type: 'Care', title: 'Thin Carrots',
        dueDate: tomorrow.toISOString(), completed: false, notes: 'Thin to 3 inches apart', isGenerated: false
    },
    {
        id: 't4', gardenId, type: 'Prep', title: 'Turn Compost',
        dueDate: nextWeek.toISOString(), completed: false, notes: 'Add water if dry', isGenerated: false, customCropName: 'General'
    }
];

// --- JOURNAL ---
const journalEntries: JournalEntry[] = [
    {
        id: 'j1', gardenId, date: yesterday.toISOString(), type: 'Observation', text: 'Tomatoes are growing fast! Noticed some yellowing on bottom leaves, applied compost tea.',
        gardenPlantId: 'gp1'
    },
    {
        id: 'j2', gardenId, date: new Date(today.getTime() - 86400000 * 5).toISOString(), type: 'Weather', text: 'Heavy rain last night (2 inches). No watering needed for a few days.',
        cropName: 'General'
    }
];

// --- HARVESTS ---
const harvestEntries: HarvestEntry[] = [
    { id: 'h1', gardenId, gardenPlantId: 'gp4', date: new Date(today.getTime() - 86400000 * 2).toISOString(), qty: 1, unit: 'lb' },
    { id: 'h2', gardenId, gardenPlantId: 'gp2', date: new Date(today.getTime() - 86400000 * 10).toISOString(), qty: 3, unit: 'item' }
];

export const SEED_DATA = {
  garden,
  gardenPlants,
  plantVarieties,
  tasks,
  journalEntries,
  harvestEntries,
  beds,
};
