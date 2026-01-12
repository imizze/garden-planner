
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useGardenStore } from '../store/gardenStore';
import { Modal } from '../components/ui/Modal';
import { GardenPlant, PlantStage, FertilizerType, PlantVariety } from '../types';
import { PlusIcon, PencilIcon } from '../components/icons';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { GENERIC_CROPS } from '../data/cropList';
import { getSeedShelfLife, getCropIcon } from '../lib/utils';

const PlantForm: React.FC<{
    plant?: GardenPlant;
    onSave: (plantData: any) => void;
    onCancel: () => void;
    onDelete?: (plantId: string) => void;
}> = ({ plant, onSave, onCancel, onDelete }) => {
    const { plantVarieties, actions } = useGardenStore();
    const [mode, setMode] = useState<'existing' | 'new'>('existing');
    
    // Form Data
    const [formData, setFormData] = useState({
        varietyId: '',
        count: 1,
        stage: 'Seedling' as PlantStage,
        fertilizerType: 'Organic' as FertilizerType
    });
    const [newCropName, setNewCropName] = useState('');

    useEffect(() => {
        if (plant) {
            setFormData({
                varietyId: plant.varietyId,
                count: plant.count,
                stage: plant.stage,
                fertilizerType: plant.fertilizerType,
            });
            setMode('existing');
        } else {
            // Default to 'new' if user has no varieties yet to encourage easy onboarding
            if (plantVarieties.length === 0) setMode('new');
        }
    }, [plant, plantVarieties.length]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'count' ? Number(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (mode === 'existing') {
            if (!formData.varietyId) {
                alert('Please select a crop variety.');
                return;
            }
            onSave({ ...plant, ...formData });
        } else {
            // Create a new variety on the fly
            if (!newCropName) {
                alert('Please select a crop type.');
                return;
            }
            
            const cropInfo = GENERIC_CROPS.find(c => c.name === newCropName);
            const spacing = cropInfo?.defaultSpacing || 12;
            const newId = `var_quick_${Date.now()}`;
            
            // 1. Create Variety
            actions.addPlantVariety({
                id: newId,
                crop: newCropName,
                variety: 'Standard',
                sprite: '',
                tags: ['quick-add'],
                spacing: { inRowInches: spacing, betweenRowsInches: spacing },
                schedules: {},
                shelfLife: cropInfo?.shelfLifeYears || getSeedShelfLife(newCropName),
                quantityOwned: 0
            });

            // 2. Save Plant linked to new variety
            onSave({
                ...plant,
                ...formData,
                varietyId: newId
            });
        }
    };

    const getVarietyDetails = (id: string): PlantVariety | undefined => plantVarieties.find(v => v.id === id);
    
    const sortedVarieties = useMemo(() => {
        return [...plantVarieties].sort((a, b) => {
            const nameA = `${a.crop} - ${a.variety}`.toLowerCase();
            const nameB = `${b.crop} - ${b.variety}`.toLowerCase();
            return nameA.localeCompare(nameB);
        });
    }, [plantVarieties]);

    const sortedGenericCrops = useMemo(() => [...GENERIC_CROPS].sort((a,b) => a.name.localeCompare(b.name)), []);

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {!plant && (
                <div className="flex bg-hp-brown/10 p-1 rounded-lg mb-4">
                    <button 
                        type="button"
                        onClick={() => setMode('existing')} 
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mode === 'existing' ? 'bg-white shadow text-hp-dark-green' : 'text-hp-brown/60 hover:text-hp-brown'}`}
                    >
                        From Seed Bank
                    </button>
                    <button 
                        type="button"
                        onClick={() => setMode('new')} 
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${mode === 'new' ? 'bg-white shadow text-hp-dark-green' : 'text-hp-brown/60 hover:text-hp-brown'}`}
                    >
                        Quick Add Library
                    </button>
                </div>
            )}

            {mode === 'existing' ? (
                <div>
                    <label htmlFor="varietyId" className="block text-sm font-semibold mb-1">Select from My Seeds</label>
                    <select name="varietyId" id="varietyId" value={formData.varietyId} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white disabled:bg-gray-100" disabled={!!plant}>
                        <option value="" disabled>Select a variety</option>
                        {sortedVarieties.map(v => <option key={v.id} value={v.id}>{v.crop} - {v.variety}</option>)}
                    </select>
                    {plantVarieties.length === 0 && (
                        <p className="text-xs text-orange-600 mt-1">Your seed bank is empty. Switch to "Quick Add" above.</p>
                    )}
                </div>
            ) : (
                <div>
                    <label htmlFor="newCropName" className="block text-sm font-semibold mb-1">Select Crop Type</label>
                    <input 
                        list="generic-crops" 
                        value={newCropName} 
                        onChange={(e) => setNewCropName(e.target.value)} 
                        className="w-full p-2 border border-hp-brown/30 rounded bg-white"
                        placeholder="e.g. Tomato"
                    />
                    <datalist id="generic-crops">
                        {sortedGenericCrops.map(c => <option key={c.name} value={c.name} />)}
                    </datalist>
                    <p className="text-xs text-hp-brown/60 mt-1">This will add a generic "{newCropName}" to your list.</p>
                </div>
            )}

            {mode === 'existing' && formData.varietyId && getVarietyDetails(formData.varietyId) && (
                 <div className="text-xs p-2 bg-hp-cream rounded border border-hp-brown/10">
                    Spacing: {getVarietyDetails(formData.varietyId)?.spacing.inRowInches}" in-row, {getVarietyDetails(formData.varietyId)?.spacing.betweenRowsInches}" between rows.
                 </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="count" className="block text-sm font-semibold mb-1">Quantity</label>
                    <input type="number" name="count" id="count" value={formData.count} onChange={handleChange} min="1" className="w-full p-2 border border-hp-brown/30 rounded bg-white" />
                </div>
                <div>
                    <label htmlFor="stage" className="block text-sm font-semibold mb-1">Current Stage</label>
                    <select name="stage" id="stage" value={formData.stage} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white">
                        <option>Seedling</option>
                        <option>Transplant</option>
                        <option>Vegetative</option>
                        <option>Flowering</option>
                        <option>Fruiting</option>
                        <option>Harvest</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-between items-center pt-4">
                <div>
                    {plant && onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(plant.id)}
                            className="bg-red-600 text-white font-semibold py-2 px-4 rounded hover:bg-red-700 transition-colors"
                            aria-label="Delete this crop"
                        >
                            Delete
                        </button>
                    )}
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                    <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">Save Crop</button>
                </div>
            </div>
        </form>
    );
};

export const Plants: React.FC = () => {
    // FIX: Cast array types from the store to prevent 'unknown' type errors.
    const gardenPlants = useGardenStore((state) => state.gardenPlants) as GardenPlant[];
    const plantVarieties = useGardenStore((state) => state.plantVarieties) as PlantVariety[];
    const actions = useGardenStore((state) => state.actions);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlant, setEditingPlant] = useState<GardenPlant | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

    const sortedGardenPlants = useMemo(() => {
        const plantVarietiesMap = new Map(plantVarieties.map(v => [v.id, v]));
        return [...gardenPlants].sort((a, b) => {
            const varietyA = plantVarietiesMap.get(a.varietyId);
            const varietyB = plantVarietiesMap.get(b.varietyId);
            if (!varietyA || !varietyB) return 0;

            const nameA = `${varietyA.crop} ${varietyA.variety}`.toLowerCase();
            const nameB = `${varietyB.crop} ${varietyB.variety}`.toLowerCase();
            return nameA.localeCompare(nameB);
        });
    }, [gardenPlants, plantVarieties]);

    const handleOpenAddModal = () => {
        setEditingPlant(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (plant: GardenPlant) => {
        setEditingPlant(plant);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPlant(null);
    };
    
    const handleSave = (plantData: any) => {
        if (plantData.id) {
            actions.updateGardenPlant(plantData);
        } else {
            actions.addGardenPlant(plantData);
        }
        handleCloseModal();
    };

    const handleConfirmDelete = () => {
        if (!confirmingDelete) return;

        actions.deleteGardenPlant(confirmingDelete);

        if (editingPlant && editingPlant.id === confirmingDelete) {
            handleCloseModal();
        }

        setConfirmingDelete(null);
    };

    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <h1 className="text-4xl font-serif text-hp-dark-green">My Crops</h1>
                 <button onClick={handleOpenAddModal} className="flex items-center gap-2 bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">
                    <PlusIcon className="w-5 h-5" />
                    Add Crop
                </button>
            </div>
            
            <div className="bg-white border-2 border-hp-brown/10 rounded-lg shadow-sm">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-hp-brown/10">
                        <tr>
                            <th className="p-4 font-serif text-hp-dark-green">Crop</th>
                            <th className="p-4 font-serif text-hp-dark-green">Count</th>
                            <th className="p-4 font-serif text-hp-dark-green">Stage</th>
                            <th className="p-4 font-serif text-hp-dark-green">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedGardenPlants.map(gp => {
                             const variety = plantVarieties.find(pv => pv.id === gp.varietyId);
                             if (!variety) return null;
                             return (
                                 <tr key={gp.id} className="border-b border-hp-brown/10 last:border-b-0 hover:bg-hp-cream/30">
                                     <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-hp-green/10 flex items-center justify-center text-2xl shadow-sm border border-hp-green/20">
                                                {getCropIcon(variety.crop)}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-hp-brown">{variety.crop}</div>
                                                <div className="text-sm text-hp-brown/60">{variety.variety}</div>
                                            </div>
                                        </div>
                                     </td>
                                     <td className="p-4 text-hp-brown">{gp.count}</td>
                                     <td className="p-4 text-hp-brown">{gp.stage}</td>
                                     <td className="p-4">
                                         <div className="flex gap-2">
                                            <button onClick={() => handleOpenEditModal(gp)} className="p-1 text-hp-brown/60 hover:text-hp-dark-green">
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => setConfirmingDelete(gp.id)}
                                                className="w-6 h-6 flex items-center justify-center bg-red-100 text-red-700 font-bold rounded-full hover:bg-red-600 hover:text-white transition-colors duration-200 text-lg"
                                                aria-label={`Delete crop`}
                                            >
                                                &times;
                                            </button>
                                         </div>
                                     </td>
                                 </tr>
                             );
                        })}
                    </tbody>
                </table>
                 {gardenPlants.length === 0 && (
                     <p className="p-4 text-center text-hp-brown/70">You haven't added any crops to your garden yet.</p>
                 )}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingPlant ? 'Edit Crop' : 'Add a New Crop'}>
                <PlantForm 
                    plant={editingPlant || undefined} 
                    onSave={handleSave} 
                    onCancel={handleCloseModal} 
                    onDelete={(plantId) => setConfirmingDelete(plantId)} 
                />
            </Modal>
            
            <ConfirmModal
                isOpen={!!confirmingDelete}
                onClose={() => setConfirmingDelete(null)}
                onConfirm={handleConfirmDelete}
                title="Confirm Crop Deletion"
                message="Are you sure you want to delete this crop? This will also remove any associated tasks, journal entries, and harvest logs. This action cannot be undone."
            />
        </div>
    );
};
