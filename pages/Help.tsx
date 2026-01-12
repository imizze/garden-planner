
import React, { useState, FormEvent, useRef } from 'react';
import { Card } from '../components/ui/Card';
import { GoogleGenAI, Type } from '@google/genai';
import { LeafIcon, PlusIcon } from '../components/icons';
import { GENERIC_CROPS } from '../data/cropList';

interface OtherIssue {
    name: string;
    description: string;
}

interface DiagnosisResponse {
    plantName: string;
    diagnosis: string;
    isPest: boolean;
    description: string;
    solutions: string[];
    prevention: string[];
    otherPotentialIssues: OtherIssue[];
}

// Utility to resize images to prevent massive payloads freezing the UI
const resizeImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.7)); // 70% quality JPEG
                } else {
                    reject(new Error("Could not get canvas context"));
                }
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
};

const DiagnosisResult: React.FC<{ result: DiagnosisResponse }> = ({ result }) => {
    // Fallback logic
    const displayDiagnosis = result.diagnosis || 
                            (result.otherPotentialIssues?.[0]?.name) || 
                            "Unknown Issue";
    
    const displayDescription = result.description || 
                             (result.otherPotentialIssues?.[0]?.description) ||
                             "No detailed description was provided for this issue.";

    return (
        <div className="bg-white rounded-lg border-2 border-hp-brown/10 overflow-hidden shadow-sm mt-6 animate-fade-in">
            <div className="bg-hp-dark-green text-white p-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-serif">Diagnosis Complete</h3>
                    <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${result.isPest ? 'bg-red-500' : 'bg-yellow-500'}`}>
                        {result.isPest ? 'Pest Detected' : 'Disease / Issue'}
                    </span>
                </div>
                <p className="text-hp-cream/80 text-sm mt-1">Identified on: {result.plantName || 'Unknown Plant'}</p>
            </div>
            
            <div className="p-6 space-y-6">
                <div className="bg-hp-yellow/10 p-3 rounded text-center border border-hp-yellow/20">
                    <p className="text-xs text-hp-brown/70 italic">
                        <strong>Note:</strong> This automated tool can make mistakes. If you are unsure about the diagnosis or treatment, please contact the <strong>Harvest Hotline</strong> or your local cooperative extension office.
                    </p>
                </div>

                <div>
                    <h4 className="font-bold text-hp-brown text-sm uppercase tracking-wide mb-2">Primary Diagnosis</h4>
                    <div className="bg-hp-cream/30 p-4 rounded border-l-4 border-hp-green">
                        <p className="text-2xl font-serif text-hp-dark-green mb-2">
                            {displayDiagnosis}
                        </p>
                        <p className="text-hp-brown/80 leading-relaxed">
                            {displayDescription}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-bold text-hp-green text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                            Organic Solutions
                        </h4>
                        <ul className="space-y-2">
                            {(result.solutions && result.solutions.length > 0) ? result.solutions.map((sol, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-hp-brown">
                                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-hp-green flex-shrink-0"></span>
                                    <span>{sol}</span>
                                </li>
                            )) : (
                                <li className="text-sm text-hp-brown/60 italic">No specific solutions found.</li>
                            )}
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-hp-orange text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                            Prevention
                        </h4>
                        <ul className="space-y-2">
                             {(result.prevention && result.prevention.length > 0) ? result.prevention.map((prev, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-sm text-hp-brown">
                                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-hp-orange flex-shrink-0"></span>
                                    <span>{prev}</span>
                                </li>
                            )) : (
                                 <li className="text-sm text-hp-brown/60 italic">No prevention tips found.</li>
                            )}
                        </ul>
                    </div>
                </div>

                {result.otherPotentialIssues && result.otherPotentialIssues.length > 0 && (
                    <div className="border-t border-hp-brown/10 pt-4">
                        <h4 className="font-bold text-hp-brown text-sm uppercase tracking-wide mb-3">Other Possibilities</h4>
                        <div className="space-y-3">
                            {result.otherPotentialIssues.slice(0, 3).map((issue, idx) => (
                                <div key={idx} className="bg-gray-50 p-3 rounded border border-gray-100">
                                    <p className="font-bold text-hp-dark-green text-sm">{issue.name}</p>
                                    <p className="text-xs text-hp-brown/70">{issue.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const PlantDoctor: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [result, setResult] = useState<DiagnosisResponse | null>(null);
    const [status, setStatus] = useState<'idle' | 'compressing' | 'analyzing' | 'error'>('idle');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                setStatus('compressing');
                const resizedImage = await resizeImage(file);
                setImage(resizedImage);
                setResult(null);
                setStatus('idle');
            } catch (err) {
                console.error("Error processing image:", err);
                alert("Error processing image. Please try a different photo.");
                setStatus('idle');
            }
        }
    };

    const analyzeImage = async () => {
        if (!image) return;
        setStatus('analyzing');
        
        try {
            const base64Data = image.split(',')[1];
            
            const prompt = `You are an expert plant pathologist. Analyze this plant image carefully.
            
            1. Identify the plant type.
            2. Identify the SPECIFIC disease, pest, or issue (e.g., "Blossom End Rot", "Early Blight", "Tomato Hornworm").
               - If it looks like Blossom End Rot, explicitly name it "Blossom End Rot".
               - Do NOT return an empty string for the diagnosis. If you are unsure, provide your best educated guess based on the symptoms.
            3. Provide organic solutions and prevention tips.

            IMPORTANT: All response text MUST be in English.
            
            Return a valid JSON object matching the schema.
            `;

            // Timeout promise to prevent infinite hanging
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error("Request timed out")), 25000)
            );

            const apiPromise = ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
                    { text: prompt }
                ],
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            plantName: { type: Type.STRING },
                            diagnosis: { type: Type.STRING },
                            isPest: { type: Type.BOOLEAN },
                            description: { type: Type.STRING },
                            solutions: { type: Type.ARRAY, items: { type: Type.STRING } },
                            prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
                            otherPotentialIssues: { 
                                type: Type.ARRAY, 
                                items: { 
                                    type: Type.OBJECT, 
                                    properties: {
                                        name: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    }
                                } 
                            }
                        },
                        required: ["plantName", "diagnosis", "isPest", "description", "solutions", "prevention"]
                    }
                }
            });

            // Race the API call against the timeout
            const response = await Promise.race([apiPromise, timeoutPromise]) as any;
            
            const jsonText = response.text || "{}";
            const json = JSON.parse(jsonText);
            setResult(json);
            setStatus('idle');
        } catch (error) {
            console.error("Diagnosis failed", error);
            setStatus('error');
            alert("Analysis failed or timed out. Please ensure you have an active internet connection and try again.");
            setStatus('idle');
        }
    };

    return (
        <Card title="Plant Doctor (Photo Diagnosis)">
            <div className="space-y-4">
                <p className="text-sm text-hp-brown/80">Upload a photo of your sick plant for an instant diagnosis and treatment plan.</p>
                
                {!result && (
                    <div 
                        className={`border-2 border-dashed border-hp-brown/30 rounded-lg p-8 text-center cursor-pointer transition-colors bg-white ${status === 'compressing' ? 'opacity-50 cursor-wait' : 'hover:bg-hp-brown/5'}`}
                        onClick={() => status === 'idle' && fileInputRef.current?.click()}
                    >
                        {image ? (
                            <img src={image} alt="Upload preview" className="max-h-64 mx-auto rounded shadow-sm" />
                        ) : (
                            <div className="flex flex-col items-center py-4">
                                <div className="w-16 h-16 bg-hp-green/10 rounded-full flex items-center justify-center mb-4">
                                    <PlusIcon className="w-8 h-8 text-hp-green" />
                                </div>
                                <span className="text-hp-dark-green font-bold text-lg">Click to Upload Photo</span>
                                <span className="text-hp-brown/50 text-sm mt-2">Supports JPG, PNG</span>
                            </div>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleImageUpload} 
                            accept="image/*" 
                            className="hidden" 
                        />
                    </div>
                )}

                {status === 'compressing' && (
                    <p className="text-center text-sm text-hp-green font-semibold animate-pulse">Compressing image...</p>
                )}

                {image && !result && status !== 'compressing' && (
                    <button 
                        onClick={analyzeImage} 
                        disabled={status === 'analyzing'}
                        className="w-full bg-hp-green text-white font-bold py-3 rounded-lg hover:bg-hp-dark-green disabled:opacity-50 shadow-md transition-all flex justify-center items-center gap-2"
                    >
                        {status === 'analyzing' ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                                Analyzing...
                            </>
                        ) : 'Diagnose Problem'}
                    </button>
                )}

                {result && <DiagnosisResult result={result} />}
                
                {result && (
                    <button 
                        onClick={() => { setImage(null); setResult(null); }} 
                        className="w-full mt-4 text-sm font-bold text-hp-brown/60 hover:text-hp-green"
                    >
                        Analyze Another Photo
                    </button>
                )}
            </div>
        </Card>
    );
};

const SymptomSolver: React.FC = () => {
    const [plantType, setPlantType] = useState('');
    const [plantStage, setPlantStage] = useState('Mature (Fruiting/Flowering)');
    const [selectedSymptom, setSelectedSymptom] = useState('');
    const [customSymptom, setCustomSymptom] = useState('');
    const [result, setResult] = useState<DiagnosisResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Sorted list of crops for dropdown
    const cropOptions = Array.from(new Set(GENERIC_CROPS.map(c => c.name))).sort();

    const solveSymptom = async () => {
        if ((!selectedSymptom && !customSymptom) || !plantType) {
            alert("Please select a plant type and describe the symptom.");
            return;
        }
        setIsLoading(true);
        try {
            const combinedSymptom = customSymptom 
                ? `${selectedSymptom ? selectedSymptom + ". " : ""}${customSymptom}`
                : selectedSymptom;

            const prompt = `My ${plantType} plant is in the "${plantStage}" stage of growth. 
            It is showing the following symptoms: "${combinedSymptom}". 
            
            Diagnose the most likely cause (top choice), but also provide 2 alternative possibilities.
            Be specific (e.g. identify "Nitrogen Deficiency" vs "Spider Mites" vs "Powdery Mildew").

            IMPORTANT: All response text (names, descriptions, solutions) MUST be in English.
            
            Return a valid JSON object with these keys: 
            plantName (string: use the plant type), 
            diagnosis (string: pest or disease name of top choice), 
            isPest (boolean), 
            description (string: brief explanation of why these symptoms match the issue in this growth stage), 
            solutions (array of strings: 3 organic treatments), 
            prevention (array of strings: 2 prevention tips),
            otherPotentialIssues (array of objects with keys 'name' and 'description' for 2 alternative causes).`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            plantName: { type: Type.STRING },
                            diagnosis: { type: Type.STRING },
                            isPest: { type: Type.BOOLEAN },
                            description: { type: Type.STRING },
                            solutions: { type: Type.ARRAY, items: { type: Type.STRING } },
                            prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
                            otherPotentialIssues: { 
                                type: Type.ARRAY, 
                                items: { 
                                    type: Type.OBJECT, 
                                    properties: {
                                        name: { type: Type.STRING },
                                        description: { type: Type.STRING }
                                    }
                                } 
                            }
                        },
                        required: ["plantName", "diagnosis", "isPest", "description", "solutions", "prevention"]
                    }
                }
            });
            const jsonText = response.text || "{}";
            const json = JSON.parse(jsonText);
            setResult(json);
        } catch (e) {
            console.error(e);
            alert("Could not retrieve answer. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card title="Symptom Solver">
            <div className="space-y-4">
                <p className="text-sm text-hp-brown/80">No photo? Describe the problem to identify the issue.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-hp-brown mb-1">Affected Crop</label>
                        <input 
                            list="symptom-crop-options" 
                            value={plantType} 
                            onChange={e => setPlantType(e.target.value)} 
                            className="w-full p-2 border border-hp-brown/30 rounded bg-white text-sm"
                            placeholder="e.g. Tomato"
                        />
                        <datalist id="symptom-crop-options">
                            {cropOptions.map(c => <option key={c} value={c} />)}
                            <option value="General Vegetable" />
                            <option value="Fruit Tree" />
                            <option value="Herb" />
                            <option value="Flower" />
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-hp-brown mb-1">Growth Stage</label>
                        <select value={plantStage} onChange={e => setPlantStage(e.target.value)} className="w-full p-2 border border-hp-brown/30 rounded bg-white text-sm">
                            <option>Seedling (Just sprouted)</option>
                            <option>Young Transplant (Getting established)</option>
                            <option>Vegetative (Growing leaves/stems)</option>
                            <option>Mature (Fruiting/Flowering)</option>
                            <option>End of Season (Harvesting/Dying back)</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-hp-brown mb-1">Common Symptoms</label>
                    <select value={selectedSymptom} onChange={e => setSelectedSymptom(e.target.value)} className="w-full p-2 border border-hp-brown/30 rounded bg-white text-sm mb-2">
                        <option value="">-- Select a Symptom --</option>
                        
                        <optgroup label="Leaves">
                            <option value="Yellowing older leaves (bottom)">Yellowing older leaves (bottom)</option>
                            <option value="Yellowing new growth (top)">Yellowing new growth (top)</option>
                            <option value="Yellow spots / mottling">Yellow spots / mottling</option>
                            <option value="Brown crispy edges">Brown crispy edges</option>
                            <option value="Black spots">Black spots</option>
                            <option value="White powdery coating">White powdery coating</option>
                            <option value="Holes (chewed)">Holes (chewed)</option>
                            <option value="Curling or distorted">Curling or distorted</option>
                            <option value="Wilting (even when watered)">Wilting (even when watered)</option>
                            <option value="Purple tints or veins">Purple tints or veins</option>
                        </optgroup>

                        <optgroup label="Stems & Roots">
                            <option value="Stem cut off at base">Stem cut off at base</option>
                            <option value="Black/brown streaks on stem">Black/brown streaks on stem</option>
                            <option value="Mushy or slimy stem">Mushy or slimy stem</option>
                            <option value="Stunted growth">Stunted growth</option>
                        </optgroup>

                        <optgroup label="Fruit & Flowers">
                            <option value="Flowers dropping off">Flowers dropping off</option>
                            <option value="Rotting on bottom of fruit">Rotting on bottom of fruit (Blossom End)</option>
                            <option value="Cracked fruit skin">Cracked fruit skin</option>
                            <option value="Deformed or weird shapes">Deformed or weird shapes</option>
                            <option value="Holes in fruit">Holes in fruit</option>
                        </optgroup>

                        <optgroup label="Pests & Signs">
                            <option value="Visible bugs (Aphids, Beetles)">Visible bugs</option>
                            <option value="Fine webbing">Fine webbing</option>
                            <option value="Sticky residue (Honeydew)">Sticky residue (Honeydew)</option>
                            <option value="Slime trails">Slime trails</option>
                            <option value="White fly-like insects">White fly-like insects</option>
                        </optgroup>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-bold text-hp-brown mb-1">Describe the problem (Optional)</label>
                    <textarea 
                        placeholder="Add more details here if the dropdown didn't cover it..." 
                        value={customSymptom} 
                        onChange={e => setCustomSymptom(e.target.value)} 
                        rows={2}
                        className="w-full p-2 border border-hp-brown/30 rounded bg-white text-sm"
                    />
                </div>
                
                {!result && (
                    <button onClick={solveSymptom} disabled={isLoading || (!selectedSymptom && !customSymptom)} className="w-full bg-hp-yellow text-hp-brown font-bold py-3 rounded-lg hover:bg-yellow-400 disabled:opacity-50 transition-colors shadow-sm">
                        {isLoading ? 'Diagnosing...' : 'Identify Problem'}
                    </button>
                )}

                {result && <DiagnosisResult result={result} />}
                {result && (
                    <button onClick={() => setResult(null)} className="w-full text-xs font-bold text-hp-brown/60 hover:text-hp-green">Reset</button>
                )}
            </div>
        </Card>
    );
};

export const Help: React.FC = () => {
    return (
        <div>
            <h1 className="text-4xl font-serif text-hp-dark-green mb-6">Plant Health Hub</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PlantDoctor />
                <div className="space-y-6">
                    <SymptomSolver />
                </div>
            </div>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card title="From the Blog">
                    <div className="space-y-4">
                        <a href="#" className="block p-4 bg-white rounded-lg border border-hp-brown/10 hover:border-hp-green hover:shadow-md transition-all">
                            <h4 className="font-semibold text-hp-dark-green text-lg">5 Common Mistakes New Gardeners Make</h4>
                            <p className="text-sm text-hp-brown mt-1">Avoid these pitfalls and set your garden up for success from day one.</p>
                        </a>
                        <a href="#" className="block p-4 bg-white rounded-lg border border-hp-brown/10 hover:border-hp-green hover:shadow-md transition-all">
                            <h4 className="font-semibold text-hp-dark-green text-lg">A Guide to Companion Planting</h4>
                            <p className="text-sm text-hp-brown mt-1">Learn which plants help each other thrive to naturally deter pests.</p>
                        </a>
                    </div>
                </Card>
                <Card title="Harvest Hotline">
                    <div className="space-y-4">
                         <p className="text-hp-brown">Have a question that needs a personal touch? Reach out to our expert gardeners!</p>
                        <div className="bg-hp-cream p-4 rounded-lg border border-hp-brown/10 space-y-3">
                            <div>
                                <h4 className="font-semibold text-hp-dark-green">Email Us</h4>
                                <a href="mailto:hotline@harvestpak.com" className="text-sm text-hp-brown hover:text-hp-green underline">hotline@harvestpak.com</a>
                            </div>
                            <div>
                                <h4 className="font-semibold text-hp-dark-green">Text Us</h4>
                                <p className="text-sm text-hp-brown">561-331-1113</p>
                            </div>
                            <div>
                                <h4 className="font-semibold text-hp-dark-green">Chat on WhatsApp</h4>
                                <a href="https://wa.me/15613311113" target="_blank" rel="noopener noreferrer" className="text-sm text-hp-brown hover:text-hp-green underline">
                                    Click here to chat
                                </a>
                            </div>
                        </div>
                        <div className="pt-2 border-t border-hp-brown/10">
                            <p className="text-sm font-bold text-hp-brown mb-3">Download the Mobile App</p>
                            <div className="flex gap-2">
                                <button className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800 transition-colors">
                                    <svg viewBox="0 0 384 512" fill="currentColor" className="w-5 h-5"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 52.3-11.4 69.5-34.3z"/></svg>
                                    <div className="text-left">
                                        <div className="text-[9px] uppercase leading-none">Download on the</div>
                                        <div className="text-xs font-bold leading-none">App Store</div>
                                    </div>
                                </button>
                                <button className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800 transition-colors">
                                    <svg viewBox="0 0 512 512" fill="currentColor" className="w-5 h-5"><path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/></svg>
                                    <div className="text-left">
                                        <div className="text-[9px] uppercase leading-none">Get it on</div>
                                        <div className="text-xs font-bold leading-none">Google Play</div>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};
