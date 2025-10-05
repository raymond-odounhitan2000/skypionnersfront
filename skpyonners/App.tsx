
import React, { useState, useEffect, useCallback, FC, SetStateAction, Dispatch } from 'react';
import {
  IconLogo, IconDashboard, IconBook, IconSettings, IconPlus, IconLocation, IconBell, IconChevronDown, IconHeart, IconMap
} from './constants';
import { MOCK_USER, MOCK_NOTIFICATIONS, POLLUTANT_EXPLANATIONS, MOCK_LOCATIONS } from './constants';
import type { View, LocationData, UserPreferences, AppNotification } from './types';
import { airQualityService } from './services/airQualityService';
import Dashboard from './components/Dashboard';
import ReactMarkdown from 'react-markdown';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';


// --- Reusable Components (defined outside main App component) ---

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  user: UserPreferences;
  locations: Pick<LocationData, 'id' | 'name'>[];
  selectedLocation: string;
  setSelectedLocation: (id: string) => void;
  onAddLocationClick: () => void;
}

const Sidebar: FC<SidebarProps> = ({ currentView, setView, user, locations, selectedLocation, setSelectedLocation, onAddLocationClick }) => {
  const NavItem: FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
    <button
      onClick={() => setView(view)}
      className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-colors ${
        currentView === view ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-700 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-semibold">{label}</span>
    </button>
  );

  return (
    <aside className="w-64 bg-slate-800/80 backdrop-blur-xl p-4 flex-shrink-0 flex flex-col fixed h-full z-20">
      <div className="flex items-center space-x-2 text-indigo-400 p-2 mb-6">
        <img src="/skypionners.png" alt="SkyPioneers Logo" className="w-10 h-10" />
        <span className="text-xl font-bold"><span className="text-green-400">Sky</span><span className="text-blue-400">Pioneers</span></span>
      </div>
      <nav className="space-y-2">
        <NavItem view="dashboard" label="Dashboard" icon={<IconDashboard />} />
        <NavItem view="learn" label="Learn" icon={<IconBook />} />
        <NavItem view="settings" label="Settings" icon={<IconSettings />} />
        <NavItem view="my-health" label="My Health" icon={<IconHeart />} />
        <NavItem view="map" label="Map" icon={<IconMap />} />
      </nav>
      <div className="mt-8 pt-6 border-t border-slate-700">
        <h3 className="px-4 text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Favorites</h3>
        <div className="space-y-2">
          {user.favoriteLocations.map(locId => {
            const location = locations.find(l => l.id === locId);
            return (
              <button key={locId} onClick={() => setSelectedLocation(locId)} className={`w-full text-left flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${selectedLocation === locId ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-slate-600'}`}>
                <IconLocation />
                <span>{location?.name || locId}</span>
              </button>
            )
          })}
          <button onClick={onAddLocationClick} className="w-full flex items-center space-x-3 px-4 py-2 text-slate-400 hover:text-white transition-colors">
            <IconPlus />
            <span>Add Location</span>
          </button>
        </div>
      </div>
    </aside>
  );
};


// --- Main App Component ---

const App: FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [user, setUser] = useState<UserPreferences>(MOCK_USER);
  const [locations, setLocations] = useState<Pick<LocationData, 'id' | 'name'>[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(user.favoriteLocations[0] || '');
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [isAddLocationModalOpen, setAddLocationModalOpen] = useState<boolean>(false);

  useEffect(() => {
    airQualityService.getLocations().then(setLocations);
  }, []);

  useEffect(() => {
    if (selectedLocationId) {
      setIsLoading(true);
      airQualityService.getLocationData(selectedLocationId).then(data => {
        if (data) {
          setLocationData(data);
        }
        setIsLoading(false);
      });
    }
  }, [selectedLocationId]);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const getBackgroundImage = () => {
    if (!locationData) {
      return 'https://source.unsplash.com/1920x1080/?nature,sky';
    }
    const aqi = locationData.currentAQI;
    if (aqi <= 50) {
      return 'https://source.unsplash.com/1920x1080/?clear-sky,sunny';
    } else if (aqi <= 100) {
      return 'https://source.unsplash.com/1920x1080/?hazy,cityscape';
    } else if (aqi <= 150) {
      return 'https://source.unsplash.com/1920x1080/?overcast,urban';
    } else {
      return 'https://source.unsplash.com/1920x1080/?smog,pollution';
    }
  };

  const handleAddLocation = (locationId: string) => {
    setUser(currentUser => ({
      ...currentUser,
      favoriteLocations: [...currentUser.favoriteLocations, locationId]
    }));
    setSelectedLocationId(locationId);
    setAddLocationModalOpen(false);
  };

  const renderView = () => {
    if (isLoading || !locationData) {
        return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-400"></div></div>;
    }

    switch (view) {
      case 'dashboard':
        return <Dashboard data={locationData} />;
      case 'learn':
        return <LearnView />;
      case 'settings':
        return <SettingsView user={user} setUser={setUser} />;
      case 'my-health':
        return <MyHealthView user={user} setUser={setUser} locationData={locationData} />;
      case 'map':
        return <MapView locations={locations.map(l => MOCK_LOCATIONS.find(ml => ml.id === l.id)).filter(Boolean) as LocationData[]} onMarkerClick={(locationId) => { setSelectedLocationId(locationId); setView('dashboard'); }} />;
      default:
        return <Dashboard data={locationData} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-cover bg-fixed transition-all duration-1000" style={{backgroundImage: `url(${getBackgroundImage()})`}}>
      <AddLocationModal 
        isOpen={isAddLocationModalOpen}
        onClose={() => setAddLocationModalOpen(false)}
        allLocations={locations}
        user={user}
        onAddLocation={handleAddLocation}
      />
      <div className="flex min-h-screen">
        <Sidebar 
          currentView={view} 
          setView={setView}
          user={user}
          locations={locations}
          selectedLocation={selectedLocationId}
          setSelectedLocation={setSelectedLocationId}
          onAddLocationClick={() => setAddLocationModalOpen(true)}
        />
        <main className="flex-1 ml-64 bg-black/30 backdrop-blur-sm">
           <header className="p-4 flex justify-between items-center bg-slate-900/50 backdrop-blur-lg border-b border-slate-700">
             {/* Can be a search bar */}
             <div></div>
             <div className="flex items-center space-x-6">
                <div className="relative">
                   <button onClick={() => setShowNotifications(!showNotifications)} className="text-slate-400 hover:text-white relative">
                      <IconBell />
                      {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center">{unreadCount}</span>}
                   </button>
                   {showNotifications && <NotificationPanel notifications={notifications} setNotifications={setNotifications} />}
                </div>
                <div className="flex items-center space-x-2">
                    <img src={`https://i.pravatar.cc/150?u=${user.email}`} alt="User Avatar" className="w-8 h-8 rounded-full" />
                    <span className="text-sm font-medium">{user.name}</span>
                    <IconChevronDown />
                </div>
             </div>
           </header>
          {renderView()}
        </main>
      </div>
    </div>
  );
};


// --- Sub-Views (nested components for simplicity) ---

const LearnView: FC = () => {
    const [selectedPollutant, setSelectedPollutant] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const pollutants: (keyof typeof POLLUTANT_EXPLANATIONS)[] = ['NO₂', 'O₃', 'SO₂', 'PM₂.₅', 'CO'];

        const fetchExplanation = useCallback((pollutant: keyof typeof POLLUTANT_EXPLANATIONS) => {
        setIsLoading(true);
        setSelectedPollutant(pollutant);
        // Simulate a small delay for a better user experience
        setTimeout(() => {
            setExplanation(POLLUTANT_EXPLANATIONS[pollutant]);
            setIsLoading(false);
        }, 300);
    }, []);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-2">Learn About Pollutants</h1>
            <p className="text-slate-400 mb-8">Select a pollutant to learn about its sources, health effects, and mitigation tips.</p>
            <div className="flex space-x-4 mb-8">
                {pollutants.map(p => (
                    <button key={p} onClick={() => fetchExplanation(p)} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${selectedPollutant === p ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>
                        {p}
                    </button>
                ))}
            </div>
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 min-h-[400px]">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-400"></div>
                    </div>
                ) : explanation ? (
                    <article className="prose prose-invert max-w-none prose-headings:text-indigo-300 prose-strong:text-white">
                       <ReactMarkdown>{explanation}</ReactMarkdown>
                    </article>
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-400">
                        <p>Select a pollutant above to begin.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const AddLocationModal: FC<{ 
  isOpen: boolean;
  onClose: () => void;
  allLocations: Pick<LocationData, 'id' | 'name'>[];
  user: UserPreferences;
  onAddLocation: (locationId: string) => void;
}> = ({ isOpen, onClose, allLocations, user, onAddLocation }) => {
  if (!isOpen) return null;

  const availableLocations = allLocations.filter(loc => !user.favoriteLocations.includes(loc.id));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Add a New Location</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">&times;</button>
        </div>
        <div className="space-y-2">
          {availableLocations.length > 0 ? (
            availableLocations.map(loc => (
              <button 
                key={loc.id} 
                onClick={() => onAddLocation(loc.id)}
                className="w-full text-left p-3 bg-slate-700 hover:bg-indigo-600 rounded-lg transition-colors flex items-center space-x-3"
              >
                <IconLocation />
                <span>{loc.name}</span>
              </button>
            ))
          ) : (
            <p className="text-slate-400 text-center">All available locations are already in your favorites.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const MapView: FC<{ locations: LocationData[]; onMarkerClick: (locationId: string) => void; }> = ({ locations, onMarkerClick }) => {
  const center: [number, number] = [20, 0]; // A central point to show the whole world

  return (
    <div className="h-full w-full">
      <MapContainer center={center} zoom={2} scrollWheelZoom={true} style={{ height: '100%', width: '100%', backgroundColor: '#1e293b' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {locations.map(location => (
          <Marker key={location.id} position={[location.coordinates.lat, location.coordinates.lon]}>
            <Popup>
              <div className="text-center">
                <h3 className="font-bold">{location.name}</h3>
                <p>AQI: {location.currentAQI}</p>
                <button onClick={() => onMarkerClick(location.id)} className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm">View Dashboard</button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

const MyHealthView: FC<{ user: UserPreferences; setUser: Dispatch<SetStateAction<UserPreferences>>; locationData: LocationData | null }> = ({ user, setUser, locationData }) => {
  const allConditions = ['Asthma', 'Allergies', 'COPD', 'Heart Disease', 'Pregnancy'];

  const toggleCondition = (condition: string) => {
    const newConditions = user.healthConditions.includes(condition)
      ? user.healthConditions.filter(c => c !== condition)
      : [...user.healthConditions, condition];
    setUser({ ...user, healthConditions: newConditions });
  };

  const getRecommendations = () => {
    if (!locationData) return [];

    const recommendations = [];
    const aqi = locationData.currentAQI;

    if (aqi > 100) {
      recommendations.push('Air quality is poor. It is recommended to stay indoors as much as possible.');
      if (user.healthConditions.length > 0) {
        recommendations.push(`With your health conditions, consider using an air purifier and wearing a mask if you must go outside.`);
      }
    } else if (aqi > 50) {
      recommendations.push('Air quality is moderate. Sensitive individuals should consider limiting prolonged outdoor exertion.');
    } else {
      recommendations.push('Air quality is good. It\'s a great day to be active outside!');
    }

    if (user.healthConditions.includes('Asthma') && (locationData.dominantPollutant === 'O₃' || locationData.dominantPollutant === 'SO₂')) {
        recommendations.push('Ozone/SO₂ levels are elevated. Be sure to have your inhaler with you if you go outside.');
    }

    return recommendations;
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">My Health</h1>
      <p className="text-slate-400 mb-8">Select your health conditions to receive personalized recommendations.</p>
      
      <div className="bg-slate-800/50 rounded-2xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Your Health Conditions</h2>
        <div className="flex flex-wrap gap-4">
          {allConditions.map(condition => (
            <button 
              key={condition} 
              onClick={() => toggleCondition(condition)}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                user.healthConditions.includes(condition) 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}>
              {condition}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-4">Today's Recommendations</h2>
        <ul className="space-y-3 list-disc list-inside text-slate-300">
          {getRecommendations().map((rec, index) => (
            <li key={index}>{rec}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const SettingsView: FC<{ user: UserPreferences; setUser: Dispatch<SetStateAction<UserPreferences>> }> = ({ user, setUser }) => {
    // In a real app, form state would be handled more robustly
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-8">Settings</h1>
            <div className="max-w-2xl space-y-8">
                <div className="bg-slate-800/50 rounded-2xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Profile</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Name</label>
                            <input type="text" value={user.name} className="w-full bg-slate-700 rounded-lg p-2 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                            <input type="email" value={user.email} className="w-full bg-slate-700 rounded-lg p-2 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                        </div>
                    </div>
                </div>
                <div className="bg-slate-800/50 rounded-2xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Health Conditions</h2>
                     <div className="flex items-center space-x-4">
                        <label className="flex items-center"><input type="checkbox" checked={user.healthConditions.includes('Asthma')} className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-indigo-600 focus:ring-indigo-500" /> <span className="ml-2">Asthma</span></label>
                        <label className="flex items-center"><input type="checkbox" className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-indigo-600 focus:ring-indigo-500" /> <span className="ml-2">Allergies</span></label>
                        <label className="flex items-center"><input type="checkbox" className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-indigo-600 focus:ring-indigo-500" /> <span className="ml-2">COPD</span></label>
                    </div>
                </div>
                 <div className="bg-slate-800/50 rounded-2xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
                     <div className="flex items-center space-x-4">
                        <label className="flex items-center"><input type="checkbox" checked={user.notifications.push} className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-indigo-600 focus:ring-indigo-500" /> <span className="ml-2">Push Notifications</span></label>
                        <label className="flex items-center"><input type="checkbox" checked={user.notifications.email} className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-indigo-600 focus:ring-indigo-500" /> <span className="ml-2">Email Alerts</span></label>
                    </div>
                </div>
                <div className="flex justify-end">
                    <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

const NotificationPanel: FC<{notifications: AppNotification[], setNotifications: Dispatch<SetStateAction<AppNotification[]>>}> = ({ notifications, setNotifications }) => {
    const markAsRead = (id: number) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    return (
        <div className="absolute right-0 mt-2 w-80 bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden z-30">
            <div className="p-3 border-b border-slate-700">
                <h3 className="font-semibold">Notifications</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.map(n => (
                    <div key={n.id} onClick={() => markAsRead(n.id)} className={`p-3 border-b border-slate-700 cursor-pointer ${n.read ? 'opacity-60' : 'hover:bg-slate-700'}`}>
                        <p className="font-semibold text-sm flex items-center">
                            {!n.read && <span className="w-2 h-2 bg-indigo-400 rounded-full mr-2"></span>}
                            {n.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">{n.message}</p>
                        <p className="text-xs text-slate-500 mt-2 text-right">{n.timestamp}</p>
                    </div>
                ))}
                 {notifications.length === 0 && <p className="p-4 text-sm text-slate-400 text-center">No new notifications.</p>}
            </div>
        </div>
    );
};

export default App;
