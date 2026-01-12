
import React from 'react';
import { useGardenStore } from '../store/gardenStore';

const UploadZone: React.FC<{ title: string }> = ({ title }) => {
    return (
        <div className="border-2 border-dashed border-hp-brown/30 rounded-lg p-6 text-center">
            <h3 className="font-semibold text-hp-dark-green">{title}</h3>
            <p className="text-sm text-hp-brown/70 mt-1 mb-3">Drag & drop files here or click to upload.</p>
            <input type="file" className="hidden" id={`upload-${title.replace(/\s+/g, '-')}`} />
            <label htmlFor={`upload-${title.replace(/\s+/g, '-')}`} className="cursor-pointer bg-hp-green text-white font-semibold py-1 px-3 rounded hover:bg-hp-dark-green transition-colors text-sm">
                Choose File
            </label>
        </div>
    )
}

export const Photos: React.FC = () => {
    const { photos, gardenPlants, plantVarieties } = useGardenStore();

    const generalPhotos = photos.filter(p => !p.gardenPlantId);
    const plantPhotos = photos.filter(p => p.gardenPlantId);

    return (
        <div>
            <h1 className="text-4xl font-serif text-hp-dark-green mb-6">Photo Gallery</h1>

            <div className="bg-hp-cream border-2 border-hp-brown/20 rounded-lg shadow-sm p-4 md:p-6 mb-8">
                <h2 className="text-2xl font-serif text-hp-dark-green mb-4">Upload Photos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                     <UploadZone title="General Garden Photos" />
                    {gardenPlants.map(gp => {
                         const variety = plantVarieties.find(v => v.id === gp.varietyId);
                         if (!variety) return null;
                         return <UploadZone key={gp.id} title={`${variety.variety} ${variety.crop}`} />
                    })}
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-serif text-hp-dark-green mb-4">All Photos</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {photos.map(photo => (
                        <div key={photo.id} className="group relative aspect-square">
                           <img src={photo.url} alt={photo.caption || 'Garden photo'} className="w-full h-full object-cover rounded-md shadow-md" />
                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2 rounded-md">
                               <p className="text-white text-xs">{photo.caption}</p>
                           </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
