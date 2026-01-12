
import React, { useState, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, CalendarIcon } from '../components/icons';
import { Task, TaskType, PlantVariety, GardenPlant } from '../types';
import { formatTaskType } from '../lib/utils';
import { ConfirmModal } from '../components/ui/ConfirmModal';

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

const exportToGoogleCalendar = (task: Task, varietyName: string) => {
    const title = encodeURIComponent(`${formatTaskType(task.type)}: ${varietyName || task.notes}`);
    const details = encodeURIComponent(task.notes || `Garden Task for ${varietyName}`);
    // Google Calendar expects YYYYMMDD
    const dateStr = task.dueDate.split('T')[0].replace(/-/g, '');
    const dates = `${dateStr}/${dateStr}`; // All day event
    
    window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}`, '_blank');
};

const downloadIcsFile = (task: Task, varietyName: string) => {
    const title = `${formatTaskType(task.type)}: ${varietyName || task.notes}`;
    const description = task.notes || `Garden Task for ${varietyName}`;
    const dateStr = task.dueDate.split('T')[0].replace(/-/g, '');
    
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HarvestPak//Garden Planner//EN
BEGIN:VEVENT
UID:${task.id}@harvestpak.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART;VALUE=DATE:${dateStr}
DTEND;VALUE=DATE:${dateStr}
SUMMARY:${title}
DESCRIPTION:${description}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'garden-task.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};


const TaskForm: React.FC<{
    date: Date;
    onSave: (task: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => void;
    onCancel: () => void;
}> = ({ date, onSave, onCancel }) => {
    const gardenPlants = useGardenStore((state) => state.gardenPlants) as GardenPlant[];
    const plantVarieties = useGardenStore((state) => state.plantVarieties) as PlantVariety[];
    const [notes, setNotes] = useState('');
    const [plantInput, setPlantInput] = useState('');
    const [addToGoogle, setAddToGoogle] = useState(false);
    const [addToIcs, setAddToIcs] = useState(false);

    // Create a mapping for lookup
    const plantOptions = useMemo(() => {
        return gardenPlants.map(gp => {
            const variety = plantVarieties.find(v => v.id === gp.varietyId);
            const name = variety ? `${variety.crop} - ${variety.variety}` : 'Unknown';
            return { id: gp.id, name, varietyId: gp.varietyId };
        }).sort((a,b) => a.name.localeCompare(b.name));
    }, [gardenPlants, plantVarieties]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!notes.trim()) {
            alert('Please enter a task description.');
            return;
        }

        // Check if input matches an existing plant exactly
        const matchedPlant = plantOptions.find(p => p.name.toLowerCase() === plantInput.trim().toLowerCase());

        // Prepare data for store
        const taskData = {
            notes: notes.trim(),
            type: 'Custom' as const,
            dueDate: date.toISOString(),
            gardenPlantId: matchedPlant ? matchedPlant.id : undefined,
            varietyId: matchedPlant ? matchedPlant.varietyId : undefined,
            customCropName: matchedPlant ? undefined : (plantInput.trim() || undefined)
        };

        // Save to internal store
        onSave(taskData);

        // Handle External Calendars
        const varietyName = matchedPlant ? matchedPlant.name : (taskData.customCropName || '');
        
        // Mock task object for export functions since actual ID is generated in store reducer
        const mockTaskForExport = {
            ...taskData,
            id: `temp_${Date.now()}`,
            gardenId: '',
            completed: false
        } as Task;

        if (addToGoogle) {
            exportToGoogleCalendar(mockTaskForExport, varietyName);
        }
        if (addToIcs) {
            downloadIcsFile(mockTaskForExport, varietyName);
        }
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
                    autoFocus
                    required
                />
            </div>
            <div>
                <label htmlFor="plantInput" className="block text-sm font-semibold mb-1">Related Plant (Optional)</label>
                <input 
                    list="plant-options" 
                    id="plantInput" 
                    value={plantInput} 
                    onChange={(e) => setPlantInput(e.target.value)}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                    placeholder="Type plant name or select from list..."
                />
                <datalist id="plant-options">
                    {plantOptions.map(p => (
                        <option key={p.id} value={p.name} />
                    ))}
                </datalist>
                <p className="text-xs text-hp-brown/60 mt-1">You can type a custom name here if you haven't added the crop to your list yet.</p>
            </div>
            
            <div className="flex gap-4 pt-2 border-t border-hp-brown/10">
                <label className="flex items-center gap-2 text-sm text-hp-brown cursor-pointer select-none">
                    <input 
                        type="checkbox" 
                        checked={addToGoogle} 
                        onChange={(e) => setAddToGoogle(e.target.checked)}
                        className="rounded text-hp-green focus:ring-hp-green" 
                    />
                    Add to Google Calendar
                </label>
                <label className="flex items-center gap-2 text-sm text-hp-brown cursor-pointer select-none">
                    <input 
                        type="checkbox" 
                        checked={addToIcs} 
                        onChange={(e) => setAddToIcs(e.target.checked)}
                        className="rounded text-hp-green focus:ring-hp-green" 
                    />
                    Download for Apple/Outlook
                </label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">Add Task</button>
            </div>
        </form>
    );
}

const DayTasksView: React.FC<{
    tasks: Task[];
    onAddTask: () => void;
    onDeleteTask: (taskId: string) => void;
    plantVarietiesMap: Map<string, PlantVariety>;
}> = ({ tasks, onAddTask, onDeleteTask, plantVarietiesMap }) => {
    return (
        <div className="space-y-3">
            {tasks.length > 0 ? (
                <ul className="space-y-2 max-h-80 overflow-y-auto pr-2 -mr-2">
                    {tasks.map(task => {
                        const variety = task.varietyId ? plantVarietiesMap.get(task.varietyId) : null;
                        const varietyName = variety ? `${variety.crop} ${variety.variety}` : (task.customCropName || '');
                        
                        return (
                            <li key={task.id} className="flex flex-col p-3 rounded-md bg-hp-cream/60 border border-hp-brown/5">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold truncate">{task.notes || formatTaskType(task.type)}</p>
                                        {varietyName && (
                                            <p className="text-sm text-hp-brown/70">
                                                {variety?.sprite || '🌱'} {varietyName}
                                            </p>
                                        )}
                                    </div>
                                    {task.type === 'Custom' && (
                                        <button
                                            onClick={() => onDeleteTask(task.id)}
                                            className="w-5 h-5 flex-shrink-0 ml-2 flex items-center justify-center text-red-400 hover:text-red-600 transition-colors"
                                            aria-label="Delete task"
                                        >
                                            &times;
                                        </button>
                                    )}
                                </div>
                                <div className="flex gap-2 mt-2 pt-2 border-t border-hp-brown/5">
                                    <button 
                                        onClick={() => exportToGoogleCalendar(task, varietyName)}
                                        className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded flex items-center gap-1 hover:bg-gray-50 text-gray-600"
                                    >
                                        <CalendarIcon className="w-3 h-3" /> Google Cal
                                    </button>
                                    <button 
                                        onClick={() => downloadIcsFile(task, varietyName)}
                                        className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded flex items-center gap-1 hover:bg-gray-50 text-gray-600"
                                    >
                                        <CalendarIcon className="w-3 h-3" /> Apple/ICS
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-center text-hp-brown/70 py-4">No tasks for this day.</p>
            )}
            <div className="pt-4 border-t border-hp-brown/10">
                <button onClick={onAddTask} className="w-full flex items-center justify-center gap-2 bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">
                    <PlusIcon className="w-5 h-5" />
                    Add New Task
                </button>
            </div>
        </div>
    );
};


const CalendarMonth: React.FC<{
    displayDate: Date;
    tasksByDate: Map<string, Task[]>;
    plantVarietiesMap: Map<string, PlantVariety>;
    onDayClick: (date: Date) => void;
    onQuickAdd: (date: Date) => void;
}> = ({ displayDate, tasksByDate, plantVarietiesMap, onDayClick, onQuickAdd }) => {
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
                            className={`p-1 min-h-[6rem] relative cursor-pointer transition-colors group ${isCurrentMonth ? 'bg-white hover:bg-hp-yellow/20' : 'bg-gray-100/50 text-gray-400 hover:bg-gray-200/50'}`}
                        >
                            <span className={`absolute top-1 right-1 text-xs w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-hp-orange text-white font-bold' : ''}`}>
                                {date.getDate()}
                            </span>
                            
                            {/* Quick Add Button - Visible on Hover */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onQuickAdd(date);
                                }}
                                className="absolute top-1 left-1 w-6 h-6 flex items-center justify-center rounded-full bg-hp-green text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-hp-dark-green hover:scale-110 shadow-sm z-10"
                                title="Quick Add Task"
                            >
                                <PlusIcon className="w-3 h-3" />
                            </button>

                            <div className="mt-7 space-y-1">
                                {tasksForDay.map(task => {
                                    const variety = task.varietyId ? plantVarietiesMap.get(task.varietyId) : null;
                                    const varietyName = variety ? variety.crop : (task.customCropName || '');
                                    const details = taskTypeDetails[task.type];
                                    
                                    // Compact text logic
                                    let displayText = task.notes || formatTaskType(task.type);
                                    if (varietyName && !displayText.includes(varietyName)) {
                                        displayText = `${displayText} (${varietyName})`;
                                    }

                                    return (
                                        <div key={task.id} className="group relative">
                                            <div className={`text-[10px] p-1 rounded truncate ${details.color}`}>
                                                {variety?.sprite || details.emoji} {displayText}
                                            </div>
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
    type ModalView = 'list' | 'form';
    const [modalView, setModalView] = useState<ModalView>('list');
    const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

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

    const handlePrevMonth = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setDisplayDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };
    
    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
        setModalView('list');
        setIsModalOpen(true);
    };

    const handleQuickAdd = (date: Date) => {
        setSelectedDate(date);
        setModalView('form');
        setIsModalOpen(true);
    };

    const handleSaveTask = (taskData: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => {
        actions.addTask(taskData);
        setModalView('list');
    };
    
    const handleConfirmDelete = () => {
        if (confirmingDelete) {
            actions.deleteTask(confirmingDelete);
            setConfirmingDelete(null);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedDate(null);
    };
    
    const tasksForSelectedDay = selectedDate ? tasksByDate.get(selectedDate.toISOString().split('T')[0]) || [] : [];
    const modalTitle = modalView === 'list' && selectedDate
        ? `Tasks for ${selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
        : 'Add a Calendar Task';

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-serif text-hp-dark-green">Garden Calendar</h1>
            </div>
            <>
                <Card className="overflow-x-auto">
                    <div className="flex justify-between items-center mb-4 px-2">
                        <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-hp-brown/10" aria-label="Previous month"><ChevronLeftIcon className="w-6 h-6" /></button>
                        <div className="font-serif text-xl text-hp-dark-green">
                            {displayDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </div>
                        <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-hp-brown/10" aria-label="Next month"><ChevronRightIcon className="w-6 h-6" /></button>
                    </div>
                    <CalendarMonth 
                        displayDate={displayDate} 
                        tasksByDate={tasksByDate} 
                        plantVarietiesMap={plantVarietiesMap} 
                        onDayClick={handleDayClick} 
                        onQuickAdd={handleQuickAdd}
                    />
                </Card>

                <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={modalTitle}>
                    {selectedDate && modalView === 'list' && (
                        <DayTasksView
                            tasks={tasksForSelectedDay}
                            onAddTask={() => setModalView('form')}
                            onDeleteTask={(taskId) => setConfirmingDelete(taskId)}
                            plantVarietiesMap={plantVarietiesMap}
                        />
                    )}
                    {selectedDate && modalView === 'form' && (
                        <TaskForm
                            date={selectedDate}
                            onSave={handleSaveTask}
                            onCancel={() => setModalView('list')}
                        />
                    )}
                </Modal>

                <ConfirmModal
                    isOpen={!!confirmingDelete}
                    onClose={() => setConfirmingDelete(null)}
                    onConfirm={handleConfirmDelete}
                    title="Confirm Task Deletion"
                    message="Are you sure you want to delete this custom task? This action cannot be undone."
                />
            </>
        </div>
    );
};
