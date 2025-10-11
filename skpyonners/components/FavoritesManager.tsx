import React, { useState, FC } from 'react';
import type { LocationData, UserPreferences } from '../types';

interface FavoritesManagerProps {
  locations: LocationData[];
  user: UserPreferences;
  setUser: (user: UserPreferences) => void;
  onLocationSelect: (locationId: string) => void;
}

export const FavoritesManager: FC<FavoritesManagerProps> = ({ 
  locations, 
  user, 
  setUser, 
  onLocationSelect 
}) => {
  const [showAllFavorites, setShowAllFavorites] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrer les villes favorites
  const favoriteLocations = locations.filter(loc => user.favoriteLocations.includes(loc.id));
  const nonFavoriteLocations = locations.filter(loc => !user.favoriteLocations.includes(loc.id));

  // Filtrer par recherche
  const filteredNonFavorites = nonFavoriteLocations.filter(loc => 
    loc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (loc.country && loc.country.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (loc.continent && loc.continent.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Ajouter aux favoris
  const addToFavorites = (locationId: string) => {
    if (user.favoriteLocations.length >= 10) {
      alert('⚠️ Maximum 10 villes favorites autorisées pour une meilleure performance !');
      return;
    }
    
    setUser({
      ...user,
      favoriteLocations: [...user.favoriteLocations, locationId]
    });
  };

  // Retirer des favoris
  const removeFromFavorites = (locationId: string) => {
    setUser({
      ...user,
      favoriteLocations: user.favoriteLocations.filter(id => id !== locationId)
    });
  };

  // Obtenir l'icône AQI
  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-green-500';
    if (aqi <= 100) return 'text-yellow-500';
    if (aqi <= 150) return 'text-orange-500';
    return 'text-red-500';
  };

  // Affichage compact (max 5 favoris visibles)
  const displayedFavorites = showAllFavorites ? favoriteLocations : favoriteLocations.slice(0, 5);
  const hiddenCount = favoriteLocations.length - 5;

  return (
    <div className="space-y-8">
      {/* Statistiques rapides */}
      {favoriteLocations.length > 0 && (
        <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">📊 Résumé des favoris</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-green-400">
                {favoriteLocations.filter(l => l.currentAQI <= 50).length}
              </div>
              <div className="text-xs text-slate-400">Excellente</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-yellow-400">
                {favoriteLocations.filter(l => l.currentAQI > 50 && l.currentAQI <= 100).length}
              </div>
              <div className="text-xs text-slate-400">Modérée</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-orange-400">
                {favoriteLocations.filter(l => l.currentAQI > 100 && l.currentAQI <= 150).length}
              </div>
              <div className="text-xs text-slate-400">Sensible</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-2xl font-bold text-red-400">
                {favoriteLocations.filter(l => l.currentAQI > 150).length}
              </div>
              <div className="text-xs text-slate-400">Mauvaise</div>
            </div>
          </div>
        </div>
      )}

      {/* Grid layout for larger screens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-8 space-y-8 lg:space-y-0">
        {/* Section Favoris */}
        <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center">
              <span className="text-xl mr-3">⭐</span>
              Villes Favorites
            </h3>
            <div className="text-right">
              <span className="font-bold text-yellow-400">{favoriteLocations.length}</span>
              <span className="text-slate-400">/10</span>
            </div>
          </div>

          {/* Liste des favoris */}
          <div className="space-y-2">
            {displayedFavorites.map(location => (
              <div
                key={location.id}
                className="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors"
              >
                <button
                  onClick={() => onLocationSelect(location.id)}
                  className="flex-1 flex items-center space-x-3 text-left"
                >
                  <div className={`text-lg font-bold ${getAQIColor(location.currentAQI)}`}>
                    {location.currentAQI}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white">{location.name}</div>
                    <div className="text-xs text-slate-400">{location.country}</div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {location.weather.temperature}°C
                  </div>
                </button>
                
                <button
                  onClick={() => removeFromFavorites(location.id)}
                  className="ml-2 p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                  title="Retirer des favoris"
                >
                  ❌
                </button>
              </div>
            ))}

            {favoriteLocations.length === 0 && (
              <div className="text-center py-4 text-slate-400">
                <div className="text-2xl mb-2">⭐</div>
                <p className="text-sm">Aucune ville favorite</p>
                <p className="text-xs">Ajoutez vos villes préférées ci-dessous</p>
              </div>
            )}
          </div>
        </div>

        {/* Section Ajouter des favoris */}
        <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center">
              <span className="text-xl mr-3">🌍</span>
              Ajouter aux Favoris
            </h3>
            <span className="text-sm text-slate-400">
              {locations.length - favoriteLocations.length} disponibles
            </span>
          </div>

          {/* Barre de recherche */}
          <div className="mb-3">
            <input
              type="text"
              placeholder="Rechercher une ville, pays ou continent..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:border-indigo-500 focus:outline-none text-sm"
            />
          </div>

          {/* Liste des villes disponibles */}
          <div className="space-y-2">
            {filteredNonFavorites.slice(0, 10).map(location => (
              <div
                key={location.id}
                className="flex items-center justify-between p-2 bg-slate-800/30 rounded hover:bg-slate-700/30 transition-colors"
              >
                <div className="flex items-center space-x-3 flex-1">
                  <div className={`text-sm font-bold ${getAQIColor(location.currentAQI)}`}>
                    {location.currentAQI}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-white">{location.name}</div>
                    <div className="text-xs text-slate-400">
                      {location.country} • {location.continent}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {location.weather.temperature}°C
                  </div>
                </div>
                
                <button
                  onClick={() => addToFavorites(location.id)}
                  className="ml-2 p-1 text-green-400 hover:text-green-300 hover:bg-green-500/10 rounded transition-colors"
                  title="Ajouter aux favoris"
                  disabled={user.favoriteLocations.length >= 10}
                >
                  ⭐
                </button>
              </div>
            ))}

            {filteredNonFavorites.length === 0 && searchTerm && (
              <div className="text-center py-4 text-slate-400">
                <div className="text-xl mb-2">🔍</div>
                <p className="text-sm">Aucune ville trouvée</p>
                <p className="text-xs">Essayez un autre terme de recherche</p>
              </div>
            )}

            {filteredNonFavorites.length > 10 && (
              <div className="text-center py-2 text-xs text-slate-500">
                +{filteredNonFavorites.length - 10} autres villes...
                <br />
                Affinez votre recherche
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FavoritesManager;
