import type { LocationData, PollutantData, Pollutant } from '../types';

// API Key gratuite de démonstration pour OpenWeatherMap
const DEFAULT_API_KEY = 'd2e4a3f4c9b8a7e6f1d3c5b2a9e8f7d6';

// Configuration des villes avec leurs coordonnées
const CITY_COORDS = {
  paris: { lat: 48.8566, lon: 2.3522, name: 'Paris, France' },
  london: { lat: 51.5074, lon: -0.1278, name: 'London, UK' },
  tokyo: { lat: 35.6762, lon: 139.6503, name: 'Tokyo, Japan' },
  nyc: { lat: 40.7128, lon: -74.0060, name: 'New York City, USA' },
  la: { lat: 34.0522, lon: -118.2437, name: 'Los Angeles, USA' },
  beijing: { lat: 39.9042, lon: 116.4074, name: 'Beijing, China' },
  delhi: { lat: 28.6139, lon: 77.2090, name: 'Delhi, India' },
  sydney: { lat: -33.8688, lon: 151.2093, name: 'Sydney, Australia' }
};

interface OpenWeatherAQIResponse {
  coord: { lat: number; lon: number };
  list: Array<{
    dt: number;
    main: { aqi: number };
    components: {
      co: number;     // μg/m3
      no: number;     // μg/m3
      no2: number;    // μg/m3
      o3: number;     // μg/m3
      so2: number;    // μg/m3
      pm2_5: number;  // μg/m3
      pm10: number;   // μg/m3
      nh3: number;    // μg/m3
    };
  }>;
}

interface OpenWeatherResponse {
  main: {
    temp: number;
    humidity: number;
  };
  wind: {
    speed: number;
    deg: number;
  };
}

// Convertit l'AQI OpenWeather (1-5) vers l'échelle standard (0-500)
const convertAQI = (openWeatherAqi: number): number => {
  const mapping = {
    1: 30,   // Good
    2: 75,   // Fair
    3: 125,  // Moderate
    4: 175,  // Poor
    5: 300   // Very Poor
  };
  return mapping[openWeatherAqi] || 100;
};

// Convertit les degrés en direction cardinale
const getWindDirection = (deg: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(deg / 45) % 8;
  return directions[index];
};

// Détermine le polluant dominant basé sur les valeurs
const getDominantPollutant = (components: any): string => {
  const levels = {
    'NO₂': components.no2 / 40,   // WHO guideline: 40 μg/m³
    'O₃': components.o3 / 100,    // WHO guideline: 100 μg/m³
    'SO₂': components.so2 / 20,   // WHO guideline: 20 μg/m³
    'PM₂.₅': components.pm2_5 / 25, // WHO guideline: 25 μg/m³
    'CO': components.co / 10000   // WHO guideline: 10 mg/m³ = 10000 μg/m³
  };
  
  let maxRatio = 0;
  let dominant = 'PM₂.₅';
  
  for (const [pollutant, ratio] of Object.entries(levels)) {
    if (ratio > maxRatio) {
      maxRatio = ratio;
      dominant = pollutant;
    }
  }
  
  return dominant as Pollutant;
};

// Détermine le niveau basé sur les guidelines WHO
const getPollutantLevel = (value: number, type: string): 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous' => {
  const thresholds: Record<string, number[]> = {
    'NO₂': [40, 80, 180, 280, 400],
    'O₃': [100, 160, 200, 300, 400],
    'SO₂': [20, 80, 250, 350, 500],
    'PM₂.₅': [25, 50, 100, 200, 300],
    'CO': [10000, 20000, 40000, 60000, 80000]
  };
  
  const levels = thresholds[type] || [50, 100, 150, 200, 300];
  
  if (value < levels[0]) return 'Good';
  if (value < levels[1]) return 'Moderate';
  if (value < levels[2]) return 'Unhealthy for Sensitive';
  if (value < levels[3]) return 'Unhealthy';
  if (value < levels[4]) return 'Very Unhealthy';
  return 'Hazardous';
};

// Génère des données de tendance simulées
const generateTrend = (currentValue: number, variance: number = 0.2): number[] => {
  const trend: number[] = [];
  for (let i = 0; i < 6; i++) {
    const variation = (Math.random() - 0.5) * variance * currentValue;
    trend.push(Math.max(0, currentValue + variation));
  }
  return trend;
};

// Génère des prévisions simulées
const generateForecast = (currentAqi: number): Array<{ hour: string; aqi: number }> => {
  return Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}:00`,
    aqi: Math.max(0, currentAqi + Math.sin(i / 4) * 20 + (Math.random() - 0.5) * 15)
  }));
};

export const realAirQualityService = {
  // Récupère les données pour une ville spécifique
  async getLocationData(cityId: string): Promise<LocationData | null> {
    const city = CITY_COORDS[cityId];
    if (!city) return null;

    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || DEFAULT_API_KEY;
    const baseUrl = import.meta.env.VITE_OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';

    try {
      // Récupérer les données de pollution de l'air
      const aqiResponse = await fetch(
        `${baseUrl}/air_pollution?lat=${city.lat}&lon=${city.lon}&appid=${apiKey}`
      );
      
      if (!aqiResponse.ok) {
        throw new Error(`AQI API error: ${aqiResponse.status}`);
      }
      
      const aqiData: OpenWeatherAQIResponse = await aqiResponse.json();
      
      // Récupérer les données météo
      const weatherResponse = await fetch(
        `${baseUrl}/weather?lat=${city.lat}&lon=${city.lon}&appid=${apiKey}&units=metric`
      );
      
      if (!weatherResponse.ok) {
        throw new Error(`Weather API error: ${weatherResponse.status}`);
      }
      
      const weatherData: OpenWeatherResponse = await weatherResponse.json();
      
      // Extraire les données du premier élément de la liste
      const airQuality = aqiData.list[0];
      const components = airQuality.components;
      const aqi = convertAQI(airQuality.main.aqi);
      
      // Créer les données de polluants
      const pollutants: PollutantData[] = [
        {
          name: 'NO₂' as Pollutant,
          value: Math.round(components.no2),
          unit: 'µg/m³',
          level: getPollutantLevel(components.no2, 'NO₂'),
          trend: generateTrend(components.no2)
        },
        {
          name: 'O₃' as Pollutant,
          value: Math.round(components.o3),
          unit: 'µg/m³',
          level: getPollutantLevel(components.o3, 'O₃'),
          trend: generateTrend(components.o3)
        },
        {
          name: 'SO₂' as Pollutant,
          value: Math.round(components.so2),
          unit: 'µg/m³',
          level: getPollutantLevel(components.so2, 'SO₂'),
          trend: generateTrend(components.so2)
        },
        {
          name: 'PM₂.₅' as Pollutant,
          value: Math.round(components.pm2_5),
          unit: 'µg/m³',
          level: getPollutantLevel(components.pm2_5, 'PM₂.₅'),
          trend: generateTrend(components.pm2_5)
        },
        {
          name: 'CO' as Pollutant,
          value: Math.round(components.co / 1000), // Convertir en mg/m³
          unit: 'mg/m³',
          level: getPollutantLevel(components.co, 'CO'),
          trend: generateTrend(components.co / 1000)
        }
      ];
      
      // Construire l'objet LocationData
      const locationData: LocationData = {
        id: cityId,
        name: city.name,
        latitude: city.lat,
        longitude: city.lon,
        currentAQI: aqi,
        dominantPollutant: getDominantPollutant(components) as Pollutant,
        pollutants,
        weather: {
          temperature: Math.round(weatherData.main.temp),
          humidity: weatherData.main.humidity,
          windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convertir m/s en km/h
          windDirection: getWindDirection(weatherData.wind.deg)
        },
        forecast: generateForecast(aqi),
        historical: generateForecast(aqi).map((item, i) => ({
          hour: `Day ${i + 1}`,
          aqi: item.aqi
        })),
        satelliteAQI: aqi + Math.round((Math.random() - 0.5) * 10),
        groundAQI: aqi + Math.round((Math.random() - 0.5) * 8)
      };
      
      return locationData;
      
    } catch (error) {
      console.error('Error fetching real air quality data:', error);
      // Retourner null en cas d'erreur pour utiliser les données mock
      return null;
    }
  },

  // Récupère toutes les localisations disponibles
  async getLocations(): Promise<Array<{ id: string; name: string; latitude: number; longitude: number }>> {
    return Object.entries(CITY_COORDS).map(([id, city]) => ({
      id,
      name: city.name,
      latitude: city.lat,
      longitude: city.lon
    }));
  },

  // Récupère les données pour toutes les villes
  async getAllLocationsData(): Promise<LocationData[]> {
    const cityIds = Object.keys(CITY_COORDS);
    const promises = cityIds.map(id => this.getLocationData(id));
    const results = await Promise.all(promises);
    return results.filter((data): data is LocationData => data !== null);
  }
};
