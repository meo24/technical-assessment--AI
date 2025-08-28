import React from 'react';
import { Edit, Heart, Trash2, RefreshCw } from 'lucide-react';
import { Location } from '../types/weather';
import { useWeather } from '../contexts/WeatherContext';
import WeatherIcon from './WeatherIcon';

interface WeatherCardProps {
  location: Location;
  onEdit: (location: Location) => void;
  onView: (location: Location) => void;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ location, onEdit, onView }) => {
  const { updateLocation, deleteLocation, refreshWeatherData, convertTemperature, temperatureUnit } = useWeather();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const getWeatherBackground = (icon: string, description: string) => {
    const desc = description.toLowerCase();
    
    // Clear/Sunny
    if (icon.includes('01')) {
      return icon.includes('d') 
        ? 'from-blue-400 via-blue-500 to-blue-600' // Day clear
        : 'from-indigo-900 via-purple-900 to-black'; // Night clear
    }
    
    // Partly cloudy
    if (icon.includes('02')) {
      return icon.includes('d')
        ? 'from-blue-300 via-blue-400 to-gray-500' // Day partly cloudy
        : 'from-gray-800 via-gray-900 to-black'; // Night partly cloudy
    }
    
    // Cloudy/Overcast
    if (icon.includes('03') || icon.includes('04')) {
      return 'from-gray-400 via-gray-500 to-gray-600';
    }
    
    // Rain/Drizzle
    if (icon.includes('09') || icon.includes('10')) {
      return 'from-gray-600 via-blue-700 to-gray-800';
    }
    
    // Thunderstorm
    if (icon.includes('11')) {
      return 'from-gray-800 via-purple-900 to-black';
    }
    
    // Snow
    if (icon.includes('13')) {
      return 'from-gray-200 via-blue-200 to-gray-400';
    }
    
    // Mist/Fog
    if (icon.includes('50')) {
      return 'from-gray-300 via-gray-400 to-gray-500';
    }
    
    // Default fallback
    return 'from-blue-400 via-blue-500 to-blue-600';
  };
  const handleFavoriteToggle = () => {
    updateLocation(location.id, { isFavorite: !location.isFavorite });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      deleteLocation(location.id);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshWeatherData(location.id);
    } finally {
      setIsRefreshing(false);
    }
  };

  const temperature = location.currentWeather?.temperature 
    ? convertTemperature(location.currentWeather.temperature)
    : null;

  const backgroundGradient = location.currentWeather 
    ? getWeatherBackground(location.currentWeather.icon, location.currentWeather.description)
    : 'from-blue-400 via-blue-500 to-blue-600';
  return (
    <div 
      className={`bg-gradient-to-br ${backgroundGradient} rounded-2xl p-6 text-white shadow-xl backdrop-blur-sm cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl`}
      onClick={() => onView(location)}
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold mb-1">{location.name}</h3>
          <p className="text-blue-100 text-sm capitalize">
            {location.currentWeather?.description || 'Loading...'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFavoriteToggle();
            }}
            className={`p-2 rounded-full transition-colors ${
              location.isFavorite 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-white/20 hover:bg-white/30'
            }`}
          >
            <Heart 
              size={16} 
              className={location.isFavorite ? 'fill-current' : ''} 
            />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(location);
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRefresh();
            }}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
            disabled={isRefreshing}
          >
            <RefreshCw 
              size={16} 
              className={isRefreshing ? 'animate-spin' : ''} 
            />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            className="p-2 rounded-full bg-red-500/30 hover:bg-red-500/50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          {location.currentWeather && (
            <WeatherIcon 
              icon={location.currentWeather.icon} 
              size={32} 
              className="text-white" 
            />
          )}
          {temperature !== null ? (
            <span className="text-3xl font-bold">
              {temperature}°{temperatureUnit === 'celsius' ? 'C' : 'F'}
            </span>
          ) : (
            <div className="animate-pulse bg-white/20 h-8 w-16 rounded"></div>
          )}
        </div>
        
        {location.currentWeather && (
          <div className="text-right text-sm text-blue-100">
            <p>Feels like {convertTemperature(location.currentWeather.feelsLike)}°</p>
            <p>Humidity {location.currentWeather.humidity}%</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherCard;