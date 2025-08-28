import React from 'react';
import { ArrowLeft, Wind, Droplets, Eye, Gauge } from 'lucide-react';
import { Location } from '../types/weather';
import { useWeather } from '../contexts/WeatherContext';
import WeatherIcon from './WeatherIcon';

interface LocationViewProps {
  location: Location;
  onBack: () => void;
}

const LocationView: React.FC<LocationViewProps> = ({ location, onBack }) => {
  const { convertTemperature, temperatureUnit } = useWeather();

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
  const currentWeather = location.currentWeather;
  const forecast = location.forecast;

  if (!currentWeather) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Loading weather data...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const backgroundGradient = getWeatherBackground(currentWeather.icon, currentWeather.description);
  return (
    <div className={`min-h-screen bg-gradient-to-br ${backgroundGradient}`}>
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="p-3 bg-white/20 rounded-full backdrop-blur-sm hover:bg-white/30 transition-colors"
          >
            <ArrowLeft size={20} className="text-white" />
          </button>
          <h1 className="text-white text-xl font-semibold">{location.name}</h1>
          <div className="w-12"></div> {/* Spacer */}
        </div>

        {/* Current Weather */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 mb-8 text-white">
          <div className="text-center mb-6">
            <WeatherIcon icon={currentWeather.icon} size={80} className="mx-auto mb-4" />
            <div className="text-6xl font-light mb-2">
              {convertTemperature(currentWeather.temperature)}°
              <span className="text-2xl">{temperatureUnit === 'celsius' ? 'C' : 'F'}</span>
            </div>
            <p className="text-xl text-white/90 capitalize mb-1">{currentWeather.description}</p>
            <p className="text-white/70">
              Feels like {convertTemperature(currentWeather.feelsLike)}°
            </p>
          </div>

          {/* Weather Details */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 rounded-2xl p-4 text-center">
              <Wind size={24} className="mx-auto mb-2 text-white/70" />
              <p className="text-sm text-white/70">Wind</p>
              <p className="text-lg font-semibold">{currentWeather.windSpeed} m/s</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 text-center">
              <Droplets size={24} className="mx-auto mb-2 text-white/70" />
              <p className="text-sm text-white/70">Humidity</p>
              <p className="text-lg font-semibold">{currentWeather.humidity}%</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 text-center">
              <Eye size={24} className="mx-auto mb-2 text-white/70" />
              <p className="text-sm text-white/70">Visibility</p>
              <p className="text-lg font-semibold">{currentWeather.visibility} km</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 text-center">
              <Gauge size={24} className="mx-auto mb-2 text-white/70" />
              <p className="text-sm text-white/70">Pressure</p>
              <p className="text-lg font-semibold">{currentWeather.pressure} hPa</p>
            </div>
          </div>
        </div>

        {/* Forecast */}
        {forecast && forecast.length > 0 && (
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">
            <h2 className="text-white text-xl font-semibold mb-6">5-Day Forecast</h2>
            <div className="space-y-4">
              {forecast.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-white/10 rounded-xl">
                  <div className="flex items-center gap-4 flex-1">
                    <span className="text-white font-medium w-16 text-sm">
                      {index === 0 ? 'Today' : formatDate(day.date)}
                    </span>
                    <WeatherIcon icon={day.icon} size={24} className="text-white" />
                    <span className="text-white/80 capitalize flex-1 text-sm">
                      {day.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-white">
                    <div className="flex items-center gap-2 text-sm">
                      <Wind size={16} className="text-white/60" />
                      <span>{day.windSpeed} m/s</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Droplets size={16} className="text-white/60" />
                      <span>{day.humidity}%</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {convertTemperature(day.temperature.max)}°
                      </div>
                      <div className="text-white/70 text-sm">
                        {convertTemperature(day.temperature.min)}°
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationView;