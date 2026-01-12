
import React, { useState, useEffect, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Card } from '../components/ui/Card';
import { HarvestEntry, HarvestUnit, GardenPlant, PlantVariety } from '../types';
import { formatDate, getCropIcon } from '../lib/utils';
import { PlusIcon, PencilIcon } from '../components/icons';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const HarvestForm: React.FC<{
    entry?: HarvestEntry;
    onSave: (entry: any) => void;
    onCancel: () => void;
}> = ({ entry, onSave, onCancel }) => {
    const gardenPlants = useGardenStore((state) => state.gardenPlants) as GardenPlant[];
    const plantVarieties = useGardenStore((state) => state.plantVarieties) as PlantVariety[];
    const [formData, setFormData] = useState({
        gardenPlantId: '',
        date: new Date().toISOString().split('T')[0],
        qty: '',
        unit: 'lb' as HarvestUnit,
    });
    
    useEffect(() => {
        if (entry) {
            setFormData({
                gardenPlantId: entry.gardenPlantId,
                date: new Date(entry.date).toISOString().split('T')[0],
                qty: String(entry.qty),
                unit: entry.unit,
            });
        } else {
             setFormData({
                gardenPlantId: '',
                date: new Date().toISOString().split('T')[0],
                qty: '1',
                unit: 'lb' as HarvestUnit,
            });
        }
    }, [entry]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.gardenPlantId) {
            alert('Please select a crop.');
            return;
        }
        onSave({
            ...entry,
            gardenPlantId: formData.gardenPlantId,
            date: new Date(formData.date).toISOString(),
            qty: Number(formData.qty),
            unit: formData.unit,
        });
    };
    
    const sortedGardenPlants = useMemo(() => {
        const plantVarietiesMap = new Map(plantVarieties.map(v => [v.id, v]));
        return [...gardenPlants].sort((a, b) => {
            const varietyA = plantVarietiesMap.get(a.varietyId);
            const varietyB = plantVarietiesMap.get(b.varietyId);
            if (!varietyA || !varietyB) return 0;

            const nameA = `${varietyA.crop} - ${varietyA.variety}`.toLowerCase();
            const nameB = `${varietyB.crop} - ${varietyB.variety}`.toLowerCase();
            return nameA.localeCompare(nameB);
        });
    }, [gardenPlants, plantVarieties]);

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label htmlFor="gardenPlantId" className="block text-sm font-semibold mb-1">Crop</label>
                <select name="gardenPlantId" id="gardenPlantId" value={formData.gardenPlantId} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required>
                    <option value="" disabled>Select a crop</option>
                    {sortedGardenPlants.map(gp => {
                        const variety = plantVarieties.find(v => v.id === gp.varietyId);
                        return <option key={gp.id} value={gp.id}>{variety?.sprite} {variety?.crop} - {variety?.variety}</option>
                    })}
                </select>
            </div>
            <div>
                <label htmlFor="date" className="block text-sm font-semibold mb-1">Date</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="qty" className="block text-sm font-semibold mb-1">Quantity</label>
                    <input type="number" name="qty" id="qty" value={formData.qty} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required step="0.1" min="0" />
                </div>
                 <div>
                    <label htmlFor="unit" className="block text-sm font-semibold mb-1">Unit</label>
                     <select name="unit" id="unit" value={formData.unit} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required>
                         <option value="lb">Pounds (lb)</option>
                         <option value="oz">Ounces (oz)</option>
                         <option value="kg">Kilograms (kg)</option>
                         <option value="item">Items</option>
                     </select>
                </div>
            </div>
             <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">{entry ? 'Save Changes' : 'Log Harvest'}</button>
            </div>
        </form>
    );
};

export const Harvest: React.FC = () => {
    const { harvestEntries, gardenPlants, plantVarieties, actions } = useGardenStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<HarvestEntry | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

    const handleOpenAddModal = () => {
        setEditingEntry(null);
        setIsModalOpen(true);
    };
    
    const handleOpenEditModal = (entry: HarvestEntry) => {
        setEditingEntry(entry);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingEntry(null);
    };
    
    const handleSave = (entryData: HarvestEntry | Omit<HarvestEntry, 'id' | 'gardenId'>) => {
        if ('id' in entryData) {
            actions.updateHarvestEntry(entryData);
        } else {
            actions.addHarvestEntry(entryData);
        }
        handleCloseModal();
    };
    
    const handleConfirmDelete = () => {
        if (confirmingDelete) {
            actions.deleteHarvestEntry(confirmingDelete);
            setConfirmingDelete(null);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <h1 className="text-4xl font-serif text-hp-dark-green">Harvest Log</h1>
                <button onClick={handleOpenAddModal} className="flex items-center gap-2 bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">
                    <PlusIcon className="w-5 h-5" />
                    Log Harvest
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card title="Total Harvests">
                    <p className="text-3xl font-serif text-hp-green">{harvestEntries.length}</p>
                    <p className="text-sm text-hp-brown/70">Entries this season.</p>
                </Card>
            </div>

            <Card title="All Harvests">
                 {harvestEntries.length > 0 ? (
                    <table className="w-full text-left">
                         <thead className="border-b-2 border-hp-brown/10">
                            <tr>
                                <th className="p-3 font-serif text-hp-dark-green">Date</th>
                                <th className="p-3 font-serif text-hp-dark-green">Plant</th>
                                <th className="p-3 font-serif text-hp-dark-green">Quantity</th>
                                <th className="p-3 font-serif text-hp-dark-green">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                             {harvestEntries.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(entry => {
                                const gardenPlant = gardenPlants.find(gp => gp.id === entry.gardenPlantId);
                                const variety = gardenPlant ? plantVarieties.find(pv => pv.id === gardenPlant.varietyId) : null;
                                return (
                                    <tr key={entry.id} className="border-b border-hp-brown/10 last:border-b-0 hover:bg-hp-cream/50">
                                        <td className="p-3">{formatDate(entry.date)}</td>
                                        <td className="p-3 font-semibold text-hp-brown">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{getCropIcon(variety?.crop || '')}</span>
                                                <span>{variety ? `${variety.crop} - ${variety.variety}` : 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">{entry.qty} {entry.unit}</td>
                                        <td className="p-3">
                                            <div className="flex gap-2">
                                                <button onClick={() => handleOpenEditModal(entry)} className="p-1 text-hp-brown/60 hover:text-hp-dark-green">
                                                    <PencilIcon className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => setConfirmingDelete(entry.id)}
                                                    className="w-6 h-6 flex items-center justify-center bg-red-100 text-red-700 font-bold rounded-full hover:bg-red-600 hover:text-white transition-colors duration-200 text-lg"
                                                    aria-label="Delete harvest entry"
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
                ) : <p className="text-hp-brown/70 p-4 text-center">No harvests logged yet.</p>}
            </Card>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingEntry ? 'Edit Harvest Log' : 'Log New Harvest'}>
                <HarvestForm entry={editingEntry || undefined} onSave={handleSave} onCancel={handleCloseModal} />
            </Modal>
            
            <ConfirmModal
                isOpen={!!confirmingDelete}
                onClose={() => setConfirmingDelete(null)}
                onConfirm={handleConfirmDelete}
                title="Confirm Harvest Deletion"
                message="Are you sure you want to delete this harvest log entry? This action cannot be undone."
            />
        </div>
    );
};
