
import { create } from 'zustand';
import { Garden, GardenPlant, PlantVariety, Task, JournalEntry, HarvestEntry, Bed, Zone } from '../types';
import { devtools, persist } from 'zustand/middleware';
import { FROST_DATES_BY_ZONE } from '../data/zoneData';
import { GENERIC_CROPS } from '../data/cropList';

interface GardenState {
  garden: Garden;
  gardenPlants: GardenPlant[];
  plantVarieties: PlantVariety[];
  tasks: Task[];
  journalEntries: JournalEntry[];
  harvestEntries: HarvestEntry[];
  beds: Bed[];
  actions: {
    // Garden Info Actions
    updateGardenInfo: (info: Partial<Garden>) => void;

    // Bed Actions
    addBed: (bed: Omit<Bed, 'id' | 'gardenId'>) => void;
    updateBed: (bed: Bed) => void;
    deleteBed: (bedId: string) => void;

    // Garden Plant Actions
    addGardenPlant: (plant: Omit<GardenPlant, 'id' | 'gardenId'>) => void;
    updateGardenPlant: (plant: GardenPlant) => void;
    deleteGardenPlant: (plantId: string) => void;
    updatePlantPosition: (plantId: string, bedId: string, x: number, y: number) => void;
    removePlantFromBed: (plantId: string) => void;

    // Task Actions
    addTasks: (tasks: Task[]) => void;
    addTask: (task: Omit<Task, 'id' | 'gardenId' | 'completed'>) => void;
    updateTask: (task: Task) => void;
    toggleTaskCompleted: (taskId: string) => void;
    deleteTask: (taskId: string) => void;

    // Journal Entry Actions
    addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'gardenId'>) => void;
    updateJournalEntry: (entry: JournalEntry) => void;
    deleteJournalEntry: (entryId: string) => void;
    
    // Harvest Entry Actions
    addHarvestEntry: (entry: Omit<HarvestEntry, 'id' | 'gardenId'>) => void;
    updateHarvestEntry: (entry: HarvestEntry) => void;
    deleteHarvestEntry: (entryId: string) => void;

    // Plant Variety Actions
    addPlantVariety: (variety: Omit<PlantVariety, 'id'> & { id?: string }) => void;
    updatePlantVariety: (variety: PlantVariety) => void;
    deletePlantVariety: (varietyId: string) => void;

    // Plan Actions
    generateAutoPlan: (theme: string) => { success: boolean; message: string; bedsFilled: number };
    
    // Reset & Load
    resetStore: () => void;
    loadState: (state: Partial<GardenState>) => void;
  };
}

const createId = () => `id_${new Date().getTime()}_${Math.random()}`;

const currentYear = new Date().getFullYear();

const INITIAL_GARDEN: Garden = {
  id: 'g_default',
  name: 'My Garden',
  season: `${currentYear} Season`,
  householdAdults: 2,
  kids: 0,
  zip: '',
  city: '',
  zone: '7', // Default zone, acts as placeholder until set
  frostDate: {
    last: `${currentYear}-04-15`, // Default Spring
    first: `${currentYear}-10-15`, // Default Fall
  },
  layoutSqFt: 400,
  width: 20,
  length: 20,
};

export const useGardenStore = create<GardenState>()(
  devtools(
    persist(
      (set, get) => ({
        garden: INITIAL_GARDEN,
        gardenPlants: [],
        plantVarieties: [],
        tasks: [],
        journalEntries: [],
        harvestEntries: [],
        beds: [],
        actions: {
          // Garden Info Actions
          updateGardenInfo: (info) => set((state) => {
              const currentYear = new Date().getFullYear();
              let newGarden = { ...state.garden, ...info };

              // Auto-update frost dates if zone changes AND frostDate wasn't explicitly provided in this update
              if (info.zone && !info.frostDate && FROST_DATES_BY_ZONE[info.zone]) {
                  const zLast = FROST_DATES_BY_ZONE[info.zone].last;
                  const zFirst = FROST_DATES_BY_ZONE[info.zone].first;
                  
                  // Logic for "First Frost" in warm zones: 
                  // If the "First Fall Frost" is actually in Jan-Jun (e.g. Zone 10 Jan 7), 
                  // it belongs to the *next* calendar year relative to a standard growing season.
                  let firstYear = currentYear;
                  if (parseInt(zFirst.split('-')[0]) <= 6) {
                      firstYear = currentYear + 1;
                  }

                  newGarden.frostDate = {
                      last: `${currentYear}-${zLast}`,
                      first: `${firstYear}-${zFirst}`,
                  };
              }
              
              // Update sq ft calculation if dims change
              if (info.width || info.length) {
                  newGarden.layoutSqFt = newGarden.width * newGarden.length;
              }

              return { garden: newGarden };
          }),

          // Bed Actions
          addBed: (bed) => set((state) => ({
              beds: [...state.beds, { ...bed, id: createId(), gardenId: state.garden.id }]
          })),
          updateBed: (bed) => set((state) => ({
              beds: state.beds.map(b => b.id === bed.id ? bed : b)
          })),
          deleteBed: (bedId) => set((state) => ({
              beds: state.beds.filter(b => b.id !== bedId),
              gardenPlants: state.gardenPlants.map(p => p.bedId === bedId ? { ...p, bedId: undefined, x: undefined, y: undefined } : p)
          })),

          // Garden Plant Actions
          addGardenPlant: (plant) => set((state) => ({ 
              gardenPlants: [...state.gardenPlants, { ...plant, id: createId(), gardenId: state.garden.id }] 
          })),
          updateGardenPlant: (plant) => set((state) => ({
              gardenPlants: state.gardenPlants.map(p => p.id === plant.id ? plant : p)
          })),
          deleteGardenPlant: (plantId) => set((state) => ({
              ...state,
              gardenPlants: state.gardenPlants.filter(p => p.id !== plantId),
              tasks: state.tasks.filter(t => t.gardenPlantId !== plantId),
              journalEntries: state.journalEntries.filter(j => j.gardenPlantId !== plantId),
              harvestEntries: state.harvestEntries.filter(h => h.gardenPlantId !== plantId),
          })),
          updatePlantPosition: (plantId, bedId, x, y) => set((state) => ({
              gardenPlants: state.gardenPlants.map(p => p.id === plantId ? { ...p, bedId, x, y } : p)
          })),
          removePlantFromBed: (plantId) => set((state) => ({
              gardenPlants: state.gardenPlants.map(p => p.id === plantId ? { ...p, bedId: undefined, x: undefined, y: undefined } : p)
          })),
          
          // Task Actions
          addTasks: (newTasks) => set((state) => ({
              tasks: [...state.tasks, ...newTasks]
          })),
          addTask: (task) => set((state) => ({
              tasks: [...state.tasks, { ...task, id: createId(), gardenId: state.garden.id, completed: false }]
          })),
          updateTask: (task) => set((state) => ({
              tasks: state.tasks.map(t => t.id === task.id ? task : t)
          })),
          toggleTaskCompleted: (taskId) => set((state) => ({
              tasks: state.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
          })),
          deleteTask: (taskId) => set((state) => ({
              ...state,
              tasks: state.tasks.filter(t => t.id !== taskId)
          })),

          // Journal Entry Actions
          addJournalEntry: (entry) => set((state) => ({
              journalEntries: [...state.journalEntries, { ...entry, id: createId(), gardenId: state.garden.id }]
          })),
          updateJournalEntry: (entry) => set((state) => ({
              journalEntries: state.journalEntries.map(j => j.id === entry.id ? entry : j)
          })),
          deleteJournalEntry: (entryId) => set((state) => ({
              ...state,
              journalEntries: state.journalEntries.filter(j => j.id !== entryId)
          })),

          // Harvest Entry Actions
          addHarvestEntry: (entry) => set((state) => ({
              harvestEntries: [...state.harvestEntries, { ...entry, id: createId(), gardenId: state.garden.id }]
          })),
          updateHarvestEntry: (entry) => set((state) => ({
              harvestEntries: state.harvestEntries.map(h => h.id === entry.id ? entry : h)
          })),
          deleteHarvestEntry: (entryId) => set((state) => ({
              ...state,
              harvestEntries: state.harvestEntries.filter(h => h.id !== entryId)
          })),

          // Plant Variety Actions
          addPlantVariety: (variety) => set((state) => ({
              plantVarieties: [...state.plantVarieties, { ...variety, id: variety.id || createId() }]
          })),
          updatePlantVariety: (variety) => set((state) => ({
              plantVarieties: state.plantVarieties.map(v => v.id === variety.id ? variety : v)
          })),
          deletePlantVariety: (varietyId) => set((state) => ({
              ...state,
              plantVarieties: state.plantVarieties.filter(v => v.id !== varietyId)
          })),

          // Plan Actions
          generateAutoPlan: (theme) => {
            const state = get();
            const viableBeds = state.beds.filter(b => b.type === 'bed');
            
            if (viableBeds.length === 0) {
                return { success: false, message: "No garden beds found! Add beds first.", bedsFilled: 0 };
            }

            let priorities: string[] = [];
            switch (theme) {
                case 'Salsa Garden':
                    priorities = ['Tomato', 'Hot Pepper', 'Bell Pepper', 'Onion', 'Cilantro', 'Garlic'];
                    break;
                case 'Salad Bar':
                    priorities = ['Lettuce', 'Spinach', 'Cucumber', 'Radish', 'Carrot', 'Tomato'];
                    break;
                case 'Root Cellar':
                    priorities = ['Carrot', 'Potato', 'Onion', 'Garlic', 'Beet', 'Turnip'];
                    break;
                case 'Herb Garden':
                    priorities = ['Basil', 'Parsley', 'Rosemary', 'Thyme', 'Mint', 'Oregano'];
                    break;
                case 'Three Sisters':
                    priorities = ['Corn', 'Pole Bean', 'Winter Squash'];
                    break;
                default: // Everything
                    priorities = ['Tomato', 'Lettuce', 'Bell Pepper', 'Carrot', 'Basil', 'Bean', 'Zucchini', 'Cucumber'];
            }

            let bedsModified = 0;
            const newGardenPlants: GardenPlant[] = [];
            const newVarieties: PlantVariety[] = [];
            const existingVarieties = [...state.plantVarieties];

            viableBeds.forEach(bed => {
                const plantsInBed = state.gardenPlants.filter(p => p.bedId === bed.id);
                // Only fill empty beds
                if (plantsInBed.length === 0) {
                    bedsModified++;
                    const primaryCropName = priorities[Math.floor(Math.random() * priorities.length)];
                    const cropInfo = GENERIC_CROPS.find(c => c.name === primaryCropName);

                    if (cropInfo) {
                        const spacing = cropInfo.defaultSpacing;
                        let currentX = spacing / 2;
                        let currentY = spacing / 2;

                        // Check if variety exists in state OR in our newVarieties buffer
                        let varietyId = existingVarieties.find(v => v.crop === cropInfo.name)?.id || 
                                        newVarieties.find(v => v.crop === cropInfo.name)?.id;

                        if (!varietyId) {
                            const newId = `var_rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
                            const newVariety: PlantVariety = {
                                id: newId,
                                crop: cropInfo.name,
                                variety: 'Recommended',
                                sprite: '',
                                tags: ['recommended', theme.toLowerCase().replace(' ', '-')],
                                spacing: { inRowInches: spacing, betweenRowsInches: spacing },
                                schedules: {}
                            };
                            newVarieties.push(newVariety);
                            varietyId = newId;
                        }

                        // Fill bed loop
                        while (currentY < bed.height) { // bed.height is already in inches here? No, store beds have height in inches.
                            currentX = spacing / 2;
                            while (currentX < bed.width) {
                                // Add 2 inch padding margin
                                if (currentX + 2 <= bed.width && currentY + 2 <= bed.height) {
                                    newGardenPlants.push({
                                        id: createId(),
                                        gardenId: state.garden.id,
                                        varietyId: varietyId,
                                        count: 1,
                                        stage: 'Seedling',
                                        fertilizerType: 'Organic',
                                        bedId: bed.id,
                                        x: currentX,
                                        y: currentY
                                    });
                                }
                                currentX += spacing;
                            }
                            currentY += spacing;
                        }
                    }
                }
            });

            if (bedsModified > 0) {
                set((state) => ({
                    plantVarieties: [...state.plantVarieties, ...newVarieties],
                    gardenPlants: [...state.gardenPlants, ...newGardenPlants]
                }));
                return { success: true, message: `Generated ${theme} plan for ${bedsModified} beds!`, bedsFilled: bedsModified };
            } else {
                return { success: false, message: "No empty beds found to fill.", bedsFilled: 0 };
            }
          },
          
          // Reset Store Action
          resetStore: () => set({
            garden: INITIAL_GARDEN,
            gardenPlants: [],
            plantVarieties: [],
            tasks: [],
            journalEntries: [],
            harvestEntries: [],
            beds: []
          }),

          // Load State Action (for hydrating from user backup)
          loadState: (loadedState) => set((state) => ({
              ...state,
              garden: loadedState.garden || state.garden,
              gardenPlants: loadedState.gardenPlants || [],
              plantVarieties: loadedState.plantVarieties || [],
              tasks: loadedState.tasks || [],
              journalEntries: loadedState.journalEntries || [],
              harvestEntries: loadedState.harvestEntries || [],
              beds: loadedState.beds || []
          })),
        },
      }),
      {
        name: 'garden-store-storage', // Name of the item in local storage
      }
    ),
    { name: 'garden-store-devtools' }
  )
);
