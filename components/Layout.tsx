
import React, { useState, ReactNode, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useGardenStore } from '../store/gardenStore';
import { MenuIcon, XIcon, SunIcon, LeafIcon, CalendarIcon, ClipboardListIcon, BookIcon, GiftIcon, CheckCircleIcon, PencilIcon, QuestionMarkCircleIcon, GridIcon, CompassIcon } from './icons';
import { useAuthStore } from '../store/authStore';

interface LayoutProps {
  children?: ReactNode;
}

const navItems = [
  { path: '/', label: 'Dashboard', icon: SunIcon },
  { path: '/plan', label: 'Garden Layout', icon: GridIcon },
  { path: '/plants', label: 'My Crops', icon: LeafIcon },
  { path: '/catalog', label: 'Seed Bank', icon: ClipboardListIcon },
  { path: '/library', label: 'Crop Library', icon: CompassIcon },
  { path: '/calendar', label: 'Garden Calendar', icon: CalendarIcon },
  { path: '/todos', label: 'To-Dos', icon: CheckCircleIcon },
  { path: '/journal', label: 'Journal', icon: BookIcon },
  { path: '/harvest', label: 'Harvest', icon: GiftIcon },
  { path: '/help', label: 'Plant Health Hub', icon: QuestionMarkCircleIcon },
];

export const Layout = ({ children }: LayoutProps) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const garden = useGardenStore((state) => state.garden);
  const updateGardenInfo = useGardenStore((state) => state.actions.updateGardenInfo);
  const resetStore = useGardenStore((state) => state.actions.resetStore);
  const logout = useAuthStore((state) => state.logout);

  const [isEditingName, setIsEditingName] = useState(false);
  const [gardenName, setGardenName] = useState(garden.name);

  useEffect(() => {
    if (!isEditingName) {
      setGardenName(garden.name);
    }
  }, [garden.name, isEditingName]);

  const handleNameSave = () => {
    if (gardenName.trim() && gardenName.trim() !== garden.name) {
      updateGardenInfo({ name: gardenName.trim() });
    }
    setIsEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameSave();
    } else if (e.key === 'Escape') {
      setIsEditingName(false);
      setGardenName(garden.name);
    }
  };

  const GardenNameEditor = () => (
    <div className="mb-4">
      {isEditingName ? (
        <div>
          <label htmlFor="garden-name-editor" className="sr-only">Edit garden name</label>
          <input
            id="garden-name-editor"
            type="text"
            value={gardenName}
            onChange={(e) => setGardenName(e.target.value)}
            onKeyDown={handleNameKeyDown}
            onBlur={handleNameSave}
            className="w-full p-1 border border-hp-brown/30 rounded bg-white text-xl font-serif text-hp-brown"
            autoFocus
          />
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif text-hp-brown truncate pr-2">{garden.name}</h2>
          <button
            onClick={() => setIsEditingName(true)}
            className="p-1 text-hp-brown/70 hover:text-hp-brown transition-colors flex-shrink-0"
            aria-label="Edit garden name"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
        </div>
      )}
      <p className="text-sm text-hp-brown/70">{garden.city}, Zone {garden.zone}</p>
    </div>
  );

  const NavLinks = () => (
    <nav className="mt-4">
      <ul>
        {navItems.map((item) => (
            <li key={item.path} className="relative">
              <NavLink
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 my-1 font-serif text-lg transition-colors duration-200 ease-in-out ${
                    isActive
                      ? 'bg-hp-yellow/50 text-hp-brown border-r-4 border-hp-orange'
                      : 'text-hp-dark-green/80 hover:bg-hp-light-green/20'
                  }`
                }
              >
                <item.icon className="w-6 h-6 mr-4" />
                {item.label}
              </NavLink>
            </li>
          )
        )}
      </ul>
    </nav>
  );

  const ActionButtons = ({ isMobile = false }) => (
    <div className="p-4 space-y-2">
      <button 
          onClick={() => { 
              logout();
              resetStore(); // Clear the store on logout
              if (isMobile) setSidebarOpen(false);
          }} 
          className="w-full flex items-center justify-center gap-2 text-sm text-red-600 font-semibold py-2 px-3 rounded-lg hover:bg-red-50 transition-colors"
      >
          Sign Out
      </button>
    </div>
  );

  return (
    <>
      <style>
        {`
            @media print {
                aside, header, button.print-hidden, .no-print {
                    display: none !important;
                }
                .lg\\:flex {
                    display: none !important;
                }
                main {
                    padding: 0 !important;
                    margin: 0 !important;
                    width: 100% !important;
                    max-width: 100% !important;
                }
                body {
                    background-color: white !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .bg-hp-cream {
                    background-color: white !important;
                }
                /* Ensure specific cards print well */
                .shadow-sm, .shadow-xl {
                    box-shadow: none !important;
                    border: 1px solid #ddd !important;
                }
                /* Hide add/edit buttons in lists */
                button {
                    display: none !important;
                }
                /* Hide sidebar toggle on mobile */
                .sticky.top-0 {
                    position: static !important;
                }
            }
        `}
      </style>
      <div className="flex min-h-screen bg-hp-cream">
        {/* Sidebar for large screens */}
        <aside className="hidden lg:flex flex-col w-64 bg-hp-cream border-r-2 border-hp-brown/10 print:hidden">
          <div className="flex items-center justify-center h-24 border-b-2 border-hp-brown/10 p-4">
            <img src="https://harvestpak.com/wp-content/uploads/2025/10/Full-Logo-Main-Colors-scaled.png" alt="HarvestPak Logo" className="max-h-full" />
          </div>
          <div className="p-4">
              <GardenNameEditor />
          </div>
          <NavLinks />
          <div className="mt-auto">
             <ActionButtons />
          </div>
        </aside>

        {/* Mobile Sidebar */}
        <div
          className={`fixed inset-0 z-30 bg-black/50 transition-opacity lg:hidden no-print ${
            isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setSidebarOpen(false)}
        ></div>
        <aside
          className={`fixed top-0 left-0 z-40 h-full w-64 bg-hp-cream shadow-2xl transform transition-transform lg:hidden flex flex-col no-print ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between h-20 px-4 border-b-2 border-hp-brown/10">
            <img src="https://harvestpak.com/wp-content/uploads/2025/10/Full-Logo-Main-Colors-scaled.png" alt="HarvestPak Logo" className="h-10" />
            <button onClick={() => setSidebarOpen(false)} className="p-2">
              <XIcon className="w-6 h-6 text-hp-brown" />
            </button>
          </div>
          <div className="p-4">
              <GardenNameEditor />
          </div>
          <div className="flex-1 flex flex-col">
            <NavLinks />
            <div className="mt-auto">
              <ActionButtons isMobile={true} />
            </div>
          </div>
        </aside>

        <div className="flex-1 flex flex-col">
          <header className="flex lg:hidden items-center justify-between h-20 px-4 bg-hp-cream/80 backdrop-blur-sm sticky top-0 z-20 border-b border-hp-brown/10 print:hidden">
            <button onClick={() => setSidebarOpen(true)} className="p-2">
              <MenuIcon className="w-6 h-6 text-hp-brown" />
            </button>
            <div className="text-center">
              <h2 className="text-lg font-serif font-semibold text-hp-brown">{garden.name}</h2>
            </div>
            <div className="w-8"></div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </>
  );
};
