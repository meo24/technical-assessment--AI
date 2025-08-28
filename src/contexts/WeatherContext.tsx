import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Location } from '../types/weather';
import { localStorageService } from '../utils/localStorage';
import { weatherService } from '../services/weatherService';

interface WeatherContextType {
  locations: Location[];
  temperatureUnit: 'celsius' | 'fahrenheit';
  isLoading: boolean;
  setLocations: (locations: Location[]) => void;
  setTemperatureUnit: (unit: 'celsius' | 'fahrenheit') => void;
  addLocation: (location: Omit<Location, 'id'>) => void;
  updateLocation: (id: string, updates: Partial<Location>) => void;
  deleteLocation: (id: string) => void;
  refreshWeatherData: (locationId: string) => Promise<void>;
  convertTemperature: (celsius: number) => number;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const useWeather = () => {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return context;
};

interface WeatherProviderProps {
  children: ReactNode;
}

export const WeatherProvider: React.FC<WeatherProviderProps> = ({ children }) => {
  const [locations, setLocationsState] = useState<Location[]>([]);
  const [temperatureUnit, setTemperatureUnitState] = useState<'celsius' | 'fahrenheit'>('celsius');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedLocations = localStorageService.getLocations();
    const storedUnit = localStorageService.getTemperatureUnit();
    
    setLocationsState(storedLocations);
    setTemperatureUnitState(storedUnit);
    setIsLoading(false);

    // Load weather data for existing locations
    if (storedLocations.length > 0) {
      storedLocations.forEach(location => {
        refreshWeatherData(location.id);
      });
    }
  }, []);

  const setLocations = (newLocations: Location[]) => {
    setLocationsState(newLocations);
    localStorageService.saveLocations(newLocations);
  };

  const setTemperatureUnit = (unit: 'celsius' | 'fahrenheit') => {
    setTemperatureUnitState(unit);
    localStorageService.saveTemperatureUnit(unit);
  };

  const addLocation = (locationData: Omit<Location, 'id'>) => {
    const newLocation: Location = {
      ...locationData,
      id: Date.now().toString()
    };
    
    const updatedLocations = [...locations, newLocation];
    setLocations(updatedLocations);
    
    // Load weather data for the new location
    refreshWeatherData(newLocation.id);
  };

  const updateLocation = (id: string, updates: Partial<Location>) => {
    const updatedLocations = locations.map(location =>
      location.id === id ? { ...location, ...updates } : location
    );
    setLocations(updatedLocations);
  };

  const deleteLocation = (id: string) => {
    const updatedLocations = locations.filter(location => location.id !== id);
    setLocations(updatedLocations);
  };

  const refreshWeatherData = async (locationId: string) => {
    const location = locations.find(loc => loc.id === locationId);
    if (!location) return;

    try {
      const [currentWeather, forecast] = await Promise.all([
        weatherService.getCurrentWeather(location.lat, location.lon),
        weatherService.getForecast(location.lat, location.lon)
      ]);

      updateLocation(locationId, {
        currentWeather,
        forecast
      });
    } catch (error) {
      console.error('Error refreshing weather data:', error);
    }
  };

  const convertTemperature = (celsius: number): number => {
    return temperatureUnit === 'fahrenheit' 
      ? Math.round((celsius * 9/5) + 32)
      : celsius;
  };

  const value: WeatherContextType = {
    locations,
    temperatureUnit,
    isLoading,
    setLocations,
    setTemperatureUnit,
    addLocation,
    updateLocation,
    deleteLocation,
    refreshWeatherData,
    convertTemperature
  };

  return (
    <WeatherContext.Provider value={value}>
      {children}
    </WeatherContext.Provider>
  );
};