
import React, { useState, useEffect, useCallback, FC, SetStateAction, Dispatch } from 'react';
import {
  IconLogo, IconDashboard, IconBook, IconSettings, IconPlus, IconLocation, IconBell, IconChevronDown, IconMap, IconHealth, IconLightbulb, IconFactory, IconHeartbeat, IconShield
} from './constants';
import { MOCK_USER, MOCK_NOTIFICATIONS, AQI_LEVELS } from './constants';
import type { View, LocationData, UserPreferences, AppNotification, PollutantExplanation } from './types';
import { airQualityService } from './services/airQualityService';
import { groqService } from './services/groqService';
import { notificationService } from './services/notificationService';
import Dashboard from './components/Dashboard';
import Globe3D from './components/Globe3D';
import FavoritesManager from './components/FavoritesManager';
import Chatbot from './components/Chatbot';
import SettingsView from './components/SettingsView';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix pour les icônes Leaflet par défaut
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;
import ReactMarkdown from 'react-markdown';
 



interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  user: UserPreferences;
  setUser: (user: UserPreferences) => void;
  locations: LocationData[];
  selectedLocation: string;
  setSelectedLocation: (id: string) => void;
}

const Sidebar: FC<SidebarProps> = ({ currentView, setView, user, setUser, locations, selectedLocation, setSelectedLocation }) => {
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
        <IconLogo />
        <span className="text-xl font-bold text-white">SkyPionners</span>
      </div>
      <nav className="space-y-2">
        <NavItem view="dashboard" label="Dashboard" icon={<IconDashboard />} />
        <NavItem view="map" label="Map" icon={<IconMap />} />
        <NavItem view="learn" label="Learn" icon={<IconBook />} />
        <button
          onClick={() => setView('favorites')}
          className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-colors ${
            currentView === 'favorites' ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white' : 'text-slate-400 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <span className="text-xl">⭐</span>
          <div className="flex items-center justify-between w-full">
            <span className="font-semibold">Favoris</span>
            <span className="bg-white/20 px-2 py-1 rounded-full text-xs">{user.favoriteLocations.length}</span>
          </div>
        </button>
        <NavItem view="health" label="Health" icon={<IconHealth />} />
        <NavItem view="settings" label="Settings" icon={<IconSettings />} />
      </nav>
    </aside>
  );
};


const App: FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [user, setUser] = useState<UserPreferences>(MOCK_USER);
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(user.favoriteLocations[0] || '');
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [realTimeEnabled, setRealTimeEnabled] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    const data = await airQualityService.getAllLocationsData();
    
    // Vérifier les changements et générer des notifications
    if (realTimeEnabled && data.length > 0) {
      notificationService.checkAQIChanges(data);
      notificationService.checkWeatherAlerts(data);
      notificationService.generateHealthRecommendations(data, user.healthConditions);
      notificationService.generateForecastAlerts(data);
    }
    
    setLocations(data);
    setLastUpdate(new Date());
    setIsLoading(false);
  }, [realTimeEnabled, user.healthConditions]);

  useEffect(() => {
    // Initialiser les notifications
    const initNotifications = async () => {
      await notificationService.requestPermission();
      
      // S'abonner aux nouvelles notifications
      notificationService.subscribe((notification) => {
        setNotifications(prev => [notification, ...prev]);
      });
    };
    
    initNotifications();
    refreshData();
    
    // Mise à jour automatique toutes les 10 minutes
    const interval = setInterval(() => {
      if (realTimeEnabled) {
        refreshData();
      }
    }, user.refreshInterval * 60000);
    
    return () => {
      clearInterval(interval);
      notificationService.cleanup();
    };
  }, [refreshData, realTimeEnabled]);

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

  const renderView = () => {
    if (view === 'map') {
      return <MapView locations={locations} selectedLocationId={selectedLocationId} />;
    }

    if (isLoading || !locationData) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-400"></div>
        </div>
      );
    }

    switch (view) {
      case 'dashboard':
        return <Dashboard data={locationData} />;
      case 'learn':
        return <LearnView user={user} setUser={setUser} locations={locations} onLocationSelect={setSelectedLocationId} />;
      case 'favorites':
        return <FavoritesView user={user} setUser={setUser} locations={locations} onLocationSelect={setSelectedLocationId} />;
            case 'health':
        return <HealthView user={user} setUser={setUser} locations={locations} />;
      case 'settings':
        return <SettingsView user={user} setUser={setUser} />;
      default:
        return <Dashboard data={locationData} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-cover bg-fixed" style={{backgroundImage: `url('https://picsum.photos/seed/nasa/1920/1080')`}}>
      <div className="flex min-h-screen">
        <Sidebar 
          currentView={view} 
          setView={setView}
          user={user}
          setUser={setUser}
          locations={locations}
          selectedLocation={selectedLocationId}
          setSelectedLocation={setSelectedLocationId}
        />
        <main className="flex-1 ml-64 bg-black/30 backdrop-blur-sm flex flex-col min-h-screen">
           <header className="p-4 flex justify-between items-center bg-slate-900/50 backdrop-blur-lg border-b border-slate-700">
             <div>
                {view === 'dashboard' && locations.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400 text-sm">Affichage :</span>
                    <select 
                      value={selectedLocationId} 
                      onChange={(e) => setSelectedLocationId(e.target.value)}
                      className="bg-slate-700/50 border border-slate-600 rounded-md px-3 py-1 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {locations.map(loc => (
                        <option key={loc.id} value={loc.id}>{loc.name}</option>
                      ))}
                    </select>
                  </div>
                )}
             </div>
             <div className="flex items-center space-x-6">
                {/* Bouton notifications temps réel */}
                <button 
                  onClick={() => setRealTimeEnabled(!realTimeEnabled)}
                  className={`px-3 py-1 rounded text-xs transition-colors ${
                    realTimeEnabled 
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                      : 'bg-slate-700 text-slate-400 border border-slate-600'
                  }`}
                  title={realTimeEnabled ? 'Désactiver les notifications' : 'Activer les notifications'}
                >
                  <span className="mr-1">{realTimeEnabled ? '🔔' : '🔕'}</span>
                  {realTimeEnabled ? 'Live' : 'Off'}
                </button>
                
                <div className="relative">
                   <button onClick={() => setShowNotifications(!showNotifications)} className="text-slate-400 hover:text-white relative">
                      <IconBell />
                      {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs flex items-center justify-center animate-pulse">{unreadCount}</span>}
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
          <div className="flex-1 min-h-0">
            {renderView()}
          </div>
        </main>
      </div>
      <Chatbot />
    </div>
  );
};


const HealthView: FC<{ user: UserPreferences; setUser: Dispatch<SetStateAction<UserPreferences>>; locations: LocationData[] }> = ({ user, setUser, locations }) => {
    const [newCondition, setNewCondition] = useState('');

    const handleAddCondition = () => {
        if (newCondition && !user.healthConditions.includes(newCondition)) {
            setUser(prevUser => ({
                ...prevUser,
                healthConditions: [...prevUser.healthConditions, newCondition]
            }));
            setNewCondition('');
        }
    };

    const handleRemoveCondition = (conditionToRemove: string) => {
        setUser(prevUser => ({
            ...prevUser,
            healthConditions: prevUser.healthConditions.filter(c => c !== conditionToRemove)
        }));
    };

    return (
        <div className="p-8">
            <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl">
                    <IconHealth />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Health Profile</h1>
                    <p className="text-slate-400">Manage your health conditions for personalized advice.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Colonne de gauche: Ajout et liste des maladies */}
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
                    <h2 className="text-xl font-semibold text-white mb-4">My Conditions</h2>
                    <div className="flex space-x-2 mb-6">
                        <input
                            type="text"
                            value={newCondition}
                            onChange={(e) => setNewCondition(e.target.value)}
                            placeholder="e.g., Asthma, Allergies..."
                            className="flex-grow bg-slate-700 rounded-lg p-3 border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                        <button 
                            onClick={handleAddCondition}
                            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!newCondition.trim()}
                        >
                            Add
                        </button>
                    </div>

                    <div className="space-y-3">
                        {user.healthConditions.length > 0 ? (
                            user.healthConditions.map(condition => (
                                <div key={condition} className="flex items-center justify-between bg-slate-700/50 p-3 rounded-lg animate-fade-in">
                                    <span className="font-medium text-white">{condition}</span>
                                    <button onClick={() => handleRemoveCondition(condition)} className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-full">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-slate-400 border-2 border-dashed border-slate-700 rounded-lg">
                                <p>No health conditions added yet.</p>
                                <p className="text-sm text-slate-500">Use the input above to add one.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Colonne de droite: Recommandations (placeholder) */}
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700">
                    <h2 className="text-xl font-semibold text-white mb-4">Personalized Recommendations</h2>
                    <div className="space-y-4 text-slate-300">
                         <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <p className="font-bold text-green-400">Good Air Quality Today</p>
                            <p className="text-sm">It's a great day for outdoor activities. No specific precautions needed based on your profile.</p>
                        </div>
                        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                            <p className="font-bold text-yellow-400">Upcoming Pollen Increase</p>
                            <p className="text-sm">Forecast shows higher pollen levels tomorrow. If you have allergies, consider taking medication beforehand.</p>
                        </div>
                         <div className="p-4 bg-slate-700/50 rounded-lg">
                            <p className="font-bold">Tip of the day</p>
                            <p className="text-sm">Adding conditions like 'Asthma' or 'COPD' will enable specific alerts when PM2.5 levels are high.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Sub-Views (nested components for simplicity) ---

const FavoritesView: FC<{ user: UserPreferences; setUser: (user: UserPreferences) => void; locations: LocationData[]; onLocationSelect: (locationId: string) => void }> = ({ user, setUser, locations, onLocationSelect }) => {
    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-2xl">
                        <span className="text-2xl">⭐</span>
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Mes Villes Favorites</h1>
                        <p className="text-slate-400">Qualité de l'air en temps réel pour vos villes préférées</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-yellow-400">{user.favoriteLocations.length}/10</div>
                    <div className="text-xs text-slate-400">Villes ajoutées</div>
                </div>
            </div>
            
            {/* Vue détaillée des favoris */}
            {user.favoriteLocations.length > 0 && (
                <div className="space-y-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {user.favoriteLocations.map(locationId => {
                            const location = locations.find(l => l.id === locationId);
                            if (!location) return null;
                            
                            const getAQIColor = (aqi: number) => {
                                if (aqi <= 50) return 'from-green-500 to-emerald-600';
                                if (aqi <= 100) return 'from-yellow-500 to-amber-600';
                                if (aqi <= 150) return 'from-orange-500 to-red-600';
                                return 'from-red-500 to-pink-600';
                            };
                            
                            const getAQILabel = (aqi: number) => {
                                if (aqi <= 50) return 'Excellente';
                                if (aqi <= 100) return 'Modérée';
                                if (aqi <= 150) return 'Sensible';
                                return 'Mauvaise';
                            };
                            
                            return (
                                <div
                                    key={locationId}
                                    className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700 hover:border-slate-600 transition-all duration-300 hover:scale-105 cursor-pointer"
                                    onClick={() => onLocationSelect(locationId)}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-white">{location.name}</h3>
                                            <p className="text-sm text-slate-400">{location.country} • {location.continent}</p>
                                        </div>
                                        <div className={`px-4 py-2 rounded-full bg-gradient-to-r ${getAQIColor(location.currentAQI)} text-white font-bold`}>
                                            {location.currentAQI}
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-slate-400">Qualité de l'air</span>
                                            <span className="text-white font-semibold">{getAQILabel(location.currentAQI)}</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-slate-700/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span>🌡️</span>
                                                    <span className="text-xs text-slate-400">Température</span>
                                                </div>
                                                <div className="text-white font-bold">{location.weather.temperature}°C</div>
                                                {location.weather.feelsLike && (
                                                    <div className="text-xs text-slate-500">Ressenti {location.weather.feelsLike}°C</div>
                                                )}
                                            </div>
                                            
                                            <div className="bg-slate-700/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span>💧</span>
                                                    <span className="text-xs text-slate-400">Humidité</span>
                                                </div>
                                                <div className="text-white font-bold">{location.weather.humidity}%</div>
                                            </div>
                                            
                                            <div className="bg-slate-700/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span>💨</span>
                                                    <span className="text-xs text-slate-400">Vent</span>
                                                </div>
                                                <div className="text-white font-bold">{location.weather.windSpeed} km/h</div>
                                                <div className="text-xs text-slate-500">{location.weather.windDirection}</div>
                                            </div>
                                            
                                            {location.weather.pressure && (
                                                <div className="bg-slate-700/30 rounded-lg p-3">
                                                    <div className="flex items-center space-x-2 mb-1">
                                                        <span>🔵</span>
                                                        <span className="text-xs text-slate-400">Pression</span>
                                                    </div>
                                                    <div className="text-white font-bold">{location.weather.pressure} hPa</div>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="pt-3 border-t border-slate-700">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-slate-400">Polluant dominant</span>
                                                <span className="bg-slate-600 px-2 py-1 rounded text-white text-xs">{location.dominantPollutant}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="text-center pt-2">
                                            <div className="text-xs text-slate-500">Cliquez pour voir le dashboard complet</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Gestionnaire de favoris intégré */}
            <div>
                <FavoritesManager 
                    locations={locations}
                    user={user}
                    setUser={setUser}
                    onLocationSelect={onLocationSelect}
                />
            </div>
        </div>
    );
};

const LearnView: FC<{ user: UserPreferences; setUser: Dispatch<SetStateAction<UserPreferences>>; locations: LocationData[]; onLocationSelect: (locationId: string) => void }> = ({ user, setUser, locations, onLocationSelect }) => {
    const [selectedPollutant, setSelectedPollutant] = useState<string | null>(null);
    const [explanation, setExplanation] = useState<PollutantExplanation | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const pollutants = ['NO₂', 'O₃', 'SO₂', 'PM₂.₅','PM₁₀', 'CO'];

    const fetchExplanation = useCallback(async (pollutant: string) => {
        setIsLoading(true);
        setSelectedPollutant(pollutant);
        setExplanation(null);
        setError(null);
        const result = await groqService.getPollutantExplanation(pollutant);
        if (result) {
            setExplanation(result);
        } else {
            setError('Failed to load explanation. Please try again later.');
        }
        setIsLoading(false);
    }, []);

    const InfoCard: FC<{ icon: React.ReactNode; title: string; color: string; children: React.ReactNode }> = ({ icon, title, color, children }) => (
        <div className={`bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border-t-4 ${color} animate-fade-in`}>
            <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-slate-700/50 rounded-lg">{icon}</div>
                <h3 className="text-xl font-bold text-white">{title}</h3>
            </div>
            <div className="text-slate-300 space-y-2">{children}</div>
        </div>
    );

    return (
        <div className="p-8">
            <div className="flex items-center space-x-3 mb-8">
                 <div className="p-3 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl">
                    <IconBook />
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-white">Learn About Pollutants</h1>
                    <p className="text-slate-400">Select a pollutant to get a detailed explanation.</p>
                </div>
            </div>
            <div className="flex space-x-2 md:space-x-4 mb-8">
                {pollutants.map(p => (
                    <button key={p} onClick={() => fetchExplanation(p)} className={`px-3 py-2 md:px-4 text-sm md:text-base rounded-lg font-semibold transition-all duration-200 ${selectedPollutant === p ? 'bg-indigo-600 text-white shadow-lg scale-105' : 'bg-slate-700 hover:bg-slate-600'}`}>
                        {p}
                    </button>
                ))}
            </div>
            
            {isLoading && (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-400"></div>
                </div>
            )}

            {error && !isLoading && (
                 <div className="text-center py-16 bg-red-500/10 border border-red-500/20 rounded-2xl">
                    <p className="text-red-400 font-semibold">{error}</p>
                </div>
            )}

            {!isLoading && !error && explanation && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InfoCard icon={<IconLightbulb />} title={explanation.definition.title} color="border-cyan-400">
                        <p>{explanation.definition.text}</p>
                        <p className="mt-4 italic text-cyan-400/80"><strong>Analogie :</strong> {explanation.definition.analogy}</p>
                    </InfoCard>

                    <InfoCard icon={<IconFactory />} title={explanation.sources.title} color="border-orange-400">
                        <p><strong>Sources humaines :</strong></p>
                        <ul className="list-disc list-inside pl-2">
                            {explanation.sources.human.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                        <p className="mt-3"><strong>Sources naturelles :</strong></p>
                        <ul className="list-disc list-inside pl-2">
                            {explanation.sources.natural.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </InfoCard>

                    <InfoCard icon={<IconHeartbeat />} title={explanation.healthEffects.title} color="border-red-400">
                         <p><strong>Impacts généraux :</strong> {explanation.healthEffects.general}</p>
                        <p className="mt-3"><strong>Groupes sensibles :</strong> {explanation.healthEffects.sensitiveGroups}</p>
                    </InfoCard>

                    <InfoCard icon={<IconShield />} title={explanation.advice.title} color="border-green-400">
                        <p>{explanation.advice.text}</p>
                    </InfoCard>
                </div>
            )}

            {!isLoading && !explanation && !error && (
                 <div className="text-center py-16 bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl">
                    <p className="text-slate-400">Select a pollutant above to begin.</p>
                </div>
            )}
        </div>
    );
};

const NotificationPanel: FC<{notifications: AppNotification[], setNotifications: Dispatch<SetStateAction<AppNotification[]>>}> = ({ notifications, setNotifications }) => {
    const markAsRead = (id: number) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const getNotificationStyle = (type?: string) => {
        switch (type) {
            case 'critical': return 'border-l-4 border-red-500 bg-red-500/10';
            case 'warning': return 'border-l-4 border-orange-500 bg-orange-500/10';
            case 'improvement': case 'good_news': return 'border-l-4 border-green-500 bg-green-500/10';
            case 'weather_alert': return 'border-l-4 border-blue-500 bg-blue-500/10';
            case 'health_recommendation': return 'border-l-4 border-purple-500 bg-purple-500/10';
            case 'forecast': return 'border-l-4 border-yellow-500 bg-yellow-500/10';
            default: return 'border-l-4 border-slate-500 bg-slate-500/10';
        }
    };

    const getNotificationIcon = (type?: string) => {
        switch (type) {
            case 'critical': return '🚨';
            case 'warning': return '⚠️';
            case 'improvement': return '📈';
            case 'good_news': return '✅';
            case 'weather_alert': return '🌡️';
            case 'health_recommendation': return '🫁';
            case 'forecast': return '📊';
            default: return '📢';
        }
    };

    return (
        <div className="absolute right-0 mt-2 w-80 bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden z-30">
            <div className="p-3 border-b border-slate-700 flex items-center justify-between">
                <h3 className="font-semibold">Notifications Temps Réel</h3>
                <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-slate-400">Live</span>
                </div>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.map(n => (
                    <div 
                        key={n.id} 
                        onClick={() => markAsRead(n.id)} 
                        className={`p-3 border-b border-slate-700 cursor-pointer transition-all ${
                            n.read ? 'opacity-60' : 'hover:bg-slate-700'
                        } ${getNotificationStyle(n.type)}`}
                    >
                        <p className="font-semibold text-sm flex items-center">
                            <span className="mr-2">{getNotificationIcon(n.type)}</span>
                            {!n.read && <span className="w-2 h-2 bg-indigo-400 rounded-full mr-2 animate-pulse"></span>}
                            {n.title}
                        </p>
                        <p className="text-xs text-slate-300 mt-1 ml-6">{n.message}</p>
                        <p className="text-xs text-slate-500 mt-2 text-right">{n.timestamp}</p>
                    </div>
                ))}
                {notifications.length === 0 && (
                    <div className="p-6 text-center">
                        <div className="text-4xl mb-2">🔔</div>
                        <p className="text-sm text-slate-400">Aucune notification</p>
                        <p className="text-xs text-slate-500 mt-1">Les alertes apparaîtront ici</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// Helpers for AQI styling
const getAqiInfo = (aqi: number) => {
  if (aqi <= 50) return AQI_LEVELS.GOOD;
  if (aqi <= 100) return AQI_LEVELS.MODERATE;
  if (aqi <= 150) return AQI_LEVELS.UNHEALTHY_SENSITIVE;
  if (aqi <= 200) return AQI_LEVELS.UNHEALTHY;
  if (aqi <= 300) return AQI_LEVELS.VERY_UNHEALTHY;
  return AQI_LEVELS.HAZARDOUS;
};

// Créer une icône personnalisée pour Leaflet
const createAqiIcon = (aqi: number) => {
  const aqiInfo = getAqiInfo(aqi);
  const colorClass = aqiInfo.color.replace('bg-', '');
  
  return L.divIcon({
    className: 'custom-aqi-marker',
    html: `<div class="${aqiInfo.color} text-white font-bold text-sm w-10 h-10 rounded-full flex items-center justify-center border-2 border-white shadow-lg">${aqi}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
};

// Helper pour animer la carte vers une location
const MapFlyTo: FC<{ location: LocationData | undefined }> = ({ location }) => {
  const map = useMap();
  
  useEffect(() => {
    if (location) {
      map.flyTo([location.latitude, location.longitude], 10, {
        duration: 1.5
      });
    }
  }, [location, map]);
  
  return null;
};

const MapView: FC<{ locations: LocationData[], selectedLocationId: string }> = ({ locations, selectedLocationId }) => {
  const [is3D, setIs3D] = useState(false);
  const selectedLocation = locations.find(l => l.id === selectedLocationId);
  const center: [number, number] = selectedLocation 
    ? [selectedLocation.latitude, selectedLocation.longitude]
    : locations.length > 0 
      ? [locations[0].latitude, locations[0].longitude]
      : [48.8566, 2.3522]; // Paris par défaut

  // Si mode 3D, afficher le globe
  if (is3D) {
    return (
      <div className="w-full h-full relative">
        {/* Bouton de bascule */}
        <div className="absolute top-3 right-3 z-[1000]">
          <button
            onClick={() => setIs3D(false)}
            className="bg-slate-900/90 backdrop-blur-sm rounded-lg px-4 py-2 text-white hover:bg-slate-800 transition-colors flex items-center space-x-2"
          >
            <span>🗺️</span>
            <span>Vue Carte 2D</span>
          </button>
        </div>
        
        {/* Globe 3D */}
        <Globe3D 
          locations={locations} 
          selectedLocation={selectedLocation}
        />
      </div>
    );
  }

  // Vue carte 2D classique
  return (
    <div className="w-full h-full relative">
      {/* Bouton de bascule */}
      <div className="absolute top-3 left-3 z-[1000]">
        <button
          onClick={() => setIs3D(true)}
          className="bg-indigo-600 hover:bg-indigo-700 backdrop-blur-sm rounded-lg px-4 py-2 text-white transition-colors flex items-center space-x-2 shadow-lg"
        >
          <span>🌐</span>
          <span>Globe 3D</span>
        </button>
      </div>

      {/* Data Source Indicator */}
      <div className="absolute top-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-sm rounded-lg p-3 text-white">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${locations.length > 0 ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`}></div>
            <span className="text-sm font-medium">
              {locations.length > 0 ? `${locations.length} villes` : 'Chargement...'}
            </span>
          </div>
        </div>
        <div className="text-xs text-slate-400">
          <div>🌍 Données temps réel</div>
          <div>📡 Open-Meteo API</div>
          <div>🗺️ OpenStreetMap (Gratuit)</div>
          <div>🕐 Mise à jour: {locations.length > 0 ? 'Live' : '...'}</div>
        </div>
      </div>

      <MapContainer 
        center={center} 
        zoom={5} 
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Markers avec popups */}
        {locations.map(location => (
          <Marker 
            key={location.id} 
            position={[location.latitude, location.longitude]}
            icon={createAqiIcon(location.currentAQI)}
          >
            <Popup>
              <div className="min-w-[180px]">
                <h3 className="font-bold mb-1">{location.name}</h3>
                <p className="text-sm">AQI: <span className="font-semibold">{location.currentAQI}</span></p>
                <p className="text-sm">Temp: <span className="font-semibold">{location.weather.temperature}°C</span></p>
                <p className="text-sm">Humidité: <span className="font-semibold">{location.weather.humidity}%</span></p>
                <p className="text-sm">Vent: <span className="font-semibold">{location.weather.windSpeed} km/h {location.weather.windDirection}</span></p>
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Animation vers la location sélectionnée */}
        <MapFlyTo location={selectedLocation} />
      </MapContainer>
    </div>
  );
};

export default App;
