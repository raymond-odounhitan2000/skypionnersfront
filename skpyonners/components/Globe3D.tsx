import React, { useRef, useState, useEffect, FC } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { LocationData } from '../types';

// Convertir lat/lon en position 3D sur une sphère
const latLonToVector3 = (lat: number, lon: number, radius: number = 2) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
};

// Composant pour un marqueur 3D
const LocationMarker: FC<{ location: LocationData; onClick: () => void }> = ({ location, onClick }) => {
  const position = latLonToVector3(location.latitude, location.longitude);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  
  // Couleur basée sur l'AQI
  const getColor = (aqi: number) => {
    if (aqi <= 50) return '#10b981'; // green
    if (aqi <= 100) return '#eab308'; // yellow
    if (aqi <= 150) return '#f97316'; // orange
    if (aqi <= 200) return '#ef4444'; // red
    return '#a855f7'; // purple
  };
  
  // Animation de pulsation
  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.1);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime;
      ringRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.2);
    }
  });
  
  return (
    <group position={position}>
      {/* Ligne verticale depuis le globe */}
      <mesh>
        <cylinderGeometry args={[0.002, 0.002, 0.2]} />
        <meshBasicMaterial color={getColor(location.currentAQI)} opacity={0.8} transparent />
      </mesh>
      
      {/* Anneau pulsant */}
      <mesh ref={ringRef} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.05, 0.06, 32]} />
        <meshBasicMaterial 
          color={getColor(location.currentAQI)} 
          opacity={0.3} 
          transparent 
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Marqueur sphérique */}
      <mesh
        ref={meshRef}
        position={[0, 0.1, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[hovered ? 0.04 : 0.03, 16, 16]} />
        <meshStandardMaterial 
          color={getColor(location.currentAQI)} 
          emissive={getColor(location.currentAQI)}
          emissiveIntensity={hovered ? 0.5 : 0.2}
        />
      </mesh>
      
      {/* Popup détaillé au survol */}
      {hovered && (
        <Html position={[0, 0.25, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="bg-slate-900/95 backdrop-blur-lg text-white px-4 py-3 rounded-lg shadow-2xl border border-slate-700 min-w-[280px] animate-fade-in">
            {/* En-tête avec nom, pays et continent */}
            <div className="border-b border-slate-700 pb-2 mb-2">
              <div className="font-bold text-lg">{location.name}</div>
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <span>{location.country || 'Unknown'}</span>
                <span>•</span>
                <span>{location.continent || 'Unknown'}</span>
                <span>•</span>
                <span>{new Date().toLocaleTimeString('fr-FR', { 
                  timeZone: location.timezone || 'UTC', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}</span>
              </div>
            </div>
            
            {/* Grille d'informations */}
            <div className="grid grid-cols-2 gap-3">
              {/* Qualité de l'air */}
              <div className="bg-slate-800/50 rounded p-2">
                <div className="text-xs text-slate-400 mb-1">🌬️ Qualité de l'air</div>
                <div className="text-xl font-bold">{location.currentAQI}</div>
                <div className={`text-xs mt-1 ${
                  location.currentAQI <= 50 ? 'text-green-400' :
                  location.currentAQI <= 100 ? 'text-yellow-400' :
                  location.currentAQI <= 150 ? 'text-orange-400' :
                  'text-red-400'
                }`}>
                  {location.currentAQI <= 50 ? 'Excellente' :
                   location.currentAQI <= 100 ? 'Modérée' :
                   location.currentAQI <= 150 ? 'Sensible' :
                   'Mauvaise'}
                </div>
              </div>
              
              {/* Température */}
              <div className="bg-slate-800/50 rounded p-2">
                <div className="text-xs text-slate-400 mb-1">🌡️ Température</div>
                <div className="text-xl font-bold">{location.weather.temperature}°C</div>
                <div className="text-xs text-slate-500 mt-1">
                  Ressenti {location.weather.feelsLike || Math.round(location.weather.temperature * 0.9)}°C
                </div>
              </div>
              
              {/* Vent */}
              <div className="bg-slate-800/50 rounded p-2">
                <div className="text-xs text-slate-400 mb-1">💨 Vent</div>
                <div className="text-lg font-semibold">{location.weather.windSpeed} km/h</div>
                <div className="text-xs text-slate-500">{location.weather.windDirection}</div>
              </div>
              
              {/* Humidité */}
              <div className="bg-slate-800/50 rounded p-2">
                <div className="text-xs text-slate-400 mb-1">💧 Humidité</div>
                <div className="text-lg font-semibold">{location.weather.humidity}%</div>
                <div className="text-xs text-slate-500">
                  {location.weather.humidity > 70 ? 'Élevée' : 
                   location.weather.humidity > 40 ? 'Normale' : 'Faible'}
                </div>
              </div>
            </div>
            
            {/* Barre de pression atmosphérique */}
            <div className="mt-3 bg-slate-800/50 rounded p-2">
              <div className="text-xs text-slate-400 mb-1">🔵 Pression atmosphérique</div>
              <div className="flex items-center space-x-2">
                <div className="text-sm font-semibold">{location.weather.pressure || 1013} hPa</div>
                <div className="flex-1 bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-full transition-all duration-500" 
                    style={{width: `${Math.min(100, Math.max(0, ((location.weather.pressure || 1013) - 980) / 60 * 100))}%`}}
                  ></div>
                </div>
                <div className="text-xs text-slate-500">
                  {(location.weather.pressure || 1013) > 1020 ? 'Haute' : 
                   (location.weather.pressure || 1013) < 1010 ? 'Basse' : 'Normale'}
                </div>
              </div>
            </div>
            
            {/* Indicateur de climat */}
            <div className="mt-2 flex items-center justify-center space-x-2 text-xs">
              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
                {location.weather.temperature > 25 ? '☀️ Ensoleillé' :
                 location.weather.temperature > 15 ? '⛅ Nuageux' :
                 location.weather.temperature > 5 ? '☁️ Couvert' :
                 '❄️ Froid'}
              </span>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded">
                📍 {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

// Globe terrestre animé avec pays et continents
const AnimatedGlobe: FC<{ locations: LocationData[]; onLocationClick: (location: LocationData) => void }> = ({ locations, onLocationClick }) => {
  const globeRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  
  // Charger les textures haute résolution
  const [earthTexture, cloudsTexture, bumpTexture, specularTexture] = useLoader(THREE.TextureLoader, [
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png',
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_normal_2048.jpg',
    'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg'
  ]);
  
  // Animation de rotation fluide
  useFrame((state, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.05;
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.03;
      cloudsRef.current.rotation.x += delta * 0.01;
    }
  });
  
  return (
    <group>
      {/* Globe principal avec relief et reflets */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[2, 128, 128]} />
        <meshPhongMaterial 
          map={earthTexture}
          bumpMap={bumpTexture}
          bumpScale={0.05}
          specularMap={specularTexture}
          specular={new THREE.Color('grey')}
          shininess={10}
        />
      </mesh>
      
      {/* Couche de nuages */}
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.01, 64, 64]} />
        <meshStandardMaterial 
          map={cloudsTexture}
          transparent
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>
      
      {/* Atmosphère */}
      <mesh>
        <sphereGeometry args={[2.1, 64, 64]} />
        <meshBasicMaterial 
          color="#4a9eff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
      
      {/* Marqueurs des villes */}
      {locations.map(location => (
        <LocationMarker 
          key={location.id} 
          location={location} 
          onClick={() => onLocationClick(location)}
        />
      ))}
    </group>
  );
};

// Composant principal du Globe 3D
export const Globe3D: FC<{ 
  locations: LocationData[]; 
  selectedLocation?: LocationData;
  onLocationSelect?: (location: LocationData) => void;
}> = ({ locations, selectedLocation, onLocationSelect }) => {
  const [selectedCity, setSelectedCity] = useState<LocationData | null>(null);
  
  const handleLocationClick = (location: LocationData) => {
    setSelectedCity(location);
    if (onLocationSelect) {
      onLocationSelect(location);
    }
  };
  
  return (
    <div className="w-full h-full relative bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Canvas Three.js */}
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        {/* Éclairage */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 3, 5]} intensity={1} />
        <pointLight position={[-5, -3, -5]} intensity={0.5} color="#4a9eff" />
        
        {/* Globe animé */}
        <AnimatedGlobe locations={locations} onLocationClick={handleLocationClick} />
        
        {/* Contrôles de la caméra */}
        <OrbitControls 
          enablePan={false}
          minDistance={3}
          maxDistance={10}
          autoRotate
          autoRotateSpeed={0.5}
        />
        
        {/* Étoiles en arrière-plan */}
        <mesh>
          <sphereGeometry args={[50, 32, 32]} />
          <meshBasicMaterial 
            color="#000000"
            side={THREE.BackSide}
          />
        </mesh>
        
        {/* Particules d'étoiles */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={5000}
              array={new Float32Array(5000 * 3).map(() => (Math.random() - 0.5) * 100)}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.1}
            color="#ffffff"
            transparent
            opacity={0.8}
            sizeAttenuation
          />
        </points>
      </Canvas>
      
      {/* Panneau d'information */}
      <div className="absolute top-3 left-3 z-10">
        <div className="bg-slate-900/90 backdrop-blur-sm rounded-lg p-4 text-white">
          <h3 className="text-lg font-bold mb-2">🌍 Globe Terrestre 3D</h3>
          <p className="text-sm text-slate-400 mb-3">
            Rotation automatique • Zoom avec la molette • Glisser pour tourner
          </p>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Bonne qualité (AQI ≤ 50)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Modérée (AQI 51-100)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>Sensible (AQI 101-150)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Mauvaise (AQI 151-200)</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Détails de la ville sélectionnée */}
      {selectedCity && (
        <div className="absolute bottom-3 left-3 right-3 z-10">
          <div className="bg-slate-900/90 backdrop-blur-sm rounded-lg p-4 text-white">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold">{selectedCity.name}</h3>
              <button 
                onClick={() => setSelectedCity(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-400">AQI</p>
                <p className="text-2xl font-bold">{selectedCity.currentAQI}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Température</p>
                <p className="text-lg">{selectedCity.weather.temperature}°C</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Humidité</p>
                <p className="text-lg">{selectedCity.weather.humidity}%</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Vent</p>
                <p className="text-lg">{selectedCity.weather.windSpeed} km/h</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Globe3D;
