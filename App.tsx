
import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Plan } from './pages/Plan';
import { Plants } from './pages/Plants';
import { PlantCatalog } from './pages/PlantCatalog';
import { CropLibrary } from './pages/CropLibrary';
import { Todos } from './pages/Todos';
import { Journal } from './pages/Journal';
import { Harvest } from './pages/Harvest';
import { Help } from './pages/Help';
import { useTaskGenerator } from './hooks/useTaskGenerator';
import { GardenCalendar } from './pages/GardenCalendar';
import { Auth } from './pages/Auth';
import { useAuthStore } from './store/authStore';
import { OnboardingWizard } from './components/OnboardingWizard';
import { useOnboardingStore } from './store/onboardingStore';
import { useGardenStore } from './store/gardenStore';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }
    return <>{children}</>;
};

// Fix: Create a component for protected pages to avoid TypeScript inference issues
// with children props when using a variable.
const ProtectedPages: React.FC = () => {
  return (
    <ProtectedRoute>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/plants" element={<Plants />} />
          <Route path="/catalog" element={<PlantCatalog />} />
          <Route path="/library" element={<CropLibrary />} />
          <Route path="/calendar" element={<GardenCalendar />} />
          <Route path="/todos" element={<Todos />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/harvest" element={<Harvest />} />
          <Route path="/help" element={<Help />} />
        </Routes>
      </Layout>
    </ProtectedRoute>
  );
};

function App() {
  useTaskGenerator();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { isVisible, isComplete, actions: onboardingActions } = useOnboardingStore();

  useEffect(() => {
    if (isAuthenticated && !isComplete) {
      onboardingActions.start();
    }
  }, [isAuthenticated, isComplete, onboardingActions]);

  // Persist User Data Logic
  useEffect(() => {
      const unsub = useGardenStore.subscribe((state) => {
          const auth = useAuthStore.getState();
          if (auth.isAuthenticated && auth.user?.email) {
              const dataToSave = {
                  garden: state.garden,
                  gardenPlants: state.gardenPlants,
                  plantVarieties: state.plantVarieties,
                  tasks: state.tasks,
                  journalEntries: state.journalEntries,
                  harvestEntries: state.harvestEntries,
                  beds: state.beds
              };
              localStorage.setItem(`harvestpak_data_${auth.user.email}`, JSON.stringify(dataToSave));
          }
      });
      return () => unsub();
  }, []);

  return (
    <>
      <Router>
        <Routes>
          <Route path="/auth" element={
              isAuthenticated ? <Navigate to="/" replace /> : <Auth />
          } />
          
          <Route path="/*" element={<ProtectedPages />} />
        </Routes>
      </Router>
      {isAuthenticated && isVisible && <OnboardingWizard />}
    </>
  );
}

export default App;
