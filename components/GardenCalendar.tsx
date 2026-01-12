
import React, { useState, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Card } from './ui/Card';
import { Modal } from './ui/Modal';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import { Task, TaskType, PlantVariety } from '../types';
import { formatTaskType } from '../lib/utils';

// Helper to check if two dates are the same day
const isSameDay = (date1: Date, date2: Date) => {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
};

const taskTypeDetails: Record<TaskType, { color: string, emoji: string }> = {
    'StartIndoors': { color: 'bg-blue-200 text-blue-800', emoji: '🌱' },
    'Transplant': { color: 'bg-purple-200 text-purple-800', emoji: '🪴' },
    'StartOutdoors': { color: 'bg-green-200 text-green-800', emoji: '🌳' },
    'Care': { color: 'bg-yellow-200 text-yellow-800', emoji: '❤️' },
    'Water': { color: 'bg-cyan-200 text-cyan-800', emoji: '💧' },
    'Fertilize': { color: 'bg-orange-200 text-orange-800', emoji: '💩' },
    'Harvest': { color: 'bg-red-200 text-red-800', emoji: '🎁' },
    'Prep': { color: 'bg-gray-200 text-gray-800', emoji: '🛠️' },
    'Custom': { color: 'bg-hp-brown/20 text-hp-brown', emoji: '📝' },
};


const TaskForm: React.FC<{
    date: Date;
    onSave: (task: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => void;
    onCancel: () => void;
}> = ({ date, onSave, onCancel }) => {
    const { gardenPlants, plantVarieties } = useGardenStore();
    const [notes, setNotes] = useState('');
    const [relatedPlantId, setRelatedPlantId] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!notes.trim()) {
            alert('Please enter a task description.');
            return;
        }

        const gardenPlant = gardenPlants.find(gp => gp.id === relatedPlantId);

        onSave({
            notes: notes.trim(),
            type: 'Custom',
            dueDate: date.toISOString(),
            gardenPlantId: relatedPlantId || undefined,
            varietyId: gardenPlant?.varietyId || undefined,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <p className="text-sm font-semibold mb-1">Task for {date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <div>
                <label htmlFor="notes" className="block text-sm font-semibold mb-1">Task Description</label>
                <input
                    id="notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                    placeholder="e.g., Weed the carrot patch"
                    required
                />
            </div>
            <div>
                <label htmlFor="relatedPlantId" className="block text-sm font-semibold mb-1">Related Plant (Optional)</label>
                <select id="relatedPlantId" value={relatedPlantId} onChange={(e) => setRelatedPlantId(e.target.value)} className="w-full p-2 border border-hp-brown/30 rounded bg-white">
                    <option value="">General Task</option>
                    {gardenPlants.map(gp => {
                        const variety = plantVarieties.find(v => v.id === gp.varietyId);
                        return <option key={gp.id} value={gp.id}>{variety?.sprite} {variety?.variety} {variety?.crop}</option>
                    })}
                </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">Add Task</button>
            </div>
        </form>
    );
}


const CalendarMonth: React.FC<{
    displayDate: Date;
    tasksByDate: Map<string, Task[]>;
    plantVarietiesMap: Map<string, PlantVariety>;
    onDayClick: (date: Date) => void;
}> = ({ displayDate, tasksByDate, plantVarietiesMap, onDayClick }) => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    const today = new Date();

    const days = useMemo(() => {
        const dateArray: { date: Date, isCurrentMonth: boolean }[] = [];
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        // Pad start
        for (let i = 0; i < firstDay.getDay(); i++) {
            const padDate = new Date(firstDay);
            padDate.setDate(padDate.getDate() - (firstDay.getDay() - i));
            dateArray.push({ date: padDate, isCurrentMonth: false });
        }

        // Current month days
        for (let i = 1; i <= lastDay.getDate(); i++) {
            dateArray.push({ date: new Date(year, month, i), isCurrentMonth: true });
        }
        
        // Pad end
        const lastDayOfWeek = lastDay.getDay();
        for (let i = 1; i < 7 - lastDayOfWeek; i++) {
            const padDate = new Date(lastDay);
            padDate.setDate(padDate.getDate() + i);
            dateArray.push({ date: padDate, isCurrentMonth: false });
        }
        return dateArray;
    }, [year, month]);

    return (
        <div className="flex-1">
            <h4 className="text-xl font-serif text-center text-hp-dark-green mb-2">
                {displayDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h4>
            <div className="grid grid-cols-7 gap-px bg-hp-brown/10 border border-hp-brown/10">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center font-sans text-xs font-bold py-1 bg-hp-cream/50 text-hp-brown">{day}</div>
                ))}
                {days.map(({ date, isCurrentMonth }, index) => {
                    const dateKey = date.toISOString().split('T')[0];
                    const tasksForDay = tasksByDate.get(dateKey) || [];
                    const isToday = isSameDay(date, today);

                    return (
                        <div
                            key={index}
                            onClick={() => onDayClick(date)}
                            className={`p-1 min-h-[6rem] relative cursor-pointer transition-colors ${isCurrentMonth ? 'bg-white hover:bg-hp-yellow/20' : 'bg-gray-100/50 text-gray-400 hover:bg-gray-200/50'}`}
                        >
                            <span className={`absolute top-1 right-1 text-xs w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-hp-orange text-white font-bold' : ''}`}>
                                {date.getDate()}
                            </span>
                            <div className="mt-7 space-y-1">
                                {tasksForDay.map(task => {
                                    const variety = task.varietyId ? plantVarietiesMap.get(task.varietyId) : null;
                                    const details = taskTypeDetails[task.type];
                                    return (
                                        <div key={task.id} className={`text-[10px] p-1 rounded truncate ${details.color}`} title={task.notes || formatTaskType(task.type)}>
                                            {variety?.sprite || details.emoji} {task.notes || formatTaskType(task.type)}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export const GardenCalendar: React.FC = () => {
    const [displayDate, setDisplayDate] = useState(new Date(new Date().setDate(1)));
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const { tasks, plantVarieties, actions } = useGardenStore();

    const tasksByDate = useMemo(() => {
        const map = new Map<string, Task[]>();
        tasks.forEach(task => {
            const dateKey = new Date(task.dueDate).toISOString().split('T')[0];
            if (!map.has(dateKey)) {
                map.set(dateKey, []);
            }
            map.get(dateKey)!.push(task);
        });
        return map;
    }, [tasks]);

    const plantVarietiesMap = useMemo(() => new Map<string, PlantVariety>(plantVarieties.map(v => [v.id, v])), [plantVarieties]);

    const handlePrevMonths = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 2, 1));
    };

    const handleNextMonths = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 2, 1));
    };
    
    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
        setIsModalOpen(true);
    };

    const handleSaveTask = (taskData: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => {
        actions.addTask(taskData);
        setIsModalOpen(false);
        setSelectedDate(null);
    };

    const nextDisplayDate = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 1);

    return (
        <>
            <Card title="📅 Garden Calendar" className="overflow-x-auto">
                <div className="flex justify-between items-center mb-4 px-2">
                    <button onClick={handlePrevMonths} className="p-2 rounded-full hover:bg-hp-brown/10" aria-label="Previous months"><ChevronLeftIcon className="w-6 h-6" /></button>
                    <div className="font-serif text-lg text-hp-brown">
                        {displayDate.toLocaleDateString('en-US', { month: 'long' })} & {nextDisplayDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                    <button onClick={handleNextMonths} className="p-2 rounded-full hover:bg-hp-brown/10" aria-label="Next months"><ChevronRightIcon className="w-6 h-6" /></button>
                </div>
                <div className="flex flex-col lg:flex-row gap-6 min-w-[40rem]">
                    <CalendarMonth displayDate={displayDate} tasksByDate={tasksByDate} plantVarietiesMap={plantVarietiesMap} onDayClick={handleDayClick} />
                    <CalendarMonth displayDate={nextDisplayDate} tasksByDate={tasksByDate} plantVarietiesMap={plantVarietiesMap} onDayClick={handleDayClick} />
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add a Calendar Task">
                {selectedDate && <TaskForm date={selectedDate} onSave={handleSaveTask} onCancel={() => setIsModalOpen(false)} />}
            </Modal>
        </>
    );
};
