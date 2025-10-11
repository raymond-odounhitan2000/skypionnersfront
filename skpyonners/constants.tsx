
import React from 'react';
import { Pollutant, LocationData, UserPreferences, AppNotification } from './types';

export const AQI_LEVELS = {
  GOOD: { range: '0-50', color: 'bg-green-500', textColor: 'text-green-300', label: 'Good' },
  MODERATE: { range: '51-100', color: 'bg-yellow-500', textColor: 'text-yellow-300', label: 'Moderate' },
  UNHEALTHY_SENSITIVE: { range: '101-150', color: 'bg-orange-500', textColor: 'text-orange-300', label: 'Unhealthy for Sensitive Groups' },
  UNHEALTHY: { range: '151-200', color: 'bg-red-500', textColor: 'text-red-300', label: 'Unhealthy' },
  VERY_UNHEALTHY: { range: '201-300', color: 'bg-purple-500', textColor: 'text-purple-300', label: 'Very Unhealthy' },
  HAZARDOUS: { range: '301+', color: 'bg-maroon-800', textColor: 'text-maroon-300', label: 'Hazardous' },
};

export const MOCK_LOCATIONS: LocationData[] = [
  {
    id: 'paris',
    name: 'Paris, France',
    latitude: 48.8566,
    longitude: 2.3522,
    currentAQI: 65,
    dominantPollutant: Pollutant.NO2,
    pollutants: [
      { name: Pollutant.NO2, value: 35, unit: 'µg/m³', level: 'Good', trend: [30, 32, 35, 33, 34, 35] },
      { name: Pollutant.O3, value: 70, unit: 'µg/m³', level: 'Moderate', trend: [65, 68, 70, 72, 71, 70] },
      { name: Pollutant.SO2, value: 8, unit: 'µg/m³', level: 'Good', trend: [6, 7, 8, 7, 8, 8] },
      { name: Pollutant.PM25, value: 40, unit: 'µg/m³', level: 'Moderate', trend: [35, 38, 40, 42, 41, 40] },
      { name: Pollutant.CO, value: 1.0, unit: 'ppm', level: 'Good', trend: [0.8, 0.9, 1.0, 1.1, 1.0, 1.0] },
    ],
    weather: { temperature: 18, humidity: 70, windSpeed: 12, windDirection: 'W' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 60 + Math.sin(i / 4) * 10 + Math.random() * 8 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 65 + Math.cos(i / 5) * 15 + Math.random() * 10 })),
    satelliteAQI: 68,
    groundAQI: 63,
  },
  {
    id: 'london',
    name: 'London, UK',
    latitude: 51.5074,
    longitude: -0.1278,
    currentAQI: 55,
    dominantPollutant: Pollutant.PM25,
    pollutants: [
      { name: Pollutant.NO2, value: 30, unit: 'µg/m³', level: 'Good', trend: [28, 29, 30, 31, 30, 30] },
      { name: Pollutant.O3, value: 65, unit: 'µg/m³', level: 'Moderate', trend: [60, 62, 65, 68, 66, 65] },
      { name: Pollutant.SO2, value: 6, unit: 'µg/m³', level: 'Good', trend: [5, 5, 6, 6, 6, 6] },
      { name: Pollutant.PM25, value: 35, unit: 'µg/m³', level: 'Moderate', trend: [30, 32, 35, 38, 36, 35] },
      { name: Pollutant.CO, value: 0.9, unit: 'ppm', level: 'Good', trend: [0.7, 0.8, 0.9, 1.0, 0.9, 0.9] },
    ],
    weather: { temperature: 15, humidity: 75, windSpeed: 18, windDirection: 'SW' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 50 + Math.sin(i / 3) * 8 + Math.random() * 6 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 55 + Math.cos(i / 4) * 12 + Math.random() * 8 })),
    satelliteAQI: 58,
    groundAQI: 53,
  },
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    latitude: 35.6762,
    longitude: 139.6503,
    currentAQI: 45,
    dominantPollutant: Pollutant.O3,
    pollutants: [
      { name: Pollutant.NO2, value: 20, unit: 'µg/m³', level: 'Good', trend: [18, 19, 20, 21, 20, 20] },
      { name: Pollutant.O3, value: 55, unit: 'µg/m³', level: 'Moderate', trend: [50, 52, 55, 58, 56, 55] },
      { name: Pollutant.SO2, value: 4, unit: 'µg/m³', level: 'Good', trend: [3, 3, 4, 4, 4, 4] },
      { name: Pollutant.PM25, value: 25, unit: 'µg/m³', level: 'Good', trend: [20, 22, 25, 28, 26, 25] },
      { name: Pollutant.CO, value: 0.7, unit: 'ppm', level: 'Good', trend: [0.5, 0.6, 0.7, 0.8, 0.7, 0.7] },
    ],
    weather: { temperature: 20, humidity: 60, windSpeed: 10, windDirection: 'E' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 40 + Math.sin(i / 5) * 10 + Math.random() * 5 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 45 + Math.cos(i / 6) * 10 + Math.random() * 7 })),
    satelliteAQI: 48,
    groundAQI: 43,
  },
  {
    id: 'nyc',
    name: 'New York City, USA',
    latitude: 40.7128,
    longitude: -74.0060,
    currentAQI: 78,
    dominantPollutant: Pollutant.O3,
    pollutants: [
      { name: Pollutant.NO2, value: 25, unit: 'µg/m³', level: 'Good', trend: [10, 15, 20, 25, 22, 25] },
      { name: Pollutant.O3, value: 85, unit: 'µg/m³', level: 'Moderate', trend: [70, 75, 80, 88, 82, 85] },
      { name: Pollutant.SO2, value: 5, unit: 'µg/m³', level: 'Good', trend: [3, 4, 5, 4, 5, 5] },
      { name: Pollutant.PM25, value: 45, unit: 'µg/m³', level: 'Moderate', trend: [30, 35, 40, 48, 44, 45] },
      { name: Pollutant.CO, value: 1.2, unit: 'ppm', level: 'Good', trend: [0.8, 1.0, 1.1, 1.3, 1.1, 1.2] },
    ],
    weather: { temperature: 22, humidity: 65, windSpeed: 15, windDirection: 'SW' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 70 + Math.sin(i / 4) * 15 + Math.random() * 10 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 80 + Math.cos(i / 5) * 20 + Math.random() * 15 })),
    satelliteAQI: 82,
    groundAQI: 76,
  },
  {
    id: 'la',
    name: 'Los Angeles, USA',
    latitude: 34.0522,
    longitude: -118.2437,
    currentAQI: 110,
    dominantPollutant: Pollutant.PM25,
    pollutants: [
      { name: Pollutant.NO2, value: 45, unit: 'µg/m³', level: 'Moderate', trend: [40, 42, 45, 43, 46, 45] },
      { name: Pollutant.O3, value: 102, unit: 'µg/m³', level: 'Unhealthy for Sensitive', trend: [90, 95, 100, 105, 101, 102] },
      { name: Pollutant.SO2, value: 8, unit: 'µg/m³', level: 'Good', trend: [6, 7, 8, 7, 8, 8] },
      { name: Pollutant.PM25, value: 70, unit: 'µg/m³', level: 'Unhealthy for Sensitive', trend: [60, 65, 72, 68, 71, 70] },
      { name: Pollutant.CO, value: 1.8, unit: 'ppm', level: 'Good', trend: [1.5, 1.6, 1.9, 1.7, 1.8, 1.8] },
    ],
    weather: { temperature: 28, humidity: 50, windSpeed: 10, windDirection: 'W' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 100 + Math.sin(i / 3) * 20 + Math.random() * 12 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 115 + Math.cos(i / 6) * 25 + Math.random() * 20 })),
    satelliteAQI: 115,
    groundAQI: 108,
  },
];

export const MOCK_USER: UserPreferences = {
  id: 'user-123',
  name: 'Alex Rider',
  email: 'alex.r@example.com',
  avatarUrl: 'https://i.pravatar.cc/150?u=alex.rider@example.com',
  favoriteLocations: ['paris', 'london', 'tokyo', 'nyc', 'la', 'beijing', 'delhi', 'sydney'],
  healthConditions: ['Asthma'],
  notifications: {
    push: true,
    email: false,
  },
  refreshInterval: 10, // in minutes
};

export const MOCK_NOTIFICATIONS: AppNotification[] = [
    { id: 1, title: 'High AQI Alert for NYC', message: 'AQI expected to reach 120 (Unhealthy for Sensitive Groups) tomorrow at 2 PM. Consider limiting outdoor activities.', timestamp: '2h ago', read: false },
    { id: 2, title: 'Weekly Summary Ready', message: 'Your air quality summary for Los Angeles is now available.', timestamp: '1d ago', read: true },
    { id: 3, title: 'New Feature: Pollutant Insights', message: 'Learn more about specific pollutants with our new AI-powered educational tool.', timestamp: '3d ago', read: true },
];

export const IconLogo = () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);
export const IconDashboard = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>;
export const IconBook = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
export const IconSettings = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
export const IconPlus = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
export const IconLocation = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
export const IconBell = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
export const IconWind = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const IconTemp = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m0 14v1m-6.364-2.364l.707.707M6.343 6.343l.707-.707m12.728 0l-.707.707M17.657 17.657l-.707-.707M4 12H3m18 0h-1M12 6a2 2 0 100-4 2 2 0 000 4z" /></svg>;
export const IconHumidity = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
export const IconChevronDown = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
export const IconMap = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13v-6m0-4V3l5.553 2.776a1 1 0 01.447.894v10.764a1 1 0 01-1.447.894L15 17m-6 3v-6m6 6v-6m0 0l5.553-2.776a1 1 0 00.447-.894V5.618a1 1 0 00-1.447-.894L15 7" /></svg>;
export const IconHealth = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 016.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z" /></svg>;

export const IconLightbulb = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>;
export const IconFactory = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h6m-6 4h6m-6 4h6" /></svg>;
export const IconHeartbeat = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M4 14v5h5m11-5h-5v5M20 4h-5v5" /></svg>;
export const IconShield = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.417l4.5-3.563A11.956 11.956 0 0112 13.944c2.256 0 4.386.68 6.188 1.892l4.5 3.563A12.02 12.02 0 0021 8.984a11.955 11.955 0 01-2.382-3.04z" /></svg>;
