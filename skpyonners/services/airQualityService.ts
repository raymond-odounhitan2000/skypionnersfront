
import { MOCK_LOCATIONS } from '../constants';
import type { LocationData } from '../types';

export const airQualityService = {
  getLocations: async (): Promise<Pick<LocationData, 'id' | 'name'>[]> => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(MOCK_LOCATIONS.map(({ id, name }) => ({ id, name })));
      }, 300);
    });
  },

  getLocationData: async (locationId: string): Promise<LocationData | undefined> => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(MOCK_LOCATIONS.find(loc => loc.id === locationId));
      }, 500);
    });
  }
};
