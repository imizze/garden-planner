
import React, { useState, useEffect, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Card } from '../components/ui/Card';
import { Link, useNavigate } from 'react-router-dom';
import { formatDate, formatTaskType, getSeedShelfLife, getCropIcon } from '../lib/utils';
import { CheckCircleIcon, BookIcon, GiftIcon, LeafIcon, PencilIcon, ClipboardListIcon, CloudIcon, PlusIcon, CalendarIcon } from '../components/icons';
import { GardenPlant, PlantVariety, Zone, Task, TaskType } from '../types';
import { calculatePlantingSchedule, PlantingGuideItem } from '../lib/schedule';
import { GENERIC_CROPS } from '../data/cropList';

const LocationCard: React.FC = () => {
    const garden = useGardenStore((state) => state.garden);
    const { updateGardenInfo } = useGardenStore((state) => state.actions);
    
    const [isEditing, setIsEditing] = useState(false);
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        zip: garden.zip,
        city: garden.city,
        zone: garden.zone,
        frostLast: garden.frostDate.last,
        frostFirst: garden.frostDate.first,
    });

    useEffect(() => {
        if (!isEditing) {
            setFormData({
                zip: garden.zip,
                city: garden.city,
                zone: garden.zone,
                frostLast: garden.frostDate.last,
                frostFirst: garden.frostDate.first,
            });
            setLocationError(null);
        }
    }, [garden, isEditing]);

    const fetchLocationData = async (zip: string) => {
        if (zip.length !== 5) return;
        setIsFetchingLocation(true);
        setLocationError(null);

        try {
            // 1. Fetch City & State
            const geoResponse = await fetch(`https://api.zippopotam.us/us/${zip}`);
            
            if (geoResponse.ok) {
                const geoData = await geoResponse.json();
                const place = geoData.places[0];
                const cityState = `${place['place name']}, ${place['state abbreviation']}`;
                setFormData(prev => ({ ...prev, city: cityState }));
            } else {
                setLocationError("Could not find city for this Zip.");
            }

            // 2. Fetch USDA Zone
            const zoneResponse = await fetch(`https://phzmapi.org/${zip}.json`);
            if (zoneResponse.ok) {
                const zoneData = await zoneResponse.json();
                const apiZone = zoneData.zone;
                if (apiZone) {
                     const validZones: Zone[] = ['5', '6', '7', '8', '9', '10'];
                     const zoneNumberMatch = String(apiZone).match(/\d+/);
                     if (zoneNumberMatch) {
                         const zoneNumber = zoneNumberMatch[0];
                         if (validZones.includes(zoneNumber as Zone)) {
                             setFormData(prev => ({ ...prev, zone: zoneNumber as Zone }));
                         }
                     }
                }
            }
        } catch (error) {
            console.error("Error fetching location data:", error);
            setLocationError("Connection error. Please check your internet or enter details manually.");
        } finally {
            setIsFetchingLocation(false);
        }
    };
    
    const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value.replace(/\D/g, '');
        setFormData(prev => ({ ...prev, zip: val }));
    };
    
    const handleZipBlur = () => {
        if (formData.zip.length === 5) {
            fetchLocationData(formData.zip);
        }
    };

    const handleSave = () => {
        updateGardenInfo({
            zip: formData.zip,
            city: formData.city,
            zone: formData.zone,
            frostDate: {
                last: formData.frostLast,
                first: formData.frostFirst,
            }
        });
        setIsEditing(false);
    };

    const zones: Zone[] = ['5', '6', '7', '8', '9', '10'];

    return (
        <Card title="Your Growing Climate">
            {!isEditing ? (
                <div className="space-y-3">
                    <div>
                        <p className="text-sm font-semibold text-hp-brown/70">Location</p>
                        <p className="text-lg font-serif text-hp-dark-green">{garden.city}, {garden.zip}</p>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-hp-brown/70">USDA Zone</p>
                        <p className="text-lg font-serif text-hp-dark-green">Zone {garden.zone}</p>
                    </div>
                     <div>
                        <p className="text-sm font-semibold text-hp-brown/70">Estimated Frost Dates</p>
                        <div className="text-sm text-hp-dark-green flex flex-col gap-1">
                            <div>
                                <span className="font-semibold text-hp-brown/80">Last (Spring): </span> 
                                <span className="font-bold">{formatDate(garden.frostDate.last)}</span>
                            </div>
                            <div>
                                <span className="font-semibold text-hp-brown/80">First (Fall): </span> 
                                <span className="font-bold">{formatDate(garden.frostDate.first)}</span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right pt-2">
                        <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 text-sm border border-hp-brown/40 text-hp-dark-green font-semibold py-1 px-3 rounded hover:bg-hp-brown/10 transition-colors ml-auto">
                            <PencilIcon className="w-4 h-4" /> Edit
                        </button>
                    </div>
                </div>
            ) : (
                 <div className="space-y-4">
                    <div>
                        <label htmlFor="zip" className="text-sm font-semibold text-hp-brown/70 block mb-1">Zip Code</label>
                        <div className="flex gap-2">
                             <input 
                                id="zip"
                                type="text" 
                                value={formData.zip} 
                                onChange={handleZipChange}
                                onBlur={handleZipBlur}
                                className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                                maxLength={5}
                                placeholder="e.g., 90210"
                            />
                            <button 
                                onClick={() => fetchLocationData(formData.zip)} 
                                disabled={isFetchingLocation || formData.zip.length !== 5}
                                className="bg-hp-green text-white px-3 rounded disabled:opacity-50 text-sm font-semibold"
                            >
                                {isFetchingLocation ? '...' : 'Find'}
                            </button>
                        </div>
                    </div>
                    {locationError && (
                        <p className="text-xs text-red-600 font-semibold">{locationError}</p>
                    )}
                    <div>
                        <label htmlFor="city" className="text-sm font-semibold text-hp-brown/70 block mb-1">City</label>
                        <input 
                            id="city"
                            type="text" 
                            value={formData.city}
                            onChange={(e) => setFormData(prev => ({...prev, city: e.target.value}))}
                            className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                            placeholder="e.g., Raleigh"
                        />
                    </div>
                     <div>
                        <label htmlFor="zone" className="text-sm font-semibold text-hp-brown/70 block mb-1">USDA Zone</label>
                        <select 
                            id="zone"
                            value={formData.zone} 
                            onChange={(e) => setFormData(prev => ({...prev, zone: e.target.value as Zone}))} 
                            className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                        >
                           {zones.map(z => <option key={z} value={z}>Zone {z}</option>)}
                        </select>
                        <p className="text-xs text-hp-brown/60 mt-1">Updates frost dates unless manually set below.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label htmlFor="frostLast" className="text-sm font-semibold text-hp-brown/70 block mb-1">Last Frost (Spring)</label>
                            <input 
                                id="frostLast"
                                type="date" 
                                value={formData.frostLast}
                                onChange={(e) => setFormData(prev => ({...prev, frostLast: e.target.value}))}
                                className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                            />
                        </div>
                        <div>
                            <label htmlFor="frostFirst" className="text-sm font-semibold text-hp-brown/70 block mb-1">First Frost (Fall)</label>
                            <input 
                                id="frostFirst"
                                type="date" 
                                value={formData.frostFirst}
                                onChange={(e) => setFormData(prev => ({...prev, frostFirst: e.target.value}))}
                                className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button onClick={() => setIsEditing(false)} className="bg-gray-200 text-gray-800 font-semibold py-1 px-3 rounded hover:bg-gray-300 transition-colors text-sm">Cancel</button>
                        <button onClick={handleSave} className="bg-hp-green text-white font-semibold py-1 px-3 rounded hover:bg-hp-dark-green transition-colors text-sm">Save</button>
                    </div>
                </div>
            )}
        </Card>
    );
};

const SmartAlerts: React.FC<{ garden: any }> = ({ garden }) => {
    // Simple logic to detect "seasons" based on Zone and current date
    const month = new Date().getMonth(); // 0-11
    const zone = garden.zone;
    
    // Determine heat risk for Zone 10 (approx May - Sept)
    const isHighHeat = (zone === '9' || zone === '10') && (month >= 4 && month <= 8);
    // Determine frost risk (approx Dec - Feb for mild zones, Nov - Mar for cold)
    const isFrostRisk = (zone === '5' || zone === '6' || zone === '7') && (month <= 3 || month >= 10);

    if (!isHighHeat && !isFrostRisk) return null;

    return (
        <div className={`rounded-lg p-4 mb-6 border-l-4 shadow-sm flex items-start gap-3 animate-fade-in ${isHighHeat ? 'bg-orange-50 border-orange-500' : 'bg-blue-50 border-blue-500'}`}>
            <CloudIcon className={`w-6 h-6 flex-shrink-0 ${isHighHeat ? 'text-orange-500' : 'text-blue-500'}`} />
            <div>
                <h4 className={`font-bold text-sm uppercase tracking-wide ${isHighHeat ? 'text-orange-800' : 'text-blue-800'}`}>
                    {isHighHeat ? 'High Heat Alert' : 'Frost Warning'}
                </h4>
                <p className="text-sm text-hp-brown mt-1">
                    {isHighHeat 
                        ? "Temperatures are rising! Ensure consistent watering, mulch beds to retain moisture, and consider providing afternoon shade for sensitive crops."
                        : "Frost is likely this month. Keep row covers handy and harvest tender crops before temps drop below freezing."
                    }
                </p>
            </div>
        </div>
    );
};

const SowingGuide: React.FC = () => {
    const garden = useGardenStore(state => state.garden);
    const { actions } = useGardenStore();
    const [showAll, setShowAll] = useState(false);
    
    const schedule = useMemo(() => {
        const fullSchedule = calculatePlantingSchedule(garden.frostDate.last);
        const now = new Date();
        const twoWeeksAgo = new Date(now);
        twoWeeksAgo.setDate(now.getDate() - 14);
        
        const fourWeeksFuture = new Date(now);
        fourWeeksFuture.setDate(now.getDate() + 28);

        // Filter for items relevant Now (recently passed or coming soon)
        return fullSchedule.filter(item => 
            item.plantingDate >= twoWeeksAgo && item.plantingDate <= fourWeeksFuture
        );
    }, [garden.frostDate.last]);

    const displaySchedule = showAll ? schedule : schedule.slice(0, 5);

    const handleAddToCalendar = (item: PlantingGuideItem) => {
        let taskType: TaskType = 'Custom';
        // Map method to TaskType
        if (item.method.toLowerCase().includes('sow')) taskType = 'StartOutdoors';
        else if (item.method.toLowerCase().includes('transplant')) taskType = 'Transplant';

        actions.addTask({
            title: `${item.vegetable}`,
            type: taskType,
            dueDate: item.plantingDate.toISOString(),
            startDate: item.plantingDate.toISOString(),
            notes: `Scheduled via Sowing Guide: ${item.method}`,
            customCropName: item.vegetable
        });
        
        alert(`Added "${item.method} ${item.vegetable}" to your Calendar for ${item.plantingDate.toLocaleDateString()}!`);
    };

    if (schedule.length === 0) return null;

    return (
        <Card title="Sowing Guide (Next 30 Days)">
            <div className="grid grid-cols-2 gap-3">
                {displaySchedule.map((item, idx) => (
                    <div key={idx} className="flex flex-col bg-white border border-hp-brown/10 rounded-md p-3 shadow-sm hover:shadow-md transition-shadow relative group">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xl">{getCropIcon(item.vegetable)}</span>
                                <span className="bg-hp-green/10 text-hp-dark-green text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                                    {item.plantingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                            </div>
                            <button 
                                onClick={() => handleAddToCalendar(item)}
                                className="text-hp-green hover:bg-hp-green hover:text-white border border-hp-green rounded-full p-1 transition-colors"
                                title={`Add ${item.vegetable} task to Calendar`}
                            >
                                <CalendarIcon className="w-3 h-3" />
                            </button>
                        </div>
                        <p className="font-bold text-hp-brown text-sm leading-tight">{item.vegetable}</p>
                        <p className="text-[10px] text-hp-brown/60 mt-1 uppercase tracking-wide">{item.method}</p>
                    </div>
                ))}
            </div>
            
            {schedule.length > 5 && (
                <div className="mt-3 text-center">
                    <button 
                        onClick={() => setShowAll(!showAll)}
                        className="text-xs font-bold text-hp-green hover:text-hp-dark-green uppercase tracking-wide"
                    >
                        {showAll ? 'Show Less' : `View All (${schedule.length})`}
                    </button>
                </div>
            )}

            <div className="mt-4 text-center border-t border-hp-brown/5 pt-2">
                <Link to="/help" className="text-xs text-hp-brown/50 hover:text-hp-green">Based on Frost Date: {formatDate(garden.frostDate.last)}</Link>
            </div>
        </Card>
    );
};

export const Dashboard: React.FC = () => {
    const { garden, tasks, journalEntries, harvestEntries, gardenPlants, plantVarieties } = useGardenStore();
    const navigate = useNavigate();

    const upcomingTasks = tasks
        .filter(task => !task.completed)
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 5);

    const recentJournalEntries = [...journalEntries]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 3);

    const totalHarvests = harvestEntries.length;
    
    // Explicitly type the Maps to avoid 'unknown' inference in TypeScript
    const gardenPlantsMap = new Map<string, GardenPlant>(gardenPlants.map(gp => [gp.id, gp]));
    const plantVarietiesMap = new Map<string, PlantVariety>(plantVarieties.map(v => [v.id, v]));

    return (
        <div>
            <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                    <h1 className="text-4xl font-serif text-hp-dark-green mb-2">Dashboard</h1>
                    <p className="text-lg text-hp-brown/80">Welcome back to {garden.name}!</p>
                </div>
            </div>

            <SmartAlerts garden={garden} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-1 space-y-6">
                    <LocationCard />
                    <SowingGuide />
                </div>
                <div className="lg:col-span-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                        <Link to="/todos" className="block transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl rounded-lg">
                            <Card title="Pending Tasks" className="flex items-center justify-between h-full">
                                <div>
                                    <p className="text-4xl font-serif text-hp-orange">{tasks.filter(t => !t.completed).length}</p>
                                    <p className="text-sm text-hp-brown/70">tasks need attention.</p>
                                </div>
                                <CheckCircleIcon className="w-12 h-12 text-hp-orange/30" />
                            </Card>
                        </Link>
                        <Link to="/harvest" className="block transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl rounded-lg">
                            <Card title="Harvests Logged" className="flex items-center justify-between h-full">
                                <div>
                                    <p className="text-4xl font-serif text-hp-green">{totalHarvests}</p>
                                    <p className="text-sm text-hp-brown/70">entries this season.</p>
                                </div>
                                <GiftIcon className="w-12 h-12 text-hp-green/30" />
                            </Card>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card title="Upcoming To-Dos">
                            {upcomingTasks.length > 0 ? (
                                <ul className="space-y-3">
                                    {upcomingTasks.map(task => {
                                        const variety = task.varietyId ? plantVarietiesMap.get(task.varietyId) : null;
                                        const isOverdue = !task.completed && new Date(task.dueDate) < new Date();
                                        const cropName = variety ? variety.crop : (task.customCropName || 'General');
                                        return (
                                            <li key={task.id} className="flex gap-3 items-center p-2 rounded-md bg-hp-cream/60">
                                                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm shrink-0">
                                                    {getCropIcon(cropName)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold">{formatTaskType(task.type)} {variety ? `${variety.variety}` : ''}</p>
                                                    <p className={`text-sm ${isOverdue ? 'text-hp-orange font-semibold' : 'text-hp-brown/70'}`}>{formatDate(task.dueDate)}</p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <div className="text-hp-brown/70 text-center py-6 flex flex-col items-center">
                                    <CheckCircleIcon className="w-12 h-12 text-hp-brown/20 mb-3" />
                                    <p className="mb-4 text-sm">No upcoming tasks.</p>
                                    <button 
                                        onClick={() => navigate('/todos')}
                                        className="bg-hp-green text-white text-sm font-bold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors"
                                    >
                                        + Add First Task
                                    </button>
                                </div>
                            )}
                            {upcomingTasks.length > 0 && (
                                <div className="mt-4 text-right">
                                    <Link to="/todos" className="text-hp-green font-semibold hover:underline">View All To-Dos &rarr;</Link>
                                </div>
                            )}
                        </Card>

                        <Card title="Recent Journal Entries">
                            {recentJournalEntries.length > 0 ? (
                                <ul className="space-y-3">
                                    {recentJournalEntries.map(entry => {
                                        const gardenPlant = entry.gardenPlantId ? gardenPlantsMap.get(entry.gardenPlantId) : null;
                                        const variety = gardenPlant ? plantVarietiesMap.get(gardenPlant.varietyId) : null;
                                        const cropName = variety ? variety.crop : (entry.cropName || 'General');
                                        return (
                                        <li key={entry.id} className="p-2 rounded-md bg-hp-cream/60 flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm shrink-0">
                                                {getCropIcon(cropName)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start text-sm mb-1">
                                                    <p className="font-semibold truncate">{entry.type} {variety ? `${variety.variety}` : ''}</p>
                                                    <p className="text-hp-brown/70 whitespace-nowrap">{formatDate(entry.date)}</p>
                                                </div>
                                                <p className="text-sm text-hp-brown truncate">{entry.text}</p>
                                            </div>
                                        </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <div className="text-hp-brown/70 text-center py-6 flex flex-col items-center">
                                    <BookIcon className="w-12 h-12 text-hp-brown/20 mb-3" />
                                    <p className="mb-4 text-sm">No entries yet.</p>
                                    <button 
                                        onClick={() => navigate('/journal')}
                                        className="bg-hp-green text-white text-sm font-bold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors"
                                    >
                                        + Write Entry
                                    </button>
                                </div>
                            )}
                            {recentJournalEntries.length > 0 && (
                                <div className="mt-4 text-right">
                                    <Link to="/journal" className="text-hp-green font-semibold hover:underline">View Full Journal &rarr;</Link>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};
