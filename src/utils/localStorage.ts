import { Location } from '../types/weather';

const LOCATIONS_KEY = 'weather-app-locations';
const TEMPERATURE_UNIT_KEY = 'weather-app-temperature-unit';

export const localStorageService = {
  getLocations(): Location[] {
    try {
      const stored = localStorage.getItem(LOCATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error reading locations from localStorage:', error);
      return [];
    }
  },

  saveLocations(locations: Location[]): void {
    try {
      localStorage.setItem(LOCATIONS_KEY, JSON.stringify(locations));
    } catch (error) {
      console.error('Error saving locations to localStorage:', error);
    }
  },

  getTemperatureUnit(): 'celsius' | 'fahrenheit' {
    try {
      const stored = localStorage.getItem(TEMPERATURE_UNIT_KEY);
      return stored as 'celsius' | 'fahrenheit' || 'celsius';
    } catch (error) {
      console.error('Error reading temperature unit from localStorage:', error);
      return 'celsius';
    }
  },

  saveTemperatureUnit(unit: 'celsius' | 'fahrenheit'): void {
    try {
      localStorage.setItem(TEMPERATURE_UNIT_KEY, unit);
    } catch (error) {
      console.error('Error saving temperature unit to localStorage:', error);
    }
  }
};