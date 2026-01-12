
import React, { useState, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { GENERIC_CROPS } from '../data/cropList';
import { getPlantsPerSqFt, getCropIcon } from '../lib/utils';
import { SearchIcon, CheckCircleIcon } from '../components/icons';
import { useGardenStore } from '../store/gardenStore';
import { GardenPlant, PlantVariety } from '../types';

export const CropLibrary: React.FC = () => {
    const { gardenPlants, plantVarieties } = useGardenStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'my-crops' | 'all'>('my-crops');

    // 1. Get IDs of varieties currently in "My Crops" (gardenPlants)
    // Note: We check if ANY variety of this crop type exists in the user's library
    // to flag it as "owned".
    const activeCropNames = useMemo(() => {
        const names = new Set<string>();
        plantVarieties.forEach(v => names.add(v.crop));
        return names;
    }, [plantVarieties]);

    const filteredCrops = useMemo(() => {
        return GENERIC_CROPS.filter(crop => {
            // Filter by Mode
            if (viewMode === 'my-crops') {
                if (!activeCropNames.has(crop.name)) return false;
            }

            // Filter by Search
            const matchesSearch = crop.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  (crop.family?.toLowerCase().includes(searchTerm.toLowerCase()));
            
            return matchesSearch;
        }).sort((a, b) => a.name.localeCompare(b.name));
    }, [searchTerm, viewMode, activeCropNames]);

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-4xl font-serif text-hp-dark-green">Crop Library</h1>
                    <p className="text-hp-brown/70 mt-1">Reference guide for {viewMode === 'my-crops' ? 'your active crops' : 'all known crops'}.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="flex bg-hp-brown/10 rounded p-1">
                        <button 
                            onClick={() => setViewMode('my-crops')}
                            className={`px-3 py-1 text-xs font-bold rounded transition-colors ${viewMode === 'my-crops' ? 'bg-white shadow text-hp-green' : 'text-hp-brown/60 hover:text-hp-brown'}`}
                        >
                            My Crops
                        </button>
                        <button 
                            onClick={() => setViewMode('all')}
                            className={`px-3 py-1 text-xs font-bold rounded transition-colors ${viewMode === 'all' ? 'bg-white shadow text-hp-green' : 'text-hp-brown/60 hover:text-hp-brown'}`}
                        >
                            View All
                        </button>
                    </div>
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="Search..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 p-2 border border-hp-brown/30 rounded bg-white text-sm w-full"
                        />
                        <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-hp-brown/50" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCrops.map(crop => {
                    const ppsf = getPlantsPerSqFt(crop.defaultSpacing);
                    const isOwned = activeCropNames.has(crop.name);
                    
                    return (
                        <div key={crop.name} className={`h-full bg-hp-cream border-2 rounded-lg shadow-sm p-4 md:p-6 transition-all relative ${isOwned && viewMode === 'all' ? 'border-hp-green shadow-md' : 'border-hp-brown/20 hover:shadow-md'}`}>
                            {isOwned && viewMode === 'all' && (
                                <div className="absolute top-0 right-0 bg-hp-green text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg rounded-tr-lg flex items-center gap-1">
                                    <CheckCircleIcon className="w-3 h-3" /> In My Garden
                                </div>
                            )}
                            
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-3xl">{getCropIcon(crop.name)}</span>
                                    <h3 className="font-serif text-xl text-hp-dark-green">{crop.name}</h3>
                                </div>
                                <span className="text-[10px] uppercase font-bold tracking-wider bg-hp-green/10 text-hp-dark-green px-2 py-1 rounded-full mt-1">
                                    {crop.category}
                                </span>
                            </div>
                            {crop.family && <p className="text-xs text-hp-brown/60 mb-4 italic pl-10 -mt-1">{crop.family}</p>}
                            
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-3 bg-white p-2 rounded border border-hp-brown/5">
                                    <div className={`w-10 h-10 flex-shrink-0 bg-hp-cream border border-hp-brown/20 flex items-center justify-center`}>
                                        <div className={`grid gap-0.5 ${ppsf === 9 ? 'grid-cols-3' : ppsf === 4 ? 'grid-cols-2' : ppsf === 16 ? 'grid-cols-4' : 'grid-cols-1'}`}>
                                            {Array.from({ length: ppsf }).map((_, i) => (
                                                <div key={i} className="w-1.5 h-1.5 bg-hp-green rounded-full"></div>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="font-bold text-hp-brown">{ppsf} per sq. ft.</p>
                                        <p className="text-xs text-hp-brown/70">{crop.defaultSpacing}" Spacing</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <span className="font-bold text-hp-brown/60 block">Seed Depth</span>
                                        <span className="text-hp-brown">{crop.seedDepth || 'N/A'}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-hp-brown/60 block">Days to Maturity</span>
                                        <span className="text-hp-brown">{crop.daysToMaturity || 'N/A'}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-hp-brown/60 block">Height</span>
                                        <span className="text-hp-brown">{crop.plantHeight || 'N/A'}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold text-hp-brown/60 block">Seed Viability</span>
                                        <span className="text-hp-brown">~{crop.shelfLifeYears || '2'} Years</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {filteredCrops.length === 0 && (
                <div className="text-center p-12 text-hp-brown/50 bg-hp-cream/30 rounded-lg border-2 border-dashed border-hp-brown/10">
                    {viewMode === 'my-crops' ? (
                        <>
                            <p className="font-bold mb-1">No active crops found.</p>
                            <p className="text-sm">Add crops to your garden in the "My Crops" page to see their details here.</p>
                        </>
                    ) : (
                        <p>No crops found matching your search.</p>
                    )}
                </div>
            )}
        </div>
    );
};
