import React, { useState, useMemo } from 'react';
import { Plus, Thermometer, Settings } from 'lucide-react';
import { useWeather } from '../contexts/WeatherContext';
import { Location } from '../types/weather';
import WeatherCard from './WeatherCard';
import LocationForm from './LocationForm';

interface HomePageProps {
  onViewLocation: (location: Location) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onViewLocation }) => {
  const { 
    locations, 
    addLocation, 
    updateLocation, 
    temperatureUnit, 
    setTemperatureUnit 
  } = useWeather();
  const [showForm, setShowForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | undefined>();

  // Sort locations: favorites first, then by name
  const sortedLocations = useMemo(() => {
    return [...locations].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [locations]);

  const handleAddLocation = () => {
    setEditingLocation(undefined);
    setShowForm(true);
  };

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location);
    setShowForm(true);
  };

  const handleSaveLocation = (locationData: Omit<Location, 'id'>) => {
    if (editingLocation) {
      updateLocation(editingLocation.id, locationData);
    } else {
      addLocation(locationData);
    }
    setShowForm(false);
  };

  const handleToggleUnit = () => {
    setTemperatureUnit(temperatureUnit === 'celsius' ? 'fahrenheit' : 'celsius');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Weather</h1>
            <p className="text-gray-600">
              {locations.length} location{locations.length !== 1 ? 's' : ''} added
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleUnit}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200"
            >
              <Thermometer size={20} className="text-blue-600" />
              <span className="text-sm font-medium">
                °{temperatureUnit === 'celsius' ? 'C' : 'F'}
              </span>
            </button>
            
            <button
              onClick={handleAddLocation}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus size={20} />
              <span className="hidden sm:inline">Add Location</span>
            </button>
          </div>
        </div>

        {/* Weather Cards */}
        {sortedLocations.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200">
              <Settings size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No locations added yet
              </h3>
              <p className="text-gray-600 mb-6">
                Add your first location to start tracking weather
              </p>
              <button
                onClick={handleAddLocation}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                Add Location
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedLocations.map((location) => (
              <WeatherCard
                key={location.id}
                location={location}
                onEdit={handleEditLocation}
                onView={onViewLocation}
              />
            ))}
          </div>
        )}

        {/* Location Form Modal */}
        {showForm && (
          <LocationForm
            location={editingLocation}
            onSave={handleSaveLocation}
            onCancel={() => setShowForm(false)}
          />
        )}
      </div>
    </div>
  );
};

export default HomePage;