
export enum Pollutant {
  NO2 = 'NO₂',
  O3 = 'O₃',
  SO2 = 'SO₂',
  PM25 = 'PM₂.₅',
  CO = 'CO',
}

export interface AQIDataPoint {
  hour: string; // e.g., "13:00"
  aqi: number;
}

export interface PollutantData {
  name: Pollutant;
  value: number; // in µg/m³ or ppm
  unit: string;
  level: 'Good' | 'Moderate' | 'Unhealthy for Sensitive' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  trend: number[]; // small array for sparkline
}

export interface WeatherData {
  temperature: number; // Celsius
  humidity: number; // %
  windSpeed: number; // km/h
  windDirection: string; // e.g., "NW"
}

export interface LocationData {
  id: string;
  name: string;
  coordinates: { lat: number; lon: number; };
  currentAQI: number;
  dominantPollutant: Pollutant;
  pollutants: PollutantData[];
  weather: WeatherData;
  forecast: AQIDataPoint[];
  historical: AQIDataPoint[];
  satelliteAQI: number;
  groundAQI: number;
}

export interface UserPreferences {
  name: string;
  email: string;
  favoriteLocations: string[]; // array of location IDs
  healthConditions: string[]; // e.g., ["Asthma", "Allergies"]
  notifications: {
    push: boolean;
    email: boolean;
  };
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export type View = 'dashboard' | 'learn' | 'settings' | 'my-health' | 'map';
