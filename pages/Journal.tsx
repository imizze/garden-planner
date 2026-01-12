
// Fix: Create the missing Journal page component.
import React, { useState, useEffect, useMemo } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Card } from '../components/ui/Card';
// FIX: Import GardenPlant and PlantVariety to support casting.
import { JournalEntry, JournalEntryType, GardenPlant, PlantVariety } from '../types';
import { formatDate, getCropIcon } from '../lib/utils';
import { PlusIcon, PencilIcon, BookIcon } from '../components/icons';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { GENERIC_CROPS } from '../data/cropList';

const JournalForm: React.FC<{
    entry?: JournalEntry;
    onSave: (entry: any) => void;
    onCancel: () => void;
}> = ({ entry, onSave, onCancel }) => {
    // FIX: Use individual selectors with casting to ensure correct type inference.
    const gardenPlants = useGardenStore((state) => state.gardenPlants) as GardenPlant[];
    const plantVarieties = useGardenStore((state) => state.plantVarieties) as PlantVariety[];
    
    // Form state now tracks a selection value that can be either "plant:{id}" or "crop:{name}"
    const [selectionValue, setSelectionValue] = useState('');
    
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        type: 'Note' as JournalEntryType,
        text: ''
    });

    useEffect(() => {
        if (entry) {
            setFormData({
                date: new Date(entry.date).toISOString().split('T')[0],
                type: entry.type,
                text: entry.text
            });
            
            if (entry.gardenPlantId) {
                setSelectionValue(`plant:${entry.gardenPlantId}`);
            } else if (entry.cropName) {
                setSelectionValue(`crop:${entry.cropName}`);
            } else {
                setSelectionValue('');
            }
        } else {
            // Reset for new entry
            setFormData({
                date: new Date().toISOString().split('T')[0],
                type: 'Note' as JournalEntryType,
                text: ''
            });
            setSelectionValue('');
        }
    }, [entry]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.text) {
            alert('Please enter some text for the journal entry.');
            return;
        }
        
        let gardenPlantId: string | undefined;
        let cropName: string | undefined;

        if (selectionValue.startsWith('plant:')) {
            gardenPlantId = selectionValue.replace('plant:', '');
        } else if (selectionValue.startsWith('crop:')) {
            cropName = selectionValue.replace('crop:', '');
        }

        onSave({
            ...entry,
            ...formData,
            date: new Date(formData.date).toISOString(),
            gardenPlantId,
            cropName,
        });
    };
    
    const plantOptions = useMemo(() => {
        const myPlants = gardenPlants.map(gp => {
            const variety = plantVarieties.find(v => v.id === gp.varietyId);
            return {
                id: gp.id,
                label: variety ? `${variety.sprite} ${variety.crop} - ${variety.variety}` : 'Unknown Plant',
                sortLabel: variety ? `${variety.crop} ${variety.variety}` : 'Unknown'
            };
        }).sort((a, b) => a.sortLabel.localeCompare(b.sortLabel));

        const allCrops = GENERIC_CROPS.map(c => ({
            name: c.name,
            label: c.name
        })).sort((a, b) => a.name.localeCompare(b.name));

        return { myPlants, allCrops };
    }, [gardenPlants, plantVarieties]);

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="date" className="block text-sm font-semibold mb-1">Date</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required />
            </div>
            <div>
                <label htmlFor="selectionValue" className="block text-sm font-semibold mb-1">Related Crop (Optional)</label>
                <select name="selectionValue" id="selectionValue" value={selectionValue} onChange={e => setSelectionValue(e.target.value)} className="w-full p-2 border border-hp-brown/30 rounded bg-white">
                    <option value="">None (General Entry)</option>
                    
                    {plantOptions.myPlants.length > 0 && (
                        <optgroup label="My Active Garden">
                            {plantOptions.myPlants.map(p => (
                                <option key={p.id} value={`plant:${p.id}`}>{p.label}</option>
                            ))}
                        </optgroup>
                    )}
                    
                    <optgroup label="All Crops">
                        {plantOptions.allCrops.map(c => (
                            <option key={c.name} value={`crop:${c.name}`}>{c.label}</option>
                        ))}
                    </optgroup>
                </select>
            </div>
            <div>
                <label htmlFor="type" className="block text-sm font-semibold mb-1">Entry Type</label>
                <select name="type" id="type" value={formData.type} onChange={handleChange} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required>
                    {(['Note', 'Observation', 'Pest', 'Disease', 'Soil', 'Weather'] as JournalEntryType[]).map(t => (
                        <option key={t} value={t}>{t}</option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="text" className="block text-sm font-semibold mb-1">Notes</label>
                <textarea name="text" id="text" value={formData.text} onChange={handleChange} rows={4} className="w-full p-2 border border-hp-brown/30 rounded bg-white" required />
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded hover:bg-gray-300 transition-colors">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">{entry ? 'Save Changes' : 'Add Entry'}</button>
            </div>
        </form>
    );
};

export const Journal: React.FC = () => {
    const { journalEntries, gardenPlants, plantVarieties, actions } = useGardenStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

    const handleOpenAddModal = () => {
        setEditingEntry(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (entry: JournalEntry) => {
        setEditingEntry(entry);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingEntry(null);
    };

    const handleSave = (entryData: JournalEntry | Omit<JournalEntry, 'id' | 'gardenId'>) => {
        if ('id' in entryData) {
            actions.updateJournalEntry(entryData);
        } else {
            actions.addJournalEntry(entryData);
        }
        handleCloseModal();
    };

    const handleConfirmDelete = () => {
        if (confirmingDelete) {
            actions.deleteJournalEntry(confirmingDelete);
            setConfirmingDelete(null);
        }
    };
    
    const sortedEntries = [...journalEntries].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <h1 className="text-4xl font-serif text-hp-dark-green">Garden Journal</h1>
                <button onClick={handleOpenAddModal} className="flex items-center gap-2 bg-hp-green text-white font-semibold py-2 px-4 rounded hover:bg-hp-dark-green transition-colors">
                    <PlusIcon className="w-5 h-5" />
                    Add Entry
                </button>
            </div>

            <Card title="All Entries">
                {sortedEntries.length > 0 ? (
                    <div className="space-y-4">
                        {sortedEntries.map(entry => {
                            let label = 'General Entry';
                            let cropNameForIcon = '';
                            
                            if (entry.gardenPlantId) {
                                const gardenPlant = gardenPlants.find(gp => gp.id === entry.gardenPlantId);
                                const variety = gardenPlant ? plantVarieties.find(pv => pv.id === gardenPlant.varietyId) : null;
                                if (variety) {
                                    label = `${variety.sprite} ${variety.crop} - ${variety.variety}`;
                                    cropNameForIcon = variety.crop;
                                } else {
                                    label = 'Unknown Plant';
                                }
                            } else if (entry.cropName) {
                                label = entry.cropName;
                                cropNameForIcon = entry.cropName;
                            }

                            return (
                                <div key={entry.id} className="p-4 bg-hp-cream/50 rounded-lg border border-hp-brown/10">
                                    <div className="flex items-start gap-3">
                                        {cropNameForIcon && (
                                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-2xl shadow-sm border border-hp-brown/10 shrink-0">
                                                {getCropIcon(cropNameForIcon)}
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-semibold">{formatDate(entry.date)}</p>
                                                    <p className="text-sm text-hp-brown/70">
                                                        {label} - <span className="font-semibold">{entry.type}</span>
                                                    </p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleOpenEditModal(entry)} className="p-1 text-hp-brown/60 hover:text-hp-dark-green">
                                                        <PencilIcon className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => setConfirmingDelete(entry.id)}
                                                        className="w-6 h-6 flex items-center justify-center bg-red-100 text-red-700 font-bold rounded-full hover:bg-red-600 hover:text-white transition-colors duration-200 text-lg"
                                                        aria-label="Delete journal entry"
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="mt-2 text-hp-brown whitespace-pre-wrap">{entry.text}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                     <div className="text-center p-8 text-hp-brown/70">
                         <BookIcon className="w-12 h-12 mx-auto mb-4" />
                         <p>Your journal is empty.</p>
                         <p>Click "Add Entry" to start recording your observations.</p>
                     </div>
                )}
            </Card>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingEntry ? 'Edit Journal Entry' : 'Add New Journal Entry'}>
                <JournalForm entry={editingEntry || undefined} onSave={handleSave} onCancel={handleCloseModal} />
            </Modal>
            
            <ConfirmModal
                isOpen={!!confirmingDelete}
                onClose={() => setConfirmingDelete(null)}
                onConfirm={handleConfirmDelete}
                title="Confirm Entry Deletion"
                message="Are you sure you want to delete this journal entry? This action cannot be undone."
            />
        </div>
    );
};
