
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
    id: 'nyc',
    name: 'New York City, USA',
    coordinates: { lat: 40.7128, lon: -74.0060 },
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
    coordinates: { lat: 34.0522, lon: -118.2437 },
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
  {
    id: 'london',
    name: 'London, UK',
    coordinates: { lat: 51.5074, lon: -0.1278 },
    currentAQI: 65,
    dominantPollutant: Pollutant.NO2,
    pollutants: [
      { name: Pollutant.NO2, value: 48, unit: 'µg/m³', level: 'Moderate', trend: [40, 42, 45, 50, 47, 48] },
      { name: Pollutant.O3, value: 55, unit: 'µg/m³', level: 'Moderate', trend: [50, 52, 55, 53, 56, 55] },
      { name: Pollutant.SO2, value: 6, unit: 'µg/m³', level: 'Good', trend: [5, 6, 6, 5, 7, 6] },
      { name: Pollutant.PM25, value: 22, unit: 'µg/m³', level: 'Good', trend: [20, 21, 23, 22, 24, 22] },
      { name: Pollutant.CO, value: 0.9, unit: 'ppm', level: 'Good', trend: [0.8, 0.9, 1.0, 0.9, 0.9, 0.9] },
    ],
    weather: { temperature: 15, humidity: 75, windSpeed: 20, windDirection: 'SW' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 60 + Math.sin(i / 4) * 10 + Math.random() * 5 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 65 + Math.cos(i / 5) * 15 + Math.random() * 10 })),
    satelliteAQI: 68,
    groundAQI: 64,
  },
  {
    id: 'tokyo',
    name: 'Tokyo, Japan',
    coordinates: { lat: 35.6895, lon: 139.6917 },
    currentAQI: 55,
    dominantPollutant: Pollutant.PM25,
    pollutants: [
      { name: Pollutant.NO2, value: 30, unit: 'µg/m³', level: 'Good', trend: [25, 28, 30, 32, 29, 30] },
      { name: Pollutant.O3, value: 60, unit: 'µg/m³', level: 'Moderate', trend: [55, 58, 62, 60, 61, 60] },
      { name: Pollutant.SO2, value: 4, unit: 'µg/m³', level: 'Good', trend: [3, 4, 4, 5, 4, 4] },
      { name: Pollutant.PM25, value: 18, unit: 'µg/m³', level: 'Good', trend: [15, 17, 19, 18, 20, 18] },
      { name: Pollutant.CO, value: 0.7, unit: 'ppm', level: 'Good', trend: [0.6, 0.7, 0.8, 0.7, 0.7, 0.7] },
    ],
    weather: { temperature: 18, humidity: 60, windSpeed: 12, windDirection: 'E' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 50 + Math.sin(i / 5) * 8 + Math.random() * 6 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 55 + Math.cos(i / 4) * 12 + Math.random() * 8 })),
    satelliteAQI: 58,
    groundAQI: 54,
  },
  {
    id: 'sydney',
    name: 'Sydney, Australia',
    coordinates: { lat: -33.8688, lon: 151.2093 },
    currentAQI: 40,
    dominantPollutant: Pollutant.O3,
    pollutants: [
      { name: Pollutant.NO2, value: 15, unit: 'µg/m³', level: 'Good', trend: [12, 14, 16, 15, 17, 15] },
      { name: Pollutant.O3, value: 45, unit: 'µg/m³', level: 'Good', trend: [40, 42, 46, 44, 47, 45] },
      { name: Pollutant.SO2, value: 3, unit: 'µg/m³', level: 'Good', trend: [2, 3, 3, 4, 3, 3] },
      { name: Pollutant.PM25, value: 10, unit: 'µg/m³', level: 'Good', trend: [8, 9, 11, 10, 12, 10] },
      { name: Pollutant.CO, value: 0.5, unit: 'ppm', level: 'Good', trend: [0.4, 0.5, 0.6, 0.5, 0.5, 0.5] },
    ],
    weather: { temperature: 25, humidity: 68, windSpeed: 18, windDirection: 'NE' },
    forecast: Array.from({ length: 24 }, (_, i) => ({ hour: `${String(i).padStart(2, '0')}:00`, aqi: 35 + Math.sin(i / 6) * 10 + Math.random() * 5 })),
    historical: Array.from({ length: 30 }, (_, i) => ({ hour: `Day ${i+1}`, aqi: 40 + Math.cos(i / 3) * 10 + Math.random() * 7 })),
    satelliteAQI: 42,
    groundAQI: 39,
  }
];

export const MOCK_USER: UserPreferences = {
  name: 'Alex Rider',
  email: 'alex.r@example.com',
  favoriteLocations: ['nyc'],
  healthConditions: ['Asthma'],
  notifications: {
    push: true,
    email: false,
  },
};

export const POLLUTANT_EXPLANATIONS = {
  'NO₂': `
    ### What is it?
    Nitrogen Dioxide (NO₂) is a reddish-brown gas that is a primary contributor to urban smog and acid rain.

    ### Sources
    - **Vehicle Emissions**: Cars, trucks, and buses, especially diesel engines.
    - **Power Plants**: Burning of fossil fuels like coal, oil, and gas.
    - **Industrial Boilers**: High-temperature combustion processes.

    ### Health Effects
    Aggravates respiratory diseases, particularly asthma, leading to coughing, wheezing, or difficulty breathing. Long-term exposure can decrease lung function.

    ### Mitigation Tips
    - Use public transportation or carpool.
    - Avoid exercising near high-traffic areas.
    - Support renewable energy initiatives.
  `,
  'O₃': `
    ### What is it?
    Ground-level Ozone (O₃) is not emitted directly into the air but is created by chemical reactions between oxides of nitrogen (NOx) and volatile organic compounds (VOCs) in the presence of sunlight.

    ### Sources
    Created from pollutants emitted by cars, power plants, industrial boilers, refineries, and chemical plants.

    ### Health Effects
    Can cause chest pain, coughing, throat irritation, and congestion. It can worsen bronchitis, emphysema, and asthma. Repeated exposure may permanently scar lung tissue.

    ### Mitigation Tips
    - Reduce driving during peak afternoon hours in the summer.
    - Avoid using gasoline-powered lawn equipment on hot, sunny days.
    - Conserve electricity to reduce emissions from power plants.
  `,
  'SO₂': `
    ### What is it?
    Sulfur Dioxide (SO₂) is a colorless gas with a sharp, pungent odor. It is a major component of acid rain.

    ### Sources
    - **Fossil Fuel Combustion**: Primarily from power plants and other industrial facilities.
    - **Industrial Processes**: Smelting of mineral ores containing sulfur.
    - **Natural Sources**: Volcanic eruptions.

    ### Health Effects
    Aggravates asthma and makes breathing difficult. Short-term exposure can be life-threatening for those with severe asthma. Contributes to the formation of particulate matter.

    ### Mitigation Tips
    - Support regulations that limit sulfur content in fuels.
    - Conserve energy to reduce demand on power plants.
  `,
  'PM₂.₅': `
    ### What is it?
    Particulate Matter (PM₂.₅) refers to fine inhalable particles, with diameters that are generally 2.5 micrometers and smaller. These tiny particles can penetrate deep into the lungs and even enter the bloodstream.

    ### Sources
    - **Combustion**: Vehicle engines, power plants, wood burning, and wildfires.
    - **Industrial Processes**: Factories and construction sites.
    - **Secondary Formation**: Chemical reactions in the atmosphere.

    ### Health Effects
    Linked to a range of serious health problems, including premature death in people with heart or lung disease, nonfatal heart attacks, irregular heartbeat, aggravated asthma, and decreased lung function.

    ### Mitigation Tips
    - Use high-efficiency particulate air (HEPA) filters indoors.
    - Avoid burning wood or trash.
    - Wear a mask (N95 or higher) on days with high PM₂.₅ levels.
  `,
  'CO': `
    ### What is it?
    Carbon Monoxide (CO) is a colorless, odorless gas that can be harmful when inhaled in large amounts.

    ### Sources
    - **Incomplete Combustion**: Emitted from car exhausts, furnaces, gas stoves, and burning wood or other fuels.
    - **Industrial Processes**: Common in industries like steel manufacturing.

    ### Health Effects
    Reduces the amount of oxygen that can be transported in the bloodstream to critical organs like the heart and brain. At high levels, it can cause dizziness, confusion, unconsciousness, and death.

    ### Mitigation Tips
    - Ensure proper ventilation for fuel-burning appliances.
    - Never leave a car running in an enclosed space like a garage.
    - Install a CO detector in your home.
  `,
};

export const MOCK_NOTIFICATIONS: AppNotification[] = [
    { id: 1, title: 'High AQI Alert for NYC', message: 'AQI expected to reach 120 (Unhealthy for Sensitive Groups) tomorrow at 2 PM. Consider limiting outdoor activities.', timestamp: '2h ago', read: false },
    { id: 2, title: 'Weekly Summary Ready', message: 'Your air quality summary for Los Angeles is now available.', timestamp: '1d ago', read: true },
    { id: 3, title: 'New Feature: Pollutant Insights', message: 'Learn more about specific pollutants with our new AI-powered educational tool.', timestamp: '3d ago', read: true },
];

export const IconLogo = () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7v-2h4V7h2v4h4v2h-4v4h-2z" fill="currentColor"/>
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
export const IconHeart = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.682l1.318-1.364a4.5 4.5 0 016.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z" /></svg>;
export const IconMap = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13v-6m0 6l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m-6 0l6-3m0 0l-6-3m6 3L9 4" /></svg>;
