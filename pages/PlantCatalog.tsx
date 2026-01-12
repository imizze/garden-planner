
import React, { useState, useEffect, useRef } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Modal } from '../components/ui/Modal';
import { PlantVariety } from '../types';
import { PlusIcon, PencilIcon } from '../components/icons';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { GENERIC_CROPS } from '../data/cropList';
import { getSeedShelfLife, getCropIcon } from '../lib/utils';

const ImportModal: React.FC<{
    onSelect: (cropName: string) => void;
    onClose: () => void;
}> = ({ onSelect, onClose }) => {
    const [filter, setFilter] = useState('');
    const filtered = GENERIC_CROPS.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()));

    return (
        <div className="h-96 flex flex-col">
            <input type="text" placeholder="Filter crops..." value={filter} onChange={e => setFilter(e.target.value)} className="w-full p-2 border rounded mb-4" autoFocus />
            <div className="flex-1 overflow-y-auto space-y-1">
                {filtered.map(crop => (
                    <button key={crop.name} onClick={() => onSelect(crop.name)} className="w-full text-left p-2 hover:bg-hp-cream border-b text-sm">
                        {crop.name}
                    </button>
                ))}
            </div>
            <button onClick={onClose} className="mt-4 w-full py-2 bg-gray-200 rounded font-semibold text-sm">Cancel</button>
        </div>
    );
};

const PlantVarietyForm: React.FC<{
    variety?: PlantVariety;
    onSave: (varietyData: any) => void;
    onCancel: () => void;
}> = ({ variety, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        crop: '',
        variety: '',
        tags: '',
        inRowInches: 0,
        betweenRowsInches: 0,
        purchasedDate: '',
        shelfLife: 0,
        quantityOwned: 0
    });
    const [showImport, setShowImport] = useState(false);
    const [autoFillMessage, setAutoFillMessage] = useState<string | null>(null);

    const cropOptions = Array.from(new Set(GENERIC_CROPS.map(c => c.name))).sort();

    useEffect(() => {
        if (variety) {
            setFormData({
                crop: variety.crop,
                variety: variety.variety,
                tags: variety.tags.join(', '),
                inRowInches: variety.spacing.inRowInches,
                betweenRowsInches: variety.spacing.betweenRowsInches,
                purchasedDate: variety.purchasedDate || '',
                shelfLife: variety.shelfLife || 0,
                quantityOwned: variety.quantityOwned || 0
            });
        } else {
            setFormData({
                crop: '',
                variety: '',
                tags: '',
                inRowInches: 0,
                betweenRowsInches: 0,
                purchasedDate: new Date().toISOString().split('T')[0],
                shelfLife: 2,
                quantityOwned: 12
            });
        }
    }, [variety]);
    
    useEffect(() => {
        if (variety) return;
        if (!formData.crop) return;

        const knownCrop = GENERIC_CROPS.find(c => c.name.toLowerCase() === formData.crop.toLowerCase());
        
        if (knownCrop) {
            setFormData(prev => ({
                ...prev,
                inRowInches: knownCrop.defaultSpacing,
                betweenRowsInches: knownCrop.defaultSpacing * 1.5,
                shelfLife: knownCrop.shelfLifeYears || getSeedShelfLife(knownCrop.name)
            }));
            setAutoFillMessage(`Auto-filled settings for ${knownCrop.name}`);
            setTimeout(() => setAutoFillMessage(null), 3000);
        } else {
            const shelfLife = getSeedShelfLife(formData.crop);
            if (shelfLife !== 2) setFormData(prev => ({ ...prev, shelfLife }));
        }
    }, [formData.crop, variety]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const type = 'type' in e.target ? e.target.type : '';
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...variety,
            crop: formData.crop,
            variety: formData.variety || 'Standard',
            tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
            spacing: {
                inRowInches: formData.inRowInches || 12,
                betweenRowsInches: formData.betweenRowsInches || 12
            },
            sprite: '', 
            schedules: variety?.schedules || {},
            purchasedDate: formData.purchasedDate,
            shelfLife: Number(formData.shelfLife),
            quantityOwned: Number(formData.quantityOwned)
        });
    };

    if (showImport) {
        return <ImportModal onSelect={(name) => { setFormData(prev => ({...prev, crop: name})); setShowImport(false); }} onClose={() => setShowImport(false)} />
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-end">
                <button type="button" onClick={() => setShowImport(true)} className="text-xs bg-hp-green/10 text-hp-green font-bold px-2 py-1 rounded">Browse Database</button>
            </div>
            
            {autoFillMessage && <div className="bg-hp-green/10 text-hp-dark-green text-xs p-2 rounded animate-fade-in">{autoFillMessage}</div>}

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-semibold mb-1">Crop Type</label>
                    <input list="cropOptions" name="crop" value={formData.crop} onChange={handleChange} className="w-full p-2 border rounded" required />
                    <datalist id="cropOptions">{cropOptions.map(c => <option key={c} value={c} />)}</datalist>
                </div>
                <div>
                    <label className="block text-sm font-semibold mb-1">Variety Name</label>
                    <input type="text" name="variety" value={formData.variety} onChange={handleChange} className="w-full p-2 border rounded" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-semibold mb-1">Tags</label>
                <input type="text" name="tags" value={formData.tags} onChange={handleChange} className="w-full p-2 border rounded" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 bg-hp-cream/50 p-3 rounded border">
                <div>
                    <label className="block text-xs font-semibold mb-1">In-Row (Inches)</label>
                    <input type="number" name="inRowInches" value={formData.inRowInches} onChange={handleChange} className="w-full p-2 border rounded" required />
                </div>
                <div>
                    <label className="block text-xs font-semibold mb-1">Between Rows</label>
                    <input type="number" name="betweenRowsInches" value={formData.betweenRowsInches} onChange={handleChange} className="w-full p-2 border rounded" required />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={onCancel} className="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded">Cancel</button>
                <button type="submit" className="bg-hp-green text-white font-semibold py-2 px-4 rounded">Save</button>
            </div>
        </form>
    );
};

export const PlantCatalog: React.FC = () => {
    const { plantVarieties, actions } = useGardenStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVariety, setEditingVariety] = useState<PlantVariety | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState<string | null>(null);

    const handleSave = (varietyData: any) => {
        if (varietyData.id) actions.updatePlantVariety(varietyData);
        else actions.addPlantVariety({ ...varietyData, schedules: {} });
        setIsModalOpen(false);
        setEditingVariety(null);
    };

    const sortedVarieties = [...plantVarieties].sort((a, b) => a.crop.localeCompare(b.crop));

    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-4xl font-serif text-hp-dark-green">Seed Bank</h1>
                    <p className="text-hp-brown/70 mt-1">Your personal inventory of seeds.</p>
                </div>
                 <button onClick={() => { setEditingVariety(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-hp-green text-white font-semibold py-2 px-4 rounded">
                    <PlusIcon className="w-5 h-5" /> Add Variety
                </button>
            </div>
            
            <div className="bg-white border-2 border-hp-brown/10 rounded-lg shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-hp-brown/10 bg-hp-cream/30">
                        <tr>
                            <th className="p-4 font-serif text-hp-dark-green">Crop Variety</th>
                            <th className="p-4 font-serif text-hp-dark-green">Tags</th>
                            <th className="p-4 font-serif text-hp-dark-green">Spacing</th>
                            <th className="p-4 font-serif text-hp-dark-green">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedVarieties.map(v => (
                             <tr key={v.id} className="border-b border-hp-brown/10 last:border-b-0 hover:bg-hp-cream/30">
                                 <td className="p-4">
                                     <div className="flex items-center gap-2">
                                         <span className="text-xl">{getCropIcon(v.crop)}</span>
                                         <div>
                                             <span className="font-semibold text-hp-brown">{v.crop}</span>
                                             <span className="font-normal text-hp-brown/60 ml-1">- {v.variety}</span>
                                         </div>
                                     </div>
                                 </td>
                                 <td className="p-4 text-sm text-hp-brown/70">{v.tags.join(', ')}</td>
                                 <td className="p-4 text-sm text-hp-brown/80">{v.spacing.inRowInches}"</td>
                                 <td className="p-4">
                                     <div className="flex gap-2">
                                        <button onClick={() => { setEditingVariety(v); setIsModalOpen(true); }} className="p-1 text-hp-brown/60 hover:text-hp-dark-green"><PencilIcon className="w-5 h-5" /></button>
                                        <button onClick={() => setConfirmingDelete(v.id)} className="w-6 h-6 flex items-center justify-center bg-red-100 text-red-700 font-bold rounded-full hover:bg-red-600 hover:text-white">&times;</button>
                                     </div>
                                 </td>
                             </tr>
                         ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingVariety ? 'Edit Seed Info' : 'Add New Seeds'}>
                <PlantVarietyForm variety={editingVariety || undefined} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
            </Modal>
            
            <ConfirmModal
                isOpen={!!confirmingDelete}
                onClose={() => setConfirmingDelete(null)}
                onConfirm={() => { if(confirmingDelete) actions.deletePlantVariety(confirmingDelete); setConfirmingDelete(null); }}
                title="Confirm Variety Deletion"
                message="Are you sure? This cannot be undone."
            />
        </div>
    );
};
