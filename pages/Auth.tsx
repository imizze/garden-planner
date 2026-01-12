
import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useGardenStore } from '../store/gardenStore';
import { useOnboardingStore } from '../store/onboardingStore';
import { useNavigate } from 'react-router-dom';

export const Auth: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [gardenName, setGardenName] = useState('');
    
    const { login, signup } = useAuthStore();
    const { updateGardenInfo, resetStore, loadState } = useGardenStore((state) => state.actions);
    const onboardingActions = useOnboardingStore((state) => state.actions);
    
    const navigate = useNavigate();

    // Password validation state
    const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
    const [isPasswordTouched, setIsPasswordTouched] = useState(false);

    const validatePassword = (pwd: string) => {
        const errors: string[] = [];
        if (pwd.length < 8) errors.push("At least 8 characters");
        if (!/[A-Z]/.test(pwd)) errors.push("At least one uppercase letter");
        if (!/[0-9]/.test(pwd)) errors.push("At least one number");
        // Optional: Special char
        // if (!/[^A-Za-z0-9]/.test(pwd)) errors.push("At least one special character");
        return errors;
    };

    useEffect(() => {
        if (!isLogin && password) {
            setPasswordErrors(validatePassword(password));
        } else {
            setPasswordErrors([]);
        }
    }, [password, isLogin]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!isLogin) {
            const errors = validatePassword(password);
            if (errors.length > 0) {
                setIsPasswordTouched(true);
                return;
            }
        }

        if (isLogin) {
            login(email);
            // Attempt to load existing user data
            const savedData = localStorage.getItem(`harvestpak_data_${email}`);
            if (savedData) {
                try {
                    const parsed = JSON.parse(savedData);
                    loadState(parsed);
                    // Also check if onboarding was completed for this user?
                    // Onboarding state is also persisted globally currently.
                    // For a robust multi-user implementation, onboarding state should also be user-specific.
                    // For now, we assume if data exists, they are past onboarding unless explicit reset.
                } catch (e) {
                    console.error("Failed to load user data", e);
                }
            } else {
                // First time on this device for this user, or new user via Login?
                // Safety: Clear any previous session data
                resetStore();
            }
        } else {
            // New User Setup: Ensure a blank slate
            resetStore(); 
            onboardingActions.reset();
            
            signup(email, name);
            // Personalize the garden name immediately upon signup
            const finalGardenName = gardenName.trim() || `${name.split(' ')[0]}'s Garden`;
            updateGardenInfo({ name: finalGardenName });
        }
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-hp-cream flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border-2 border-hp-brown/20 rounded-xl shadow-xl overflow-hidden">
                <div className="bg-hp-cream p-8 text-center border-b-2 border-hp-brown/10">
                    <img src="https://harvestpak.com/wp-content/uploads/2025/10/Full-Logo-Main-Colors-scaled.png" alt="HarvestPak" className="h-16 mx-auto mb-4" />
                    <h1 className="text-2xl font-serif text-hp-dark-green">
                        {isLogin ? 'Welcome Back' : 'Join the Garden'}
                    </h1>
                    <p className="text-hp-brown/70 mt-2 font-sans">
                        {isLogin ? 'Sign in to access your garden plan.' : 'Create an account to start your journey.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-4">
                    {!isLogin && (
                        <>
                            <div>
                                <label className="block text-sm font-semibold text-hp-brown mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required={!isLogin}
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full p-3 border border-hp-brown/30 rounded-lg focus:outline-none focus:border-hp-green transition-colors bg-white"
                                    placeholder="Johnny Appleseed"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-hp-brown mb-1">Garden Name</label>
                                <input
                                    type="text"
                                    value={gardenName}
                                    onChange={e => setGardenName(e.target.value)}
                                    className="w-full p-3 border border-hp-brown/30 rounded-lg focus:outline-none focus:border-hp-green transition-colors bg-white"
                                    placeholder="e.g. My Victory Garden"
                                />
                            </div>
                        </>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-hp-brown mb-1">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full p-3 border border-hp-brown/30 rounded-lg focus:outline-none focus:border-hp-green transition-colors bg-white"
                            placeholder="you@example.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-hp-brown mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={e => {
                                setPassword(e.target.value);
                                if (!isLogin) setIsPasswordTouched(true);
                            }}
                            className={`w-full p-3 border rounded-lg focus:outline-none transition-colors bg-white ${
                                !isLogin && isPasswordTouched && passwordErrors.length > 0 
                                ? 'border-red-500 focus:border-red-500' 
                                : 'border-hp-brown/30 focus:border-hp-green'
                            }`}
                            placeholder="••••••••"
                        />
                        {!isLogin && isPasswordTouched && passwordErrors.length > 0 && (
                            <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                                <p className="font-semibold mb-1">Password requirements:</p>
                                <ul className="list-disc list-inside">
                                    {passwordErrors.map((err, idx) => <li key={idx}>{err}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-hp-green text-white font-bold py-3 rounded-lg hover:bg-hp-dark-green transition-transform transform active:scale-[0.98] shadow-md mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!isLogin && passwordErrors.length > 0}
                    >
                        {isLogin ? 'Sign In' : 'Create Account'}
                    </button>
                </form>

                <div className="bg-hp-cream/50 p-4 text-center border-t border-hp-brown/10">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setPasswordErrors([]);
                            setIsPasswordTouched(false);
                            setPassword('');
                        }}
                        className="text-sm font-semibold text-hp-green hover:underline"
                    >
                        {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                    </button>
                </div>
            </div>
            
             <p className="mt-8 text-center text-xs text-hp-brown/40">
                &copy; {new Date().getFullYear()} HarvestPak. Grow Your Legacy.
            </p>
        </div>
    );
};
