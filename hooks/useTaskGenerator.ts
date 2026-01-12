import { useEffect } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Task, PlantSchedule, Timing } from '../types';
import { getDateOfWeek } from '../lib/utils';

const generateTasksForSchedule = (
    gardenPlantId: string,
    varietyId: string,
    gardenId: string,
    schedule: PlantSchedule,
    year: number
): Task[] => {
    const generatedTasks: Omit<Task, 'id' | 'completed' | 'notes'>[] = [];
    const createDate = (timing: Timing) => getDateOfWeek(timing.startWeek, year).toISOString();
    
    if (schedule.startIndoors) {
        generatedTasks.push({
            gardenId, gardenPlantId, varietyId,
            type: 'StartIndoors',
            dueDate: createDate(schedule.startIndoors),
            isGenerated: true,
        });
    }
    if (schedule.transplant) {
        generatedTasks.push({
            gardenId, gardenPlantId, varietyId,
            type: 'Transplant',
            dueDate: createDate(schedule.transplant),
            isGenerated: true,
        });
    }
    if (schedule.startOutdoors) {
        generatedTasks.push({
            gardenId, gardenPlantId, varietyId,
            type: 'StartOutdoors',
            dueDate: createDate(schedule.startOutdoors),
            isGenerated: true,
        });
    }
    if (schedule.harvest) {
        generatedTasks.push({
            gardenId, gardenPlantId, varietyId,
            type: 'Harvest',
            dueDate: createDate(schedule.harvest),
            isGenerated: true,
        });
    }

    return generatedTasks.map((task) => ({
        ...task,
        id: `${gardenPlantId}_${task.type}`,
        completed: false,
        notes: '',
    }));
};

export const useTaskGenerator = () => {
    const { garden, gardenPlants, plantVarieties, tasks, actions } = useGardenStore();
    
    useEffect(() => {
        const year = new Date(garden.frostDate.last).getFullYear();
        const newTasks: Task[] = [];
        const existingGeneratedTaskIds = new Set(tasks.filter(t => t.isGenerated).map(t => t.id));

        gardenPlants.forEach(gp => {
            const variety = plantVarieties.find(v => v.id === gp.varietyId);
            if (!variety) return;
            
            const schedule = variety.schedules[garden.zone];
            if (!schedule) return;

            const plantTasks = generateTasksForSchedule(gp.id, gp.varietyId, garden.id, schedule, year);

            plantTasks.forEach(task => {
                if (!existingGeneratedTaskIds.has(task.id)) {
                    newTasks.push(task);
                }
            });
        });
        
        if (newTasks.length > 0) {
            const uniqueNewTasks = newTasks.filter(nt => !tasks.some(et => et.id === nt.id));
            if (uniqueNewTasks.length > 0) {
              actions.addTasks(uniqueNewTasks);
            }
        }
    }, [garden.id, garden.zone, garden.frostDate.last, gardenPlants, plantVarieties, actions, tasks]);
};
