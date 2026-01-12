
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGardenStore } from '../store/gardenStore';
import { Bed, GardenPlant, PlantVariety } from '../types';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { 
    PlusIcon, PencilIcon, XIcon, RulerIcon, 
    BedIcon, LeafIcon as PlantIcon, ShapesIcon, 
    ClipboardIcon, TrashIcon, InfoIcon, LockClosedIcon, LockOpenIcon,
    EyeIcon, EyeSlashIcon, GridIcon, RedoIcon as RotateIcon
} from '../components/icons';
import { checkCompanion } from '../data/companionData';
import { GENERIC_CROPS, GenericCrop } from '../data/cropList';
import { getPlantsPerSqFt, getCropIcon } from '../lib/utils';

// --- Constants ---
const PIXELS_PER_FOOT = 40; 
const GRID_SIZE = PIXELS_PER_FOOT;

// --- Types ---
type SidebarTab = 'size' | 'beds' | 'plants' | 'shapes';

// --- Icons ---
const PrinterIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
    </svg>
);

// --- Helpers ---

const getCropStyle = (name: string): { bg: string, text: string } => {
    const colors = [
        { bg: '#fca5a5', text: '#991b1b' }, // Red (Tomato)
        { bg: '#fdba74', text: '#9a3412' }, // Orange (Carrot)
        { bg: '#fde047', text: '#854d0e' }, // Yellow (Corn)
        { bg: '#86efac', text: '#166534' }, // Green (Lettuce)
        { bg: '#67e8f9', text: '#155e75' }, // Cyan
        { bg: '#c4b5fd', text: '#5b21b6' }, // Purple (Eggplant)
        { bg: '#f9a8d4', text: '#9d174d' }, // Pink
        { bg: '#d6d3d1', text: '#44403c' }, // Gray
    ];
    
    const nameLower = name.toLowerCase();
    if (nameLower.includes('tomato') || nameLower.includes('pepper') || nameLower.includes('radish') || nameLower.includes('strawberry')) return colors[0];
    if (nameLower.includes('carrot') || nameLower.includes('pumpkin') || nameLower.includes('squash')) return colors[1];
    if (nameLower.includes('corn') || nameLower.includes('sunflower')) return colors[2];
    if (nameLower.includes('lettuce') || nameLower.includes('spinach') || nameLower.includes('basil') || nameLower.includes('kale')) return colors[3];
    if (nameLower.includes('eggplant') || nameLower.includes('beet') || nameLower.includes('onion')) return colors[5];

    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
};

const CompanionAlert: React.FC<{ type: 'good' | 'bad'; message: string }> = ({ type, message }) => (
    <div className={`fixed top-24 right-4 z-[100] p-4 rounded shadow-lg border-l-4 animate-bounce-once ${type === 'good' ? 'bg-green-100 border-green-500 text-green-800' : 'bg-red-100 border-red-500 text-red-800'}`}>
        <p className="font-bold text-sm">{type === 'good' ? 'Great Companions!' : 'Incompatible Plants!'}</p>
        <p className="text-xs">{message}</p>
    </div>
);

// --- Component: Square Foot Cell Visualization ---
const SquareFootCell: React.FC<{ cropName: string, spacing: number, isIncompatible?: boolean }> = ({ cropName, spacing, isIncompatible }) => {
    const plantsPerSqFt = getPlantsPerSqFt(spacing);
    const style = getCropStyle(cropName);
    const icon = getCropIcon(cropName);
    
    const renderContent = () => {
        const items = [];
        // Show icons for 1 or 4 plants per sq ft. For higher density (9, 16), show dots to prevent clutter.
        const useIcon = plantsPerSqFt <= 4; 
        
        for (let i = 0; i < plantsPerSqFt; i++) {
            items.push(
                <div 
                    key={i} 
                    className={`flex items-center justify-center rounded-full transition-all ${isIncompatible ? 'bg-red-500 animate-pulse' : ''} ${!useIcon ? 'shadow-sm border border-white/20' : ''}`}
                    style={{ 
                        backgroundColor: isIncompatible ? undefined : (useIcon ? 'transparent' : style.text), 
                        width: '100%',
                        height: '100%',
                        fontSize: plantsPerSqFt === 1 ? '24px' : '10px',
                        lineHeight: 1
                    }} 
                >
                    {useIcon ? icon : ''}
                </div>
            );
        }
        return items;
    };

    let gridClass = '';
    if (plantsPerSqFt === 4) gridClass = 'grid grid-cols-2 gap-0';
    else if (plantsPerSqFt === 9) gridClass = 'grid grid-cols-3 gap-0.5';
    else if (plantsPerSqFt === 16) gridClass = 'grid grid-cols-4 gap-0';
    else gridClass = 'flex items-center justify-center'; // 1 plant

    return (
        <div 
            className={`w-full h-full ${gridClass} items-center justify-items-center p-0.5 rounded-sm overflow-hidden`}
            style={{ backgroundColor: style.bg }}
        >
            {renderContent()}
        </div>
    );
};

// --- Draggable Sidebar Items ---
const DraggableGenericCrop: React.FC<{ 
    crop: GenericCrop, 
    totalCount: number, 
    planCount: number,
    inventoryCount?: number, 
    onClickInfo: () => void 
}> = ({ crop, totalCount, planCount, inventoryCount, onClickInfo }) => {
    const style = getCropStyle(crop.name);
    // Use large default if no specific inventory is set
    const owned = inventoryCount !== undefined && inventoryCount > 0 ? inventoryCount : 999;
    const isMaxedOut = planCount >= owned;

    const handleDragStart = (e: React.DragEvent) => {
        if (isMaxedOut) {
            e.preventDefault();
            return;
        }
        e.dataTransfer.setData('type', 'new-plant-generic');
        e.dataTransfer.setData('cropName', crop.name);
        e.dataTransfer.setData('spacing', String(crop.defaultSpacing));
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div
            draggable={!isMaxedOut}
            onDragStart={handleDragStart}
            className={`flex items-center gap-2 p-2 bg-white rounded border border-hp-brown/20 mb-2 group transition-all ${isMaxedOut ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-grab hover:shadow-md hover:border-hp-green'}`}
        >
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-sm" style={{ backgroundColor: style.bg }}>
                {getCropIcon(crop.name)}
            </div>
            <div className="flex-1 leading-tight overflow-hidden pl-1">
                <p className="text-sm font-bold text-hp-dark-green truncate">{crop.name}</p>
                <div className="flex justify-between items-center mt-0.5">
                    <span className="text-[9px] text-hp-brown/60">
                        Placed: {planCount} {inventoryCount !== undefined && inventoryCount > 0 ? `/ ${owned}` : ''}
                    </span>
                </div>
            </div>
            <div onClick={onClickInfo} className="cursor-pointer flex-shrink-0 p-1 hover:bg-hp-cream rounded" title="Quick Guide">
                <InfoIcon className="w-4 h-4 text-hp-brown/40 hover:text-hp-green" />
            </div>
        </div>
    );
};

const DraggableBedTemplate: React.FC<{ width: number, height: number, label: string, shape?: 'rectangle' | 'circle' }> = ({ width, height, label, shape = 'rectangle' }) => {
    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData('type', 'new-bed');
        e.dataTransfer.setData('width', String(width));
        e.dataTransfer.setData('height', String(height));
        e.dataTransfer.setData('shape', shape);
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div 
            draggable 
            onDragStart={handleDragStart}
            className="p-3 bg-white border border-hp-brown/20 rounded mb-2 hover:shadow-md cursor-grab group text-center select-none"
        >
            <div 
                className={`w-full h-12 bg-[#5d4037] mb-2 border border-[#3e2723] group-hover:opacity-90 flex items-center justify-center mx-auto pointer-events-none ${shape === 'circle' ? 'rounded-full' : 'rounded'}`} 
                style={{ width: '80%' }}
            >
                 <span className="text-white text-[10px] font-bold opacity-50">{width}' x {height}'</span>
            </div>
            <p className="text-xs font-bold text-hp-brown pointer-events-none">{label}</p>
        </div>
    );
};

const DraggableStructure: React.FC<{ label: string, color: string, width: number, height: number, shape?: 'rectangle' | 'circle' }> = ({ label, color, width, height, shape = 'rectangle' }) => {
     const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.setData('type', 'new-structure');
        e.dataTransfer.setData('label', label);
        e.dataTransfer.setData('color', color);
        e.dataTransfer.setData('width', String(width));
        e.dataTransfer.setData('height', String(height));
        e.dataTransfer.setData('shape', shape);
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
         <div 
            draggable 
            onDragStart={handleDragStart}
            className="flex flex-col items-center p-2 bg-white border border-hp-brown/20 rounded mb-2 hover:shadow-md cursor-grab select-none"
        >
            <div 
                className={`w-8 h-8 mb-2 shadow-sm pointer-events-none ${shape === 'circle' ? 'rounded-full' : 'rounded-sm'}`} 
                style={{ backgroundColor: color }}
            ></div>
            <p className="text-xs font-bold text-hp-brown text-center leading-tight pointer-events-none">{label}</p>
        </div>
    );
}

// --- Grid Components ---

const Ruler: React.FC<{ orientation: 'horizontal' | 'vertical', length: number }> = ({ orientation, length }) => {
    const ticks = [];
    for (let i = 0; i <= length; i++) {
        ticks.push(
            <div key={i} className="absolute flex items-center justify-center text-[9px] text-gray-500 font-sans"
                 style={orientation === 'horizontal' 
                    ? { left: `${i * PIXELS_PER_FOOT}px`, top: 0, bottom: 0, width: '1px', borderLeft: '1px solid #ccc', height: '100%' }
                    : { top: `${i * PIXELS_PER_FOOT}px`, left: 0, right: 0, height: '1px', borderTop: '1px solid #ccc', width: '100%' }
                 }
            >
                <span className={orientation === 'horizontal' ? 'mt-4 ml-1' : 'ml-4 mt-1'}>{i}</span>
            </div>
        );
    }
    
    return (
        <div 
            className={`absolute bg-white border-gray-300 z-10 print:hidden ${orientation === 'horizontal' ? 'h-6 top-0 left-8 right-0 border-b' : 'w-8 top-6 bottom-0 left-0 border-r'}`}
            style={orientation === 'horizontal' ? { width: `${length * PIXELS_PER_FOOT}px` } : { height: `${length * PIXELS_PER_FOOT}px` }}
        >
            {ticks}
        </div>
    );
};

const GridPlant: React.FC<{ 
    plant: GardenPlant; 
    variety: PlantVariety;
    isIncompatible: boolean;
    onDelete: (plantId: string) => void;
    onDropOnPlant: (e: React.DragEvent) => void;
    onOpenGuide: (variety: PlantVariety) => void;
    isLocked: boolean;
}> = ({ plant, variety, isIncompatible, onDelete, onDropOnPlant, onOpenGuide, isLocked }) => {
    const handleDragStart = (e: React.DragEvent) => {
        if (isLocked) {
            e.preventDefault();
            return;
        }
        e.dataTransfer.setData('type', 'existing-plant');
        e.dataTransfer.setData('plantId', plant.id);
        e.dataTransfer.setData('varietyId', variety.id);
        e.dataTransfer.effectAllowed = 'move';
        e.stopPropagation();
    };

    const leftPx = (plant.x || 0) / 12 * PIXELS_PER_FOOT;
    const topPx = (plant.y || 0) / 12 * PIXELS_PER_FOOT;

    return (
        <div
            draggable={!isLocked}
            onDragStart={handleDragStart}
            onDragOver={(e) => { 
                e.preventDefault(); 
                e.stopPropagation(); 
            }}
            onDrop={(e) => { 
                e.stopPropagation(); 
                onDropOnPlant(e); 
            }}
            onClick={(e) => {
                e.stopPropagation();
                onOpenGuide(variety);
            }}
            style={{
                left: `${leftPx}px`,
                top: `${topPx}px`,
                width: `${PIXELS_PER_FOOT}px`,
                height: `${PIXELS_PER_FOOT}px`,
            }}
            className={`absolute z-10 flex items-center justify-center transition-transform group ${isLocked ? 'cursor-default' : 'cursor-grab hover:scale-110'}`}
            title={`${variety.crop} - ${variety.variety}`}
            onMouseDown={(e) => e.stopPropagation()} 
        >
             <SquareFootCell 
                cropName={variety.crop} 
                spacing={variety.spacing.inRowInches} 
                isIncompatible={isIncompatible} 
             />
             
             {/* Delete Button */}
             {!isLocked && (
                 <button 
                    onClick={(e) => { 
                        e.stopPropagation(); 
                        e.preventDefault(); 
                        onDelete(plant.id); 
                    }}
                    onMouseDown={(e) => e.stopPropagation()} 
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-sm hover:scale-125 hover:bg-red-600 cursor-pointer pointer-events-auto"
                    title="Remove Plant from Plan"
                >
                    &times;
                </button>
             )}
        </div>
    );
};

const GridBed: React.FC<{ 
    bed: Bed; 
    plants: GardenPlant[];
    onPlantDrop: (e: React.DragEvent, bedId: string) => void;
    onDelete: (bedId: string) => void;
    onRotate: (bedId: string) => void;
    onRename: (bedId: string, newName: string) => void;
    onMouseDown: (e: React.MouseEvent) => void;
    onResizeStart: (e: React.MouseEvent) => void;
    onDeletePlant: (plantId: string) => void;
    onOpenGuide: (variety: PlantVariety) => void;
    isLocked: boolean;
    showLabels: boolean;
}> = ({ bed, plants, onPlantDrop, onDelete, onRotate, onRename, onMouseDown, onResizeStart, onDeletePlant, onOpenGuide, isLocked, showLabels }) => {
    const { plantVarieties } = useGardenStore();
    const isStructure = bed.type === 'structure';
    const isShade = bed.type === 'shade';
    const isCircle = bed.shape === 'circle';
    const [isEditingName, setIsEditingName] = useState(false);
    const [nameVal, setNameVal] = useState(bed.name);

    const handleDragOver = (e: React.DragEvent) => {
        if (isStructure || isShade) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    const handleDrop = (e: React.DragEvent) => {
        if (isStructure || isShade) return;
        e.preventDefault();
        e.stopPropagation();
        onPlantDrop(e, bed.id);
    };

    const widthPx = (bed.width / 12) * PIXELS_PER_FOOT;
    const heightPx = (bed.height / 12) * PIXELS_PER_FOOT;

    let bgStyle: React.CSSProperties = {};
    if (isStructure) {
        bgStyle = { backgroundColor: bed.color };
    } else if (isShade) {
        bgStyle = { backgroundColor: bed.color, border: '2px dashed #666' };
    } else {
        bgStyle = { 
            backgroundColor: '#5d4037',
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: `${PIXELS_PER_FOOT}px ${PIXELS_PER_FOOT}px`,
        };
    }
    
    const handleNameSubmit = () => {
        onRename(bed.id, nameVal);
        setIsEditingName(false);
    };

    return (
        <div
            style={{
                left: `${bed.x}px`,
                top: `${bed.y}px`,
                width: `${widthPx}px`,
                height: `${heightPx}px`,
            }}
            className={`absolute group ${isLocked ? 'cursor-default' : 'cursor-move'}`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onMouseDown={!isLocked ? onMouseDown : undefined}
            onDoubleClick={(e) => { 
                if (isLocked) return;
                e.stopPropagation(); 
                setIsEditingName(true); 
            }}
        >
            <div 
                style={bgStyle}
                className={`w-full h-full shadow-lg ${isStructure ? 'flex items-center justify-center' : ''} ${!isStructure && !isShade ? 'border-2 border-[#8d6e63]' : ''} ${isCircle ? 'rounded-full' : ''}`}
            >
                 {isEditingName ? (
                     <input 
                        type="text" 
                        value={nameVal} 
                        onChange={e => setNameVal(e.target.value)}
                        onBlur={handleNameSubmit}
                        onKeyDown={e => e.key === 'Enter' && handleNameSubmit()}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 bg-white/90 text-xs p-1 z-30 border border-blue-500 shadow-md text-center"
                        autoFocus
                     />
                 ) : (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        {(isStructure || isShade || showLabels) ? (
                             <span className={`font-bold text-center px-1 text-xs drop-shadow-md ${isShade ? 'text-white opacity-70' : 'text-white'}`}>
                                {bed.name}
                            </span>
                        ) : null}
                    </div>
                 )}
            </div>
             
             {!isLocked && (
                <div className={`absolute -top-6 left-0 bg-hp-brown text-white text-xs px-2 py-0.5 rounded-t flex gap-2 items-center opacity-0 group-hover:opacity-100 transition-opacity z-40 ${isShade ? 'bg-gray-600' : ''} print:hidden`}>
                    <span className="font-bold whitespace-nowrap">{bed.name} ({Math.round(bed.width/12)}'x{Math.round(bed.height/12)}')</span>
                    <button onClick={(e) => { e.stopPropagation(); setIsEditingName(true); }} title="Rename"><PencilIcon className="w-3 h-3 hover:text-hp-green" /></button>
                    {!isShade && !isStructure && (
                        <button onClick={(e) => { e.stopPropagation(); onRotate(bed.id); }} title="Rotate"><RotateIcon className="w-3 h-3 hover:text-hp-yellow" /></button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); onDelete(bed.id); }} title="Delete"><TrashIcon className="w-3 h-3 hover:text-red-300" /></button>
                </div>
             )}
            
            {!isLocked && (
                <div 
                    className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize z-30 group-hover:opacity-100 opacity-50 transition-opacity"
                    onMouseDown={onResizeStart}
                    title="Drag to resize"
                >
                    <div className="w-full h-full text-white drop-shadow-md">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 transform rotate-90">
                            <path d="M4.5 4.5a.75.75 0 00-1.06 1.06l15 15a.75.75 0 101.06-1.06l-15-15z" />
                            <path d="M4.5 10.5a.75.75 0 00-1.06 1.06l9 9a.75.75 0 101.06-1.06l-9-9z" />
                        </svg>
                    </div>
                </div>
            )}

            {plants.map(p => {
                const variety = plantVarieties.find(v => v.id === p.varietyId);
                if (!variety) return null;
                
                let isIncompatible = false;
                plants.forEach(other => {
                    if (other.id === p.id) return;
                    const otherVariety = plantVarieties.find(v => v.id === other.varietyId);
                    if (!otherVariety) return;
                    
                    const dist = Math.sqrt(Math.pow((p.x || 0) - (other.x || 0), 2) + Math.pow((p.y || 0) - (other.y || 0), 2));
                    if (dist < 24) { 
                        if (checkCompanion(variety.crop, otherVariety.crop) === 'bad') isIncompatible = true;
                    }
                });
                return (
                    <GridPlant 
                        key={p.id} 
                        plant={p} 
                        variety={variety} 
                        isIncompatible={isIncompatible} 
                        onDelete={onDeletePlant}
                        onDropOnPlant={(e) => onPlantDrop(e, bed.id)} 
                        onOpenGuide={onOpenGuide}
                        isLocked={isLocked}
                    />
                );
            })}
        </div>
    );
};

const SidebarPanel: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="h-full flex flex-col bg-white">
        <div className="p-4 border-b border-hp-brown/10 bg-hp-cream/30">
            <h3 className="font-serif text-lg text-hp-dark-green">{title}</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
            {children}
        </div>
    </div>
);

const NavItem: React.FC<{ 
    icon: React.FC<React.SVGProps<SVGSVGElement>>; 
    label: string; 
    active: boolean; 
    onClick: () => void 
}> = ({ icon: Icon, label, active, onClick }) => (
    <button 
        onClick={onClick}
        className={`w-full flex flex-col items-center justify-center py-3 px-1 transition-colors relative ${active ? 'text-hp-green bg-hp-green/5' : 'text-hp-brown/60 hover:text-hp-brown hover:bg-gray-50'}`}
    >
        <Icon className="w-6 h-6 mb-1" />
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
        {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-hp-green"></div>}
    </button>
);

const InfoModalContent: React.FC = () => (
    <div className="space-y-4 text-hp-brown/80">
        <p>Welcome to the Garden Planner! Here is how to use the tools:</p>
        <ul className="list-disc list-inside space-y-2 ml-2">
            <li><strong>Size:</strong> Set your garden dimensions first. The grid represents your total available space.</li>
            <li><strong>Beds:</strong> Drag and drop standard bed sizes onto the grid, or create custom sizes.</li>
            <li><strong>Plants:</strong> Drag crops directly onto your beds. The planner uses "Square Foot Gardening" spacing.</li>
            <li><strong>Structures:</strong> Add sheds, compost bins, or paths to complete your layout.</li>
            <li><strong>Moving Items:</strong> Click and drag any bed or structure to move it. Plants move with their beds.</li>
            <li><strong>Resizing:</strong> Click a bed to select it, then drag the handle in the bottom-right corner to resize.</li>
            <li><strong>Rotating:</strong> Click a bed to reveal the toolbar, then click the rotate icon.</li>
        </ul>
        <div className="bg-hp-green/10 p-3 rounded mt-4 border border-hp-green/20">
            <h4 className="font-bold text-hp-dark-green text-sm mb-1">Companion Planting</h4>
            <p className="text-xs">The planner automatically checks for companion planting compatibility! Watch for alerts when placing plants near each other.</p>
        </div>
    </div>
);

const QuickGuide: React.FC<{ cropName: string; onClose: () => void }> = ({ cropName, onClose }) => {
    const crop = GENERIC_CROPS.find(c => c.name === cropName);
    if (!crop) return null;

    return (
        <div className="bg-white rounded-lg shadow-xl border-2 border-hp-brown/20 p-4 max-w-sm w-full mx-4 relative animate-fade-in">
             <button onClick={onClose} className="absolute top-2 right-2 p-1 hover:bg-gray-100 rounded-full">
                <XIcon className="w-5 h-5 text-gray-500" />
            </button>
            <div className="flex items-center gap-3 mb-3">
                <div className="text-3xl">{getCropIcon(crop.name)}</div>
                <div>
                    <h3 className="font-serif text-lg text-hp-dark-green leading-tight">{crop.name}</h3>
                    <span className="text-xs font-bold text-hp-brown/60 uppercase">{crop.category}</span>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
                 <div>
                    <span className="block text-[10px] uppercase font-bold text-hp-brown/50">Spacing</span>
                    <span className="font-semibold text-hp-brown">{getPlantsPerSqFt(crop.defaultSpacing)} per sq ft</span>
                </div>
                 <div>
                    <span className="block text-[10px] uppercase font-bold text-hp-brown/50">Seed Depth</span>
                    <span className="font-semibold text-hp-brown">{crop.seedDepth || '-'}</span>
                </div>
                 <div>
                    <span className="block text-[10px] uppercase font-bold text-hp-brown/50">Height</span>
                    <span className="font-semibold text-hp-brown">{crop.plantHeight || '-'}</span>
                </div>
                 <div>
                    <span className="block text-[10px] uppercase font-bold text-hp-brown/50">Maturity</span>
                    <span className="font-semibold text-hp-brown">{crop.daysToMaturity ? `${crop.daysToMaturity} days` : '-'}</span>
                </div>
            </div>
             <div className="mt-4 pt-3 border-t border-hp-brown/10 text-center">
                 <button onClick={onClose} className="text-xs font-bold text-hp-green hover:underline">Close Guide</button>
            </div>
        </div>
    );
};

export const Plan: React.FC = () => {
    const { garden, beds, gardenPlants, plantVarieties, actions } = useGardenStore();
    const [activeTab, setActiveTab] = useState<SidebarTab>('beds');
    const [isSnapToGrid, setIsSnapToGrid] = useState(true);
    const [alert, setAlert] = useState<{ type: 'good' | 'bad', message: string } | null>(null);
    const [filterQuery, setFilterQuery] = useState('');

    // Toolbar States
    const [showLabels, setShowLabels] = useState(true);
    const [showGrid, setShowGrid] = useState(true);
    const [isLocked, setIsLocked] = useState(false);
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    
    // Quick Guide State
    const [quickGuideCrop, setQuickGuideCrop] = useState<string | null>(null);
    
    // Interaction State
    const [dragState, setDragState] = useState<{ 
        mode: 'move' | 'resize' | 'none', 
        bedId: string | null, 
        startX: number, 
        startY: number, 
        initialX: number, 
        initialY: number, 
        initialW: number, 
        initialH: number 
    }>({ mode: 'none', bedId: null, startX: 0, startY: 0, initialX: 0, initialY: 0, initialW: 0, initialH: 0 });

    // Custom Bed/Struct Form State
    const [customBedW, setCustomBedW] = useState(4);
    const [customBedH, setCustomBedH] = useState(4);
    const [structName, setStructName] = useState('New Item');
    const [structW, setStructW] = useState(4);
    const [structH, setStructH] = useState(4);
    const [structColor, setStructColor] = useState('#555B51');

    // ... (Data prep and handlers remain same)
    
    // --- Data Prep ---
    const filteredGenericCrops = useMemo(() => {
        if (!filterQuery) return GENERIC_CROPS;
        return GENERIC_CROPS.filter(c => c.name.toLowerCase().includes(filterQuery.toLowerCase()));
    }, [filterQuery]);

    const plantCounts = useMemo(() => {
        const counts = new Map<string, { total: number, planned: number }>();
        GENERIC_CROPS.forEach(c => counts.set(c.name, { total: 0, planned: 0 }));
        
        gardenPlants.forEach(gp => {
            const variety = plantVarieties.find(v => v.id === gp.varietyId);
            if (variety) {
                const current = counts.get(variety.crop) || { total: 0, planned: 0 };
                // If it has x/y, it's planned on grid
                const isPlanned = gp.x !== undefined && gp.y !== undefined;
                counts.set(variety.crop, { 
                    total: current.total + gp.count, 
                    planned: current.planned + (isPlanned ? 1 : 0)
                });
            }
        });
        return counts;
    }, [gardenPlants, plantVarieties]);

    // ... (Handlers)
    const handleBedMouseDown = (e: React.MouseEvent, bedId: string) => {
        if (e.button !== 0 || isLocked) return;
        e.stopPropagation();
        const bed = beds.find(b => b.id === bedId);
        if (!bed) return;
        
        setDragState({
            mode: 'move',
            bedId,
            startX: e.clientX,
            startY: e.clientY,
            initialX: bed.x,
            initialY: bed.y,
            initialW: bed.width, 
            initialH: bed.height 
        });
    };

    const handleResizeStart = (e: React.MouseEvent, bedId: string) => {
        if (e.button !== 0 || isLocked) return;
        e.stopPropagation();
        const bed = beds.find(b => b.id === bedId);
        if (!bed) return;

        setDragState({
            mode: 'resize',
            bedId,
            startX: e.clientX,
            startY: e.clientY,
            initialX: bed.x, 
            initialY: bed.y, 
            initialW: bed.width,
            initialH: bed.height
        });
    };

    const handleGlobalMouseMove = (e: React.MouseEvent) => {
        if (dragState.mode === 'none' || !dragState.bedId) return;

        const bed = beds.find(b => b.id === dragState.bedId);
        if (!bed) return;

        const deltaX = e.clientX - dragState.startX;
        const deltaY = e.clientY - dragState.startY;

        if (dragState.mode === 'move') {
            let newX = dragState.initialX + deltaX;
            let newY = dragState.initialY + deltaY;

            if (isSnapToGrid) {
                newX = Math.round(newX / PIXELS_PER_FOOT) * PIXELS_PER_FOOT;
                newY = Math.round(newY / PIXELS_PER_FOOT) * PIXELS_PER_FOOT;
            }
            newX = Math.max(0, newX);
            newY = Math.max(0, newY);

            actions.updateBed({ ...bed, x: newX, y: newY });

        } else if (dragState.mode === 'resize') {
            const inchesDeltaX = (deltaX / PIXELS_PER_FOOT) * 12;
            const inchesDeltaY = (deltaY / PIXELS_PER_FOOT) * 12;

            let newW = dragState.initialW + inchesDeltaX;
            let newH = dragState.initialH + inchesDeltaY;

            if (isSnapToGrid) {
                newW = Math.round(newW / 12) * 12;
                newH = Math.round(newH / 12) * 12;
            }
            newW = Math.max(12, newW);
            newH = Math.max(12, newH);

            actions.updateBed({ ...bed, width: newW, height: newH });
        }
    };

    const handleGlobalMouseUp = () => {
        setDragState({ ...dragState, mode: 'none', bedId: null });
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('type');
        
        if (isLocked) return;

        const container = e.currentTarget;
        const rect = container.getBoundingClientRect();
        const scrollLeft = container.scrollLeft;
        const scrollTop = container.scrollTop;
        
        const GRID_MARGIN_LEFT = 32;
        const GRID_MARGIN_TOP = 24;

        let x = (e.clientX - rect.left + scrollLeft) - GRID_MARGIN_LEFT;
        let y = (e.clientY - rect.top + scrollTop) - GRID_MARGIN_TOP;

        if (isSnapToGrid) {
            x = Math.floor(x / PIXELS_PER_FOOT) * PIXELS_PER_FOOT;
            y = Math.floor(y / PIXELS_PER_FOOT) * PIXELS_PER_FOOT;
        }

        x = Math.max(0, x);
        y = Math.max(0, y);

        if (type === 'new-bed') {
            const w = Number(e.dataTransfer.getData('width')) * 12;
            const h = Number(e.dataTransfer.getData('height')) * 12;
            const shape = e.dataTransfer.getData('shape') as 'rectangle' | 'circle';
            actions.addBed({
                name: shape === 'circle' ? 'Round Bed' : 'New Bed',
                width: w,
                height: h,
                x, y,
                color: '#5d4037',
                type: 'bed',
                shape: shape || 'rectangle'
            });
        } else if (type === 'new-structure') {
            const label = e.dataTransfer.getData('label');
            const color = e.dataTransfer.getData('color');
            const w = Number(e.dataTransfer.getData('width')) * 12;
            const h = Number(e.dataTransfer.getData('height')) * 12;
            const shape = e.dataTransfer.getData('shape') as 'rectangle' | 'circle';
            actions.addBed({
                name: label,
                width: w,
                height: h,
                x, y,
                color: color,
                type: 'structure',
                shape: shape || 'rectangle'
            });
        } else if (type === 'new-plant-generic') {
            const cropName = e.dataTransfer.getData('cropName');
            const spacing = Number(e.dataTransfer.getData('spacing')) || 12;
            const bedSize = spacing > 12 ? 24 : 12; 
            
            actions.addBed({
                name: `${cropName} Patch`,
                width: bedSize,
                height: bedSize,
                x, y,
                color: '#5d4037',
                type: 'bed',
                shape: 'rectangle'
            });
        }
    };

    // ... (handlePlantDropOnBed, handleRotateBed, handleAddCustomBed, handleDeletePlant, handleClearAll, handlePrint)
    const handlePlantDropOnBed = (e: React.DragEvent, bedId: string) => {
        if (isLocked) return; 
        
        const type = e.dataTransfer.getData('type');
        
        const bedElement = e.currentTarget.getBoundingClientRect();
        const clickX = e.clientX - bedElement.left;
        const clickY = e.clientY - bedElement.top;
        
        let inchesX = (clickX / PIXELS_PER_FOOT) * 12;
        let inchesY = (clickY / PIXELS_PER_FOOT) * 12;

        inchesX = Math.max(0, inchesX - 6);
        inchesY = Math.max(0, inchesY - 6);

        if (isSnapToGrid) {
             inchesX = Math.round(inchesX / 12) * 12; 
             inchesY = Math.round(inchesY / 12) * 12;
        }

        let droppedCropName = '';
        let finalVarietyId = '';

        if (type === 'new-plant-generic') {
            const cropName = e.dataTransfer.getData('cropName');
            const spacing = Number(e.dataTransfer.getData('spacing')) || 12;
            droppedCropName = cropName;
            
            const existingVariety = plantVarieties.find(v => v.crop === cropName);
            if (existingVariety) {
                finalVarietyId = existingVariety.id;
            } else {
                const newId = `var_${new Date().getTime()}`;
                actions.addPlantVariety({
                    id: newId,
                    crop: cropName,
                    variety: 'Generic',
                    sprite: '',
                    tags: ['generic'],
                    spacing: { inRowInches: spacing, betweenRowsInches: spacing },
                    schedules: {}
                });
                finalVarietyId = newId;
            }
            
            actions.addGardenPlant({
                varietyId: finalVarietyId,
                count: 1,
                stage: 'Seedling',
                fertilizerType: 'Organic',
                bedId,
                x: inchesX,
                y: inchesY
            });
        } else if (type === 'existing-plant') {
            const plantId = e.dataTransfer.getData('plantId');
            if (plantId) {
                actions.updatePlantPosition(plantId, bedId, inchesX, inchesY);
                const p = gardenPlants.find(pl => pl.id === plantId);
                const v = p ? plantVarieties.find(va => va.id === p.varietyId) : null;
                if (v) droppedCropName = v.crop;
            }
        }

         if (droppedCropName) {
            const nearbyPlants = gardenPlants.filter(p => {
                if (p.bedId !== bedId) return false;
                const dist = Math.sqrt(Math.pow((p.x || 0) - inchesX, 2) + Math.pow((p.y || 0) - inchesY, 2));
                return dist < 24;
            });

            for (const neighbor of nearbyPlants) {
                const varietyB = plantVarieties.find(v => v.id === neighbor.varietyId);
                if (varietyB) {
                    const status = checkCompanion(droppedCropName, varietyB.crop);
                    if (status === 'bad') {
                        setAlert({ type: 'bad', message: `${droppedCropName} and ${varietyB.crop} are poor companions!` });
                        setTimeout(() => setAlert(null), 4000);
                        break;
                    } else if (status === 'good') {
                         setAlert({ type: 'good', message: `${droppedCropName} and ${varietyB.crop} help each other grow!` });
                         setTimeout(() => setAlert(null), 4000);
                         break;
                    }
                }
            }
        }
    };
    
    const handleRotateBed = (bedId: string) => {
        if (isLocked) return;
        const bed = beds.find(b => b.id === bedId);
        if (bed) {
            actions.updateBed({ ...bed, width: bed.height, height: bed.width });
        }
    };

    const handleAddCustomBed = () => {
        const centerX = (garden.width * PIXELS_PER_FOOT) / 2 - (customBedW * 12 / 12 * PIXELS_PER_FOOT / 2);
        const centerY = (garden.length * PIXELS_PER_FOOT) / 2;
        actions.addBed({
            name: 'Custom Bed',
            width: customBedW * 12,
            height: customBedH * 12,
            x: Math.max(0, centerX),
            y: Math.max(0, centerY),
            color: '#5d4037',
            type: 'bed',
            shape: 'rectangle'
        });
    };
    
    const handleDeletePlant = (plantId: string) => {
        if (isLocked) return;
        actions.removePlantFromBed(plantId);
    };

    const handleClearAll = () => {
        beds.forEach(b => actions.deleteBed(b.id));
        setConfirmClear(false);
    };

    const handlePrint = () => {
        window.print();
    };

    const renderSidebarContent = () => {
        switch (activeTab) {
            case 'size':
                return (
                    <SidebarPanel title="Yard Dimensions">
                         <div className="space-y-4">
                            <p className="text-sm text-hp-brown">The blue grid defines the perimeter of your total yard/plot space.</p>
                            <div>
                                <label className="block text-sm font-bold text-hp-brown mb-1">Width (ft)</label>
                                <input 
                                    type="number" 
                                    value={garden.width} 
                                    onChange={e => actions.updateGardenInfo({ width: Number(e.target.value) })}
                                    className="w-full p-2 border border-hp-brown/30 rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-hp-brown mb-1">Length (ft)</label>
                                <input 
                                    type="number" 
                                    value={garden.length} 
                                    onChange={e => actions.updateGardenInfo({ length: Number(e.target.value) })}
                                    className="w-full p-2 border border-hp-brown/30 rounded"
                                />
                            </div>
                        </div>
                    </SidebarPanel>
                );
            case 'beds':
                return (
                    <SidebarPanel title="Garden Beds">
                        <div className="border-b border-hp-brown/10 pb-4 mb-4">
                            <h4 className="font-bold text-hp-brown mb-2 text-sm">Create Custom</h4>
                            <div className="flex gap-2 mb-2">
                                <div>
                                    <label className="text-xs">Width (ft)</label>
                                    <input type="number" value={customBedW} onChange={e => setCustomBedW(Number(e.target.value))} className="w-full border p-1 rounded" />
                                </div>
                                <div>
                                    <label className="text-xs">Length (ft)</label>
                                    <input type="number" value={customBedH} onChange={e => setCustomBedH(Number(e.target.value))} className="w-full border p-1 rounded" />
                                </div>
                            </div>
                            <button onClick={handleAddCustomBed} className="w-full bg-hp-green text-white text-xs font-bold py-2 rounded hover:bg-hp-dark-green">Add Custom Bed</button>
                        </div>

                        <p className="text-sm text-hp-brown mb-2">Standard Sizes (Drag to Add)</p>
                        <div className="grid grid-cols-1 gap-2 mb-6">
                            <DraggableBedTemplate width={4} height={4} label="4' x 4' Bed" />
                            <DraggableBedTemplate width={4} height={8} label="4' x 8' Bed" />
                            <DraggableBedTemplate width={4} height={12} label="4' x 12' Bed" />
                            <DraggableBedTemplate width={3} height={6} label="3' x 6' Bed" />
                            <DraggableBedTemplate width={4} height={4} label="4' Round" shape="circle" />
                        </div>
                    </SidebarPanel>
                );
            case 'plants':
                 return (
                    <SidebarPanel title="Add Plants">
                         <div className="mb-4">
                             <input 
                                type="text" 
                                placeholder="Search crops..." 
                                value={filterQuery}
                                onChange={(e) => setFilterQuery(e.target.value)}
                                className="w-full p-2 border border-hp-brown/30 rounded text-sm"
                             />
                         </div>
                         <p className="text-xs text-hp-brown/60 mb-2 italic">Drag onto a bed, or drop on grid to create a new patch.</p>
                         {filteredGenericCrops.map(c => {
                             const counts = plantCounts.get(c.name) || { total: 0, planned: 0 };
                             // Find existing variety to check specific inventory if added
                             const existingVar = plantVarieties.find(pv => pv.crop === c.name);
                             
                             return (
                                 <DraggableGenericCrop 
                                    key={c.name} 
                                    crop={c} 
                                    totalCount={counts.total}
                                    planCount={counts.planned}
                                    inventoryCount={existingVar?.quantityOwned}
                                    onClickInfo={() => setQuickGuideCrop(c.name)}
                                 />
                             );
                         })}
                    </SidebarPanel>
                );
            case 'shapes':
                return (
                     <SidebarPanel title="Structures">
                        <p className="text-sm text-hp-brown mb-4">Drag structures onto your plan or customize below.</p>
                        <div className="bg-hp-cream p-3 rounded border border-hp-brown/10 mb-4">
                            <h4 className="text-xs font-bold mb-2 uppercase text-hp-brown">Create Custom</h4>
                            <div className="space-y-2 mb-2">
                                <input type="text" placeholder="Name (e.g. Shed)" value={structName} onChange={e => setStructName(e.target.value)} className="w-full p-1 text-sm border rounded" />
                                <div className="flex gap-2">
                                     <input type="number" placeholder="W" value={structW} onChange={e => setStructW(Number(e.target.value))} className="w-1/2 p-1 text-sm border rounded" />
                                     <input type="number" placeholder="L" value={structH} onChange={e => setStructH(Number(e.target.value))} className="w-1/2 p-1 text-sm border rounded" />
                                </div>
                                <div className="flex gap-1 justify-between">
                                    {['#555B51', '#A0522D', '#B8860B', '#00C853', '#D7CCC8'].map(c => (
                                        <div 
                                            key={c} 
                                            onClick={() => setStructColor(c)}
                                            className={`w-6 h-6 rounded cursor-pointer border-2 ${structColor === c ? 'border-hp-green' : 'border-transparent'}`}
                                            style={{ backgroundColor: c }}
                                        ></div>
                                    ))}
                                </div>
                            </div>
                            <DraggableStructure label={structName} color={structColor} width={structW} height={structH} />
                        </div>
                        <h4 className="text-xs font-bold mb-2 uppercase text-hp-brown">Presets</h4>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                             <DraggableStructure label="House" color="#555B51" width={10} height={10} />
                             <DraggableStructure label="Deck" color="#A0522D" width={8} height={6} />
                             <DraggableStructure label="Shed" color="#B8860B" width={6} height={4} />
                             <DraggableStructure label="Compost" color="#00C853" width={3} height={3} />
                             <DraggableStructure label="Path" color="#D7CCC8" width={2} height={4} />
                        </div>
                        <h4 className="text-xs font-bold mb-2 uppercase text-hp-brown">Basic Shapes</h4>
                        <div className="grid grid-cols-2 gap-2">
                             <DraggableStructure label="Circle" color="#A0522D" width={4} height={4} shape="circle" />
                             <DraggableStructure label="Square" color="#A0522D" width={4} height={4} shape="rectangle" />
                        </div>
                    </SidebarPanel>
                );
            default: return null;
        }
    }

    return (
        <div 
            className="flex flex-col h-[calc(100vh-64px)] overflow-hidden"
            onMouseMove={handleGlobalMouseMove}
            onMouseUp={handleGlobalMouseUp}
            onMouseLeave={handleGlobalMouseUp}
        >
            {/* Top Toolbar */}
            <div className="h-12 bg-white border-b border-hp-brown/10 flex items-center justify-between px-4 z-20 shadow-sm shrink-0 print:hidden">
                 <div className="flex items-center gap-4">
                     <label className="flex items-center gap-2 text-sm text-hp-brown font-semibold cursor-pointer select-none">
                        <input type="checkbox" checked={isSnapToGrid} onChange={e => setIsSnapToGrid(e.target.checked)} className="rounded text-hp-green focus:ring-hp-green" />
                        Snap to Grid
                    </label>
                    <div className="h-4 w-px bg-hp-brown/20 mx-2"></div>
                    <div className="flex gap-2 text-hp-brown/60">
                         <button 
                            onClick={() => setShowLabels(!showLabels)} 
                            title={showLabels ? "Hide Labels" : "Show Labels"} 
                            className={`hover:text-hp-green ${showLabels ? 'text-hp-green' : 'text-hp-brown/60'}`}
                         >
                            {showLabels ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5" />}
                        </button>
                         <button 
                            onClick={() => setShowGrid(!showGrid)} 
                            title={showGrid ? "Hide Grid" : "Show Grid"} 
                            className={`hover:text-hp-green ${showGrid ? 'text-hp-green' : 'text-hp-brown/60'}`}
                         >
                            <GridIcon className="w-5 h-5" />
                        </button>
                         <button 
                            onClick={() => setIsLocked(!isLocked)} 
                            title={isLocked ? "Unlock Plan" : "Lock Plan"} 
                            className={`hover:text-hp-green ${isLocked ? 'text-red-500' : 'text-hp-brown/60'}`}
                        >
                            {isLocked ? <LockClosedIcon className="w-5 h-5" /> : <LockOpenIcon className="w-5 h-5" />}
                        </button>
                         <button 
                            onClick={() => setConfirmClear(true)} 
                            title="Clear All" 
                            className="text-red-400 hover:text-red-500"
                        >
                            <TrashIcon className="w-5 h-5" />
                        </button>
                         <button 
                            onClick={() => setIsInfoModalOpen(true)} 
                            title="Info" 
                            className="text-hp-brown/60 hover:text-hp-green"
                        >
                            <InfoIcon className="w-5 h-5" />
                        </button>
                         <button 
                            onClick={handlePrint} 
                            title="Print Plan" 
                            className="text-hp-brown/60 hover:text-hp-green"
                        >
                            <PrinterIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Navigation Strip */}
                <div className="w-16 bg-white border-r border-hp-brown/10 flex flex-col items-center py-2 z-20 shrink-0 print:hidden">
                    <NavItem icon={RulerIcon} label="Size" active={activeTab === 'size'} onClick={() => setActiveTab('size')} />
                    <NavItem icon={BedIcon} label="Beds" active={activeTab === 'beds'} onClick={() => setActiveTab('beds')} />
                    <NavItem icon={PlantIcon} label="Plants" active={activeTab === 'plants'} onClick={() => setActiveTab('plants')} />
                    <NavItem icon={ShapesIcon} label="Shapes" active={activeTab === 'shapes'} onClick={() => setActiveTab('shapes')} />
                </div>

                {/* Sidebar Panel */}
                <div className="w-64 border-r border-hp-brown/10 z-10 shrink-0 transition-all duration-300 print:hidden">
                    {renderSidebarContent()}
                </div>

                {/* Main Canvas Area */}
                <div 
                    className="flex-1 relative bg-[#e0f7fa]/30 overflow-auto cursor-default print:bg-white print:overflow-visible"
                    onDragOver={e => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'copy';
                    }}
                    onDrop={handleDrop}
                >
                     <div 
                        className="relative min-w-full min-h-full print:min-w-0 print:min-h-0"
                        style={{ width: `${Math.max(window.innerWidth, garden.width * PIXELS_PER_FOOT + 100)}px`, height: `${Math.max(window.innerHeight, garden.length * PIXELS_PER_FOOT + 100)}px` }}
                     >
                        {/* Rulers */}
                        <Ruler orientation="horizontal" length={garden.width} />
                        <Ruler orientation="vertical" length={garden.length} />

                        {/* Grid & Content Container */}
                        <div 
                            className="absolute top-6 left-8 bg-white"
                            style={{ 
                                width: `${garden.width * PIXELS_PER_FOOT}px`, 
                                height: `${garden.length * PIXELS_PER_FOOT}px`,
                                backgroundImage: showGrid ? `
                                    linear-gradient(to right, #b2ebf2 1px, transparent 1px),
                                    linear-gradient(to bottom, #b2ebf2 1px, transparent 1px)
                                ` : 'none',
                                backgroundSize: `${PIXELS_PER_FOOT}px ${PIXELS_PER_FOOT}px`
                            }}
                        >
                            {/* Render Beds */}
                            {beds.map(bed => (
                                <GridBed 
                                    key={bed.id}
                                    bed={bed}
                                    plants={gardenPlants.filter(p => p.bedId === bed.id)}
                                    onPlantDrop={handlePlantDropOnBed}
                                    onDelete={actions.deleteBed}
                                    onRotate={handleRotateBed}
                                    onRename={(id, name) => actions.updateBed({ ...bed, name })}
                                    onMouseDown={(e) => handleBedMouseDown(e, bed.id)}
                                    onResizeStart={(e) => handleResizeStart(e, bed.id)}
                                    onDeletePlant={handleDeletePlant}
                                    onOpenGuide={(variety) => setQuickGuideCrop(variety.crop)}
                                    isLocked={isLocked}
                                    showLabels={showLabels}
                                />
                            ))}
                        </div>
                     </div>
                     {alert && <CompanionAlert type={alert.type} message={alert.message} />}
                </div>
            </div>

            {/* Quick Guide Modal (Centered Overlay) */}
            {quickGuideCrop && (
                <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
                    <div className="pointer-events-auto">
                        <QuickGuide cropName={quickGuideCrop} onClose={() => setQuickGuideCrop(null)} />
                    </div>
                </div>
            )}

            {/* Modals */}
            <Modal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} title="How to Use">
                <InfoModalContent />
            </Modal>
            
            <ConfirmModal 
                isOpen={confirmClear} 
                onClose={() => setConfirmClear(false)} 
                onConfirm={handleClearAll}
                title="Clear Garden Plan"
                message="Are you sure you want to remove all beds and plants from your layout? This will only affect the layout view, but plants removed here will need to be re-added."
            />
            
            {/* Inline Print Styles */}
            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        .print\\:hidden {
                            display: none !important;
                        }
                        .print\\:bg-white {
                            background-color: white !important;
                        }
                        .print\\:overflow-visible {
                            overflow: visible !important;
                        }
                        /* Show canvas and children */
                        .relative.bg-\\[\\#e0f7fa\\]\\/30, 
                        .relative.bg-\\[\\#e0f7fa\\]\\/30 * {
                            visibility: visible;
                        }
                        /* Reset positioning for print */
                        .relative.bg-\\[\\#e0f7fa\\]\\/30 {
                            position: absolute;
                            left: 0;
                            top: 0;
                            margin: 0;
                            padding: 0;
                            width: 100% !important;
                            height: auto !important;
                        }
                    }
                `}
            </style>
        </div>
    );
};
