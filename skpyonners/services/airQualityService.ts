
import { MOCK_LOCATIONS } from '../constants';
import type { LocationData } from '../types';
import { openMeteoService } from './openMeteoService';

// Indique si on doit utiliser les vraies données (Open-Meteo API gratuite)
const USE_REAL_DATA = true;

export const airQualityService = {
  getLocations: async (): Promise<Pick<LocationData, 'id' | 'name'>[]> => {
    if (USE_REAL_DATA) {
      try {
        const locations = await openMeteoService.getLocations();
        return locations.map(({ id, name }) => ({ id, name }));
      } catch (error) {
        console.error('Failed to fetch real locations, falling back to mock data:', error);
      }
    }
    
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(MOCK_LOCATIONS.map(({ id, name }) => ({ id, name })));
      }, 300);
    });
  },

  getAllLocationsData: async (): Promise<LocationData[]> => {
    if (USE_REAL_DATA) {
      try {
        console.log('Fetching real air quality data...');
        const realData = await openMeteoService.getAllLocationsData();
        if (realData.length > 0) {
          console.log('Successfully fetched real data for', realData.length, 'locations');
          return realData;
        }
      } catch (error) {
        console.error('Failed to fetch real data, falling back to mock:', error);
      }
    }
    
    return new Promise(resolve => {
      setTimeout(() => {
        console.log('Using mock data');
        resolve(MOCK_LOCATIONS);
      }, 300);
    });
  },

  getLocationData: async (locationId: string): Promise<LocationData | undefined> => {
    if (USE_REAL_DATA) {
      try {
        console.log(`Fetching real data for ${locationId}...`);
        const realData = await openMeteoService.getLocationData(locationId);
        if (realData) {
          console.log(`Successfully fetched real data for ${locationId}`);
          return realData;
        }
      } catch (error) {
        console.error(`Failed to fetch real data for ${locationId}, falling back to mock:`, error);
      }
    }
    
    return new Promise(resolve => {
      setTimeout(() => {
        console.log(`Using mock data for ${locationId}`);
        resolve(MOCK_LOCATIONS.find(loc => loc.id === locationId));
      }, 500);
    });
  }
};
