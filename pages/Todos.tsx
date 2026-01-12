
import React, { useState, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Task, GardenPlant, PlantVariety, TaskType } from '../types';
import { formatDate, formatTaskType, getCropIcon } from '../lib/utils';
import { CheckCircleIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '../components/icons';
import { Modal } from '../components/ui/Modal';
import { GENERIC_CROPS } from '../data/cropList';

// --- Types & Constants ---

type FilterCategory = 'All' | 'StartIndoors' | 'Transplant' | 'StartOutdoors' | 'Care' | 'Prep' | 'Harvest';

const CATEGORIES: { id: FilterCategory; label: string; color: string }[] = [
    { id: 'All', label: 'All To Dos', color: 'bg-gray-200 border-gray-400' },
    { id: 'StartIndoors', label: 'Start Indoors', color: 'bg-slate-400 border-slate-600' }, // Muted Blue-ish
    { id: 'Transplant', label: 'Transplant Outdoors', color: 'bg-teal-700 border-teal-800' }, // Dark Teal
    { id: 'StartOutdoors', label: 'Start Outdoors', color: 'bg-hp-green border-green-800' }, // Green
    { id: 'Care', label: 'Care', color: 'bg-yellow-600 border-yellow-800' }, // Yellow-Brown/Limeish
    { id: 'Prep', label: 'Prep', color: 'bg-amber-800 border-amber-950' }, // Brown
    { id: 'Harvest', label: 'Harvest', color: 'bg-orange-600 border-orange-800' }, // Orange
];

const getTaskGroup = (type: TaskType): FilterCategory => {
    switch(type) {
        case 'StartIndoors': return 'StartIndoors';
        case 'Transplant': return 'Transplant';
        case 'StartOutdoors': return 'StartOutdoors';
        case 'Harvest': return 'Harvest';
        case 'Prep': return 'Prep';
        case 'Care': 
        case 'Water':
        case 'Fertilize': 
            return 'Care';
        default: return 'All'; // Custom goes to All or general list
    }
};

// Task Type Options for Dropdown
const TASK_TYPE_GROUPS = [
    {
        label: 'Sow Indoors',
        options: ['Sow Indoors: Greenhouse', 'Sow Indoors: Chit', 'Sow Indoors: Germinate', 'Sow Indoors: Thinning', 'Sow Indoors: Replant', 'Sow Indoors: Seedlings', 'Sow Indoors: Start From Cuttings']
    },
    {
        label: 'Transplant',
        options: ['Transplant: Fertilizing', 'Harden Off']
    },
    {
        label: 'Prep',
        options: ['Prep: Soil']
    },
    {
        label: 'Care',
        options: ['Care: Side Dressing', 'Care: Watering', 'Care: Weeding', 'Care: Thinning', 'Care: Pruning', 'Care: Protecting']
    },
    {
        label: 'Harvest',
        options: ['Harvest: Whole Fruit', 'Harvest: Whole Plant', 'Harvest: Cut & Come Again']
    }
];

// Helper to map complex strings to simple TaskType
const mapStringToTaskType = (str: string): TaskType => {
    if (str.includes('Sow Indoors')) return 'StartIndoors';
    if (str.includes('Transplant') || str.includes('Harden')) return 'Transplant';
    if (str.includes('Prep')) return 'Prep';
    if (str.includes('Harvest')) return 'Harvest';
    if (str.includes('Water')) return 'Water';
    if (str.includes('Fertiliz')) return 'Fertilize';
    return 'Care';
};

// Reuse Calendar Export Logic
const downloadIcsFile = (tasks: Task[], varieties: PlantVariety[]) => {
    let events = '';
    tasks.forEach(task => {
        const variety = task.varietyId ? varieties.find(v => v.id === task.varietyId) : null;
        const varietyName = variety ? `${variety.crop} ${variety.variety}` : (task.customCropName || '');
        const title = `${task.title || formatTaskType(task.type)}: ${varietyName}`;
        const description = task.notes || `Garden Task for ${varietyName}`;
        const dateStr = task.dueDate.split('T')[0].replace(/-/g, '');
        events += `BEGIN:VEVENT
UID:${task.id}@harvestpak.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART;VALUE=DATE:${dateStr}
DTEND;VALUE=DATE:${dateStr}
SUMMARY:${title}
DESCRIPTION:${description}
END:VEVENT
`;
    });

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//HarvestPak//Garden Planner//EN
${events}END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'harvestpak_todos.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// --- Components ---

const AddTaskForm: React.FC<{
    onSave: (taskData: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => void;
    onCancel: () => void;
}> = ({ onSave, onCancel }) => {
    const gardenPlants = useGardenStore((state) => state.gardenPlants) as GardenPlant[];
    const plantVarieties = useGardenStore((state) => state.plantVarieties) as PlantVariety[];
    
    // Default Dates
    const today = new Date().toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        plantSelection: '', // Can be a GardenPlantID or "GENERIC:CropName"
        taskTypeString: '',
        startDate: today,
        endDate: today,
        title: '',
        notes: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const plantOptions = useMemo(() => {
        return gardenPlants.map(gp => {
            const variety = plantVarieties.find(v => v.id === gp.varietyId);
            const name = variety ? `${variety.crop} : ${variety.variety}` : 'Unknown';
            return { id: gp.id, name, varietyId: gp.varietyId };
        }).sort((a,b) => a.name.localeCompare(b.name));
    }, [gardenPlants, plantVarieties]);

    const genericOptions = useMemo(() => {
        return [...GENERIC_CROPS].sort((a, b) => a.name.localeCompare(b.name));
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Infer Type from the dropdown selection or default to Custom
        const derivedType = formData.taskTypeString ? mapStringToTaskType(formData.taskTypeString) : 'Custom';
        
        let gardenPlantId: string | undefined;
        let varietyId: string | undefined;
        let customCropName: string | undefined;

        if (formData.plantSelection.startsWith('GENERIC:')) {
            // Generic Crop selected
            customCropName = formData.plantSelection.replace('GENERIC:', '');
        } else if (formData.plantSelection) {
            // Specific Garden Plant selected
            gardenPlantId = formData.plantSelection;
            const matchedPlant = plantOptions.find(p => p.id === gardenPlantId);
            if (matchedPlant) {
                varietyId = matchedPlant.varietyId;
            }
        } else {
            // General Task
            customCropName = 'General';
        }

        // If title is empty, use task type string
        const finalTitle = formData.title.trim() || formData.taskTypeString || 'Custom Task';

        onSave({
            title: finalTitle,
            notes: formData.notes.trim(),
            type: derivedType,
            startDate: new Date(formData.startDate).toISOString(),
            dueDate: new Date(formData.endDate).toISOString(),
            gardenPlantId,
            varietyId,
            customCropName,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-bold text-hp-brown mb-1">Plant:</label>
                <select 
                    name="plantSelection" 
                    value={formData.plantSelection} 
                    onChange={handleChange}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                >
                    <option value="">Select Plant (Optional)</option>
                    
                    {plantOptions.length > 0 && (
                        <optgroup label="My Garden">
                            {plantOptions.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                    )}
                    
                    <optgroup label="All Crops">
                        {genericOptions.map(c => <option key={c.name} value={`GENERIC:${c.name}`}>{c.name}</option>)}
                    </optgroup>
                </select>
            </div>

            <div>
                <label className="block text-sm font-bold text-hp-brown mb-1">Task Type:</label>
                <select 
                    name="taskTypeString" 
                    value={formData.taskTypeString} 
                    onChange={handleChange}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                >
                    <option value="">Select Task Type</option>
                    {TASK_TYPE_GROUPS.map(group => (
                        <optgroup key={group.label} label={group.label}>
                            {group.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </optgroup>
                    ))}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold text-hp-brown mb-1">Start date:</label>
                    <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-hp-brown mb-1">End date:</label>
                    <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                        className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-hp-brown mb-1">Title:</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                    placeholder="Short description..."
                />
            </div>

            <div>
                <label className="block text-sm font-bold text-hp-brown mb-1">Note:</label>
                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="w-full p-2 border border-hp-brown/30 rounded bg-white h-24 resize-none"
                />
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="text-hp-brown/70 font-semibold py-2 px-4 hover:text-hp-brown">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-bold py-2 px-6 rounded shadow-sm hover:bg-hp-dark-green transition-colors">Add</button>
            </div>
        </form>
    );
};

const TaskRow: React.FC<{ task: Task, variety?: PlantVariety | null, onToggle: (id: string) => void }> = ({ task, variety, onToggle }) => {
    const isOverdue = !task.completed && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
    
    // Get crop image placeholder
    const cropName = variety ? variety.crop : (task.customCropName || 'General');

    // Date formatting logic
    const start = new Date(task.startDate || task.dueDate);
    const end = new Date(task.dueDate);
    const isRange = start.getTime() !== end.getTime();
    
    const dateDisplay = isRange 
        ? `${formatDate(task.startDate || task.dueDate)} - ${formatDate(task.dueDate)}`
        : `Due On ${formatDate(task.dueDate)}`;

    return (
        <div className="flex items-center border-b border-hp-brown/10 py-3 last:border-b-0 hover:bg-hp-cream/30 transition-colors">
            {/* Left: Icon & Plant Info */}
            <div className="w-1/4 flex items-center gap-3 pl-4">
                <div className="w-10 h-10 rounded-full bg-hp-green/10 flex items-center justify-center text-2xl shrink-0 border border-hp-green/20 shadow-sm">
                    {getCropIcon(cropName)}
                </div>
                <div className="min-w-0">
                    <p className="font-bold text-hp-dark-green text-sm truncate">{variety?.crop || task.customCropName || 'General'}</p>
                    <p className="text-xs text-hp-brown/60 truncate">{variety ? variety.variety : (task.customCropName ? 'Generic' : 'Task')}</p>
                </div>
            </div>

            {/* Middle: Task Details */}
            <div className="flex-1 px-4 border-l border-hp-brown/5">
                <p className={`font-bold text-sm ${task.completed ? 'text-hp-brown/40 line-through' : 'text-orange-700'}`}>
                    {task.title || formatTaskType(task.type)} [+]
                </p>
                <p className={`text-xs mt-0.5 ${task.completed ? 'text-hp-brown/30' : 'text-hp-brown'}`}>
                    {task.notes || ''}
                </p>
                <p className={`text-xs mt-1 font-semibold ${isOverdue ? 'text-red-500' : 'text-hp-brown/50'}`}>
                    {dateDisplay}
                </p>
            </div>

            {/* Right: Actions */}
            <div className="w-24 flex items-center justify-end gap-3 pr-4">
                <button 
                    onClick={() => downloadIcsFile([task], variety ? [variety] : [])}
                    className="p-1.5 rounded hover:bg-hp-brown/10 text-hp-brown/40 hover:text-hp-brown transition-colors"
                    title="Add to Calendar"
                >
                    <CalendarIcon className="w-5 h-5" />
                </button>
                <button 
                    onClick={() => onToggle(task.id)}
                    className="p-1 rounded-full transition-colors"
                    title={task.completed ? "Mark Incomplete" : "Mark Complete"}
                >
                    <CheckCircleIcon className={`w-8 h-8 ${task.completed ? 'text-hp-green' : 'text-gray-300 hover:text-hp-green/50'}`} />
                </button>
            </div>
        </div>
    );
};

export const Todos: React.FC = () => {
    const { tasks, plantVarieties, actions } = useGardenStore();
    
    // State
    const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
    const [viewMode, setViewMode] = useState<'week' | 'month'>('month');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Filters
    const [showCustomOnly, setShowCustomOnly] = useState(false);
    const [hideCompleted, setHideCompleted] = useState(false);
    const [hideWatering, setHideWatering] = useState(false);

    // Filter Logic
    const filteredTasks = useMemo(() => {
        let filtered = tasks;

        // 1. Category Filter (Sidebar)
        if (selectedCategory !== 'All') {
            if (selectedCategory === 'Care') {
                filtered = filtered.filter(t => ['Care', 'Water', 'Fertilize'].includes(t.type));
            } else {
                filtered = filtered.filter(t => t.type === selectedCategory);
            }
        }

        // 2. Checkbox Filters
        if (showCustomOnly) filtered = filtered.filter(t => t.type === 'Custom');
        if (hideCompleted) filtered = filtered.filter(t => !t.completed);
        if (hideWatering) filtered = filtered.filter(t => t.type !== 'Water');

        // 3. Date Range Filter
        const start = new Date(currentDate);
        const end = new Date(currentDate);
        
        if (viewMode === 'month') {
            start.setDate(1); // 1st of month
            end.setMonth(end.getMonth() + 1, 0); // Last of month
        } else {
            // Week View: Start from current day, go +7
            // Or align to Sunday? Let's align to start of week (Sunday)
            const day = start.getDay();
            const diff = start.getDate() - day; // adjust when day is sunday
            start.setDate(diff);
            end.setDate(start.getDate() + 6);
        }
        
        // Normalize time
        start.setHours(0,0,0,0);
        end.setHours(23,59,59,999);

        return filtered.filter(t => {
            const d = new Date(t.dueDate);
            return d >= start && d <= end;
        }).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    }, [tasks, selectedCategory, showCustomOnly, hideCompleted, hideWatering, viewMode, currentDate]);

    // Grouping
    const groupedTasks = useMemo(() => {
        const groups: Record<string, Task[]> = {};
        
        if (selectedCategory !== 'All') {
            // If specific category selected, grouping is redundant but we keep structure
            groups[CATEGORIES.find(c => c.id === selectedCategory)?.label || 'Tasks'] = filteredTasks;
        } else {
            // Group by category if "All"
            filteredTasks.forEach(task => {
                const groupKey = getTaskGroup(task.type);
                const label = CATEGORIES.find(c => c.id === groupKey)?.label || 'Other';
                if (!groups[label]) groups[label] = [];
                groups[label].push(task);
            });
        }
        return groups;
    }, [filteredTasks, selectedCategory]);

    // Handlers
    const handleNav = (dir: -1 | 1) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() + dir);
        } else {
            newDate.setDate(newDate.getDate() + (dir * 7));
        }
        setCurrentDate(newDate);
    };

    const handleSaveTask = (taskData: Omit<Task, 'id' | 'gardenId' | 'completed' | 'isGenerated'>) => {
        actions.addTask(taskData);
        setIsModalOpen(false);
    };

    const activeGroups = Object.keys(groupedTasks).filter(k => groupedTasks[k].length > 0);

    return (
        <div className="flex flex-col h-[calc(100vh-100px)]"> {/* Constrain height for scrolling */}
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end border-b-2 border-hp-brown/10 pb-4 mb-4 shrink-0">
                <h1 className="text-3xl font-serif text-hp-dark-green">To Do List</h1>
                
                <div className="flex items-center gap-6">
                    {/* View Toggle */}
                    <div className="flex items-center gap-2 text-sm">
                        <label className="flex items-center gap-1 cursor-pointer">
                            <input 
                                type="radio" 
                                name="viewMode" 
                                checked={viewMode === 'week'} 
                                onChange={() => setViewMode('week')}
                                className="text-hp-green focus:ring-hp-green"
                            />
                            Week
                        </label>
                        <label className="flex items-center gap-1 cursor-pointer">
                            <input 
                                type="radio" 
                                name="viewMode" 
                                checked={viewMode === 'month'} 
                                onChange={() => setViewMode('month')}
                                className="text-hp-green focus:ring-hp-green"
                            />
                            Month
                        </label>
                    </div>

                    {/* Date Nav */}
                    <div className="flex items-center gap-2 bg-white px-2 py-1 rounded shadow-sm border border-hp-brown/10">
                        <button onClick={() => handleNav(-1)} className="hover:text-hp-green"><ChevronLeftIcon className="w-5 h-5" /></button>
                        <span className="font-serif font-bold min-w-[140px] text-center text-hp-brown">
                            {viewMode === 'month' 
                                ? currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                : `Week of ${currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                            }
                        </span>
                        <button onClick={() => handleNav(1)} className="hover:text-hp-green"><ChevronRightIcon className="w-5 h-5" /></button>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 gap-6 overflow-hidden">
                {/* Left Sidebar */}
                <div className="w-64 flex flex-col gap-6 shrink-0 overflow-y-auto pr-2">
                    {/* Categories */}
                    <div className="bg-white border border-hp-brown/10 rounded-sm shadow-sm">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`w-full text-left px-4 py-3 text-sm flex items-center gap-3 border-l-4 hover:bg-gray-50 transition-colors ${selectedCategory === cat.id ? 'bg-hp-cream/50 font-bold' : 'text-hp-brown/70'}`}
                                style={{ borderLeftColor: selectedCategory === cat.id ? undefined : 'transparent' }} // Reset if not active to rely on class? No, dynamic styles:
                            >
                                <div className={`w-3 h-3 ${cat.color} border shadow-sm`}></div>
                                {cat.label}
                                {selectedCategory === cat.id && <span className="ml-auto text-xs">→</span>}
                            </button>
                        ))}
                    </div>

                    {/* Filters */}
                    <div className="space-y-2 px-2">
                        <label className="flex items-center gap-2 text-xs text-hp-brown cursor-pointer">
                            <input type="checkbox" checked={showCustomOnly} onChange={e => setShowCustomOnly(e.target.checked)} className="rounded text-hp-green focus:ring-hp-green" />
                            Show Custom To Dos only
                        </label>
                        <label className="flex items-center gap-2 text-xs text-hp-brown cursor-pointer">
                            <input type="checkbox" checked={hideCompleted} onChange={e => setHideCompleted(e.target.checked)} className="rounded text-hp-green focus:ring-hp-green" />
                            Hide Completed To Dos
                        </label>
                        <label className="flex items-center gap-2 text-xs text-hp-brown cursor-pointer">
                            <input type="checkbox" checked={hideWatering} onChange={e => setHideWatering(e.target.checked)} className="rounded text-hp-green focus:ring-hp-green" />
                            Hide Watering & Weeding
                        </label>
                        
                        <button 
                            onClick={() => downloadIcsFile(filteredTasks, plantVarieties)}
                            className="text-xs text-hp-green hover:underline mt-4 block text-left"
                        >
                            Put my To Dos for this garden on my personal calendar
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 bg-white border-2 border-hp-brown/10 rounded-lg shadow-sm flex flex-col h-full">
                    {/* Header */}
                    <div className="p-4 border-b border-hp-brown/10 flex justify-between items-center bg-hp-cream/30">
                        <h2 className="text-xl font-serif text-hp-dark-green">
                            {CATEGORIES.find(c => c.id === selectedCategory)?.label || 'All Tasks'}
                        </h2>
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-1 text-sm font-bold text-hp-green hover:text-hp-dark-green">
                            <PlusIcon className="w-4 h-4" /> Add a Custom Todo
                        </button>
                    </div>

                    {/* List Content */}
                    <div className="flex-1 overflow-y-auto p-4">
                        {activeGroups.length > 0 ? (
                            activeGroups.map(groupLabel => (
                                <div key={groupLabel} className="mb-8 last:mb-0">
                                    <h3 className="font-bold text-hp-orange text-sm mb-2 uppercase tracking-wide">{groupLabel}</h3>
                                    <div className="border-t border-x border-hp-brown/10 rounded-sm">
                                        {groupedTasks[groupLabel].map(task => {
                                            const variety = task.varietyId ? plantVarieties.find(v => v.id === task.varietyId) : null;
                                            return <TaskRow key={task.id} task={task} variety={variety} onToggle={actions.toggleTaskCompleted} />;
                                        })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 text-hp-brown/50">
                                <p>No tasks found for this period.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Todo">
                <AddTaskForm onSave={handleSaveTask} onCancel={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};
