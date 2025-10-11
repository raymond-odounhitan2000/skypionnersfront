import type { LocationData, Pollutant } from '../types';

// Configuration des villes avec leurs coordonnées et pays
const CITY_COORDS = {
  // Europe
  paris: { lat: 48.8566, lon: 2.3522, name: 'Paris, France', continent: 'Europe', country: 'France' },
  london: { lat: 51.5074, lon: -0.1278, name: 'London, UK', continent: 'Europe', country: 'United Kingdom' },
  berlin: { lat: 52.5200, lon: 13.4050, name: 'Berlin, Germany', continent: 'Europe', country: 'Germany' },
  madrid: { lat: 40.4168, lon: -3.7038, name: 'Madrid, Spain', continent: 'Europe', country: 'Spain' },
  rome: { lat: 41.9028, lon: 12.4964, name: 'Rome, Italy', continent: 'Europe', country: 'Italy' },
  
  // Asie
  tokyo: { lat: 35.6762, lon: 139.6503, name: 'Tokyo, Japan', continent: 'Asia', country: 'Japan' },
  beijing: { lat: 39.9042, lon: 116.4074, name: 'Beijing, China', continent: 'Asia', country: 'China' },
  delhi: { lat: 28.6139, lon: 77.2090, name: 'Delhi, India', continent: 'Asia', country: 'India' },
  singapore: { lat: 1.3521, lon: 103.8198, name: 'Singapore', continent: 'Asia', country: 'Singapore' },
  dubai: { lat: 25.2048, lon: 55.2708, name: 'Dubai, UAE', continent: 'Asia', country: 'UAE' },
  
  // Amérique du Nord
  nyc: { lat: 40.7128, lon: -74.0060, name: 'New York, USA', continent: 'North America', country: 'USA' },
  la: { lat: 34.0522, lon: -118.2437, name: 'Los Angeles, USA', continent: 'North America', country: 'USA' },
  toronto: { lat: 43.6532, lon: -79.3832, name: 'Toronto, Canada', continent: 'North America', country: 'Canada' },
  mexico: { lat: 19.4326, lon: -99.1332, name: 'Mexico City, Mexico', continent: 'North America', country: 'Mexico' },
  
  // Amérique du Sud
  saopaulo: { lat: -23.5505, lon: -46.6333, name: 'São Paulo, Brazil', continent: 'South America', country: 'Brazil' },
  buenosaires: { lat: -34.6037, lon: -58.3816, name: 'Buenos Aires, Argentina', continent: 'South America', country: 'Argentina' },
  
  // Afrique
  cairo: { lat: 30.0444, lon: 31.2357, name: 'Cairo, Egypt', continent: 'Africa', country: 'Egypt' },
  lagos: { lat: 6.5244, lon: 3.3792, name: 'Lagos, Nigeria', continent: 'Africa', country: 'Nigeria' },
  capetown: { lat: -33.9249, lon: 18.4241, name: 'Cape Town, South Africa', continent: 'Africa', country: 'South Africa' },
  
  // Océanie
  sydney: { lat: -33.8688, lon: 151.2093, name: 'Sydney, Australia', continent: 'Oceania', country: 'Australia' },
  melbourne: { lat: -37.8136, lon: 144.9631, name: 'Melbourne, Australia', continent: 'Oceania', country: 'Australia' }
};

// Utilise Open-Meteo API (gratuit, sans clé)
export const openMeteoService = {
  async getAirQuality(lat: number, lon: number) {
    try {
      const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=european_aqi&forecast_days=1`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('API Error');
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Open-Meteo API error:', error);
      return null;
    }
  },

  async getWeather(lat: number, lon: number) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,weather_code&timezone=auto`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error('Weather API Error');
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Weather API error:', error);
      return null;
    }
  },

  async getLocationData(cityId: string): Promise<LocationData | null> {
    const city = CITY_COORDS[cityId];
    if (!city) return null;

    try {
      // Récupérer les données en parallèle
      const [airData, weatherData] = await Promise.all([
        this.getAirQuality(city.lat, city.lon),
        this.getWeather(city.lat, city.lon)
      ]);

      if (!airData || !weatherData) return null;

      // Convertir les données
      const aqi = Math.round(airData.current.european_aqi || 50);
      const current = airData.current;
      const weather = weatherData.current;

      // Déterminer le polluant dominant
      const pollutantValues = {
        'PM₂.₅': current.pm2_5 || 0,
        'PM₁₀': current.pm10 || 0,
        'O₃': current.ozone || 0,
        'NO₂': current.nitrogen_dioxide || 0,
        'SO₂': current.sulphur_dioxide || 0,
        'CO': (current.carbon_monoxide || 0) / 1000
      };

      const dominantPollutant = Object.entries(pollutantValues)
        .reduce((a, b) => a[1] > b[1] ? a : b)[0] as Pollutant;

      // Générer les prévisions à partir des données horaires
      const forecast = airData.hourly?.european_aqi?.slice(0, 24).map((aqi: number, i: number) => ({
        hour: `${String(i).padStart(2, '0')}:00`,
        aqi: Math.round(aqi || 50)
      })) || [];

      // Créer l'objet LocationData
      return {
        id: cityId,
        name: city.name,
        latitude: city.lat,
        longitude: city.lon,
        currentAQI: aqi,
        dominantPollutant,
        pollutants: [
          {
            name: 'NO₂' as Pollutant,
            value: Math.round(current.nitrogen_dioxide || 20),
            unit: 'µg/m³',
            level: 'Good' as const,
            trend: Array(6).fill(0).map(() => Math.round(20 + Math.random() * 10))
          },
          {
            name: 'O₃' as Pollutant,
            value: Math.round(current.ozone || 60),
            unit: 'µg/m³',
            level: 'Moderate' as const,
            trend: Array(6).fill(0).map(() => Math.round(60 + Math.random() * 20))
          },
          {
            name: 'SO₂' as Pollutant,
            value: Math.round(current.sulphur_dioxide || 5),
            unit: 'µg/m³',
            level: 'Good' as const,
            trend: Array(6).fill(0).map(() => Math.round(5 + Math.random() * 3))
          },
          {
            name: 'PM₂.₅' as Pollutant,
            value: Math.round(current.pm2_5 || 25),
            unit: 'µg/m³',
            level: 'Good' as const,
            trend: Array(6).fill(0).map(() => Math.round(25 + Math.random() * 15))
          },
          {
            name: 'PM₁₀' as Pollutant,
            value: Math.round(current.pm10 || 50),
            unit: 'µg/m³',
            level: 'Good' as const,
            trend: Array(6).fill(0).map(() => Math.round(50 + Math.random() * 25))
          },
          {
            name: 'CO' as Pollutant,
            value: Math.round((current.carbon_monoxide || 500) / 1000),
            unit: 'mg/m³',
            level: 'Good' as const,
            trend: Array(6).fill(0).map(() => Math.round(0.5 + Math.random() * 0.5))
          }
        ],
        weather: {
          temperature: Math.round(weather.temperature_2m || 20),
          humidity: Math.round(weather.relative_humidity_2m || 60),
          windSpeed: Math.round(weather.wind_speed_10m || 10),
          windDirection: this.getWindDirection(weather.wind_direction_10m || 0),
          pressure: Math.round(weather.surface_pressure || 1013),
          weatherCode: weather.weather_code || 0,
          feelsLike: Math.round((weather.temperature_2m || 20) - (weather.wind_speed_10m || 0) * 0.2)
        },
        continent: city.continent,
        country: city.country,
        timezone: weatherData.timezone || 'UTC',
        forecast,
        historical: forecast.map((item, i) => ({
          hour: `Day ${i + 1}`,
          aqi: item.aqi
        })),
        satelliteAQI: aqi + Math.round((Math.random() - 0.5) * 10),
        groundAQI: aqi + Math.round((Math.random() - 0.5) * 5)
      };
    } catch (error) {
      console.error(`Error fetching data for ${cityId}:`, error);
      return null;
    }
  },

  getWindDirection(deg: number): string {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(deg / 45) % 8;
    return directions[index];
  },

  async getAllLocationsData(): Promise<LocationData[]> {
    const cityIds = Object.keys(CITY_COORDS);
    const promises = cityIds.map(id => this.getLocationData(id));
    const results = await Promise.all(promises);
    return results.filter((data): data is LocationData => data !== null);
  },

  async getLocations() {
    return Object.entries(CITY_COORDS).map(([id, city]) => ({
      id,
      name: city.name,
      latitude: city.lat,
      longitude: city.lon
    }));
  }
};
