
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
  latitude: number;
  longitude: number;
  currentAQI: number;
  dominantPollutant: Pollutant;
  pollutants: PollutantData[];
  weather: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    pressure?: number;
    weatherCode?: number;
    feelsLike?: number;
  };
  forecast: Array<{ hour: string; aqi: number }>;
  historical: Array<{ hour: string; aqi: number }>;
  satelliteAQI: number;
  groundAQI: number;
  continent?: string;
  country?: string;
  timezone?: string;
}

export interface UserPreferences {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  favoriteLocations: string[];
  healthConditions: string[];
  notifications: {
    push: boolean;
    email: boolean;
  };
  refreshInterval: number; // in minutes
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type?: 'improvement' | 'warning' | 'critical' | 'good_news' | 'weather_alert' | 'health_recommendation' | 'forecast' | 'info';
}

export type View = 'dashboard' | 'map' | 'learn' | 'health' | 'favorites' | 'settings';

export interface PollutantExplanation {
  definition: {
    title: string;
    text: string;
    analogy: string;
  };
  sources: {
    title: string;
    human: string[];
    natural: string[];
  };
  healthEffects: {
    title: string;
    general: string;
    sensitiveGroups: string;
  };
    advice: {
    title: string;
    text: string[];
  };
}
