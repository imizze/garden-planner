
import React, { useState } from 'react';
import { useOnboardingStore } from '../store/onboardingStore';
import { useGardenStore } from '../store/gardenStore';
import { Zone } from '../types';

// Step 1: Climate Zone Setup (Only Step)
const LocationSetup: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const { garden, actions } = useGardenStore();
    const [formData, setFormData] = useState({ zip: garden.zip, city: garden.city, zone: garden.zone });
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [error, setError] = useState('');

    const fetchLocationData = async (zip: string) => {
        if (zip.length !== 5) return;
        setIsFetchingLocation(true);
        setError('');

        try {
            let foundCity = '';
            let foundZone: Zone | null = null;

            // 1. Fetch City & State
            try {
                const geoResponse = await fetch(`https://api.zippopotam.us/us/${zip}`);
                if (geoResponse.ok) {
                    const geoData = await geoResponse.json();
                    const place = geoData.places[0];
                    foundCity = `${place['place name']}, ${place['state abbreviation']}`;
                }
            } catch (e) { console.warn("City fetch failed", e); }

            // 2. Fetch USDA Zone
            try {
                const zoneResponse = await fetch(`https://phzmapi.org/${zip}.json`);
                if (zoneResponse.ok) {
                    const zoneData = await zoneResponse.json();
                    const apiZone = zoneData.zone;
                    if (apiZone) {
                        const match = String(apiZone).match(/\d+/);
                        if (match) {
                             const zoneNum = match[0];
                             if (['5', '6', '7', '8', '9', '10'].includes(zoneNum)) {
                                 foundZone = zoneNum as Zone;
                             }
                        }
                    }
                }
            } catch (e) { console.warn("Zone fetch failed", e); }
            
            setFormData(prev => ({
                ...prev,
                zip,
                city: foundCity || prev.city,
                zone: foundZone || prev.zone
            }));

            if (!foundCity && !foundZone) {
                setError("Could not automatically find details. Please enter manually.");
            }

        } catch (e) {
            setError('Connection error. Please try again or enter details manually.');
        } finally {
            setIsFetchingLocation(false);
        }
    };

    const handleSave = () => {
        if (!formData.zip) {
            setError("Please enter a zip code.");
            return;
        }
        actions.updateGardenInfo(formData);
        onComplete();
    };

    return (
        <div className="space-y-4">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-serif text-hp-dark-green">Welcome to HarvestPak!</h2>
                <p className="text-sm text-hp-brown/70">Let's find your garden's location to get started.</p>
            </div>
            
            <div className="space-y-4">
                <div>
                    <label htmlFor="zip" className="block text-sm font-semibold mb-1">Zip Code</label>
                    <input 
                        id="zip" 
                        type="text" 
                        maxLength={5}
                        value={formData.zip} 
                        onChange={e => { 
                            const val = e.target.value.replace(/\D/g, '');
                            setFormData(p => ({...p, zip: val})); 
                            if (val.length === 5) fetchLocationData(val); 
                        }} 
                        className="w-full p-2 border border-hp-brown/30 rounded bg-white text-lg"
                        placeholder="e.g. 90210"
                        autoFocus
                    />
                </div>
                
                {isFetchingLocation && <p className="text-xs text-hp-green font-semibold animate-pulse">Looking up location details...</p>}
                {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="city" className="block text-sm font-semibold mb-1">City</label>
                        <input 
                            id="city" 
                            type="text" 
                            value={formData.city} 
                            onChange={e => setFormData(p => ({...p, city: e.target.value}))} 
                            className="w-full p-2 border border-hp-brown/30 rounded bg-white bg-gray-50"
                        />
                    </div>
                    <div>
                        <label htmlFor="zone" className="block text-sm font-semibold mb-1">USDA Zone</label>
                        <select 
                            id="zone" 
                            value={formData.zone} 
                            onChange={e => setFormData(p => ({...p, zone: e.target.value as Zone}))} 
                            className="w-full p-2 border border-hp-brown/30 rounded bg-white bg-gray-50"
                        >
                            {(['5', '6', '7', '8', '9', '10'] as Zone[]).map(z => <option key={z} value={z}>Zone {z}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <button onClick={handleSave} className="w-full bg-hp-green text-white font-bold py-3 px-4 rounded hover:bg-hp-dark-green transition-transform transform active:scale-[0.98] mt-4 shadow-md">
                Start Gardening
            </button>
        </div>
    );
};

export const OnboardingWizard: React.FC = () => {
    const { actions } = useOnboardingStore();

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" aria-modal="true" role="dialog">
            <div className="bg-hp-cream rounded-xl shadow-2xl p-8 w-full max-w-md m-4 border-2 border-hp-brown/20 relative">
                <LocationSetup onComplete={actions.finish} />
            </div>
        </div>
    );
};
