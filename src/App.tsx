import React, { useState } from 'react';
import { WeatherProvider } from './contexts/WeatherContext';
import { Location } from './types/weather';
import HomePage from './components/HomePage';
import LocationView from './components/LocationView';

type View = 'home' | 'location';

function App() {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const handleViewLocation = (location: Location) => {
    setSelectedLocation(location);
    setCurrentView('location');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedLocation(null);
  };

  return (
    <WeatherProvider>
      <div className="App">
        {currentView === 'home' && (
          <HomePage onViewLocation={handleViewLocation} />
        )}
        
        {currentView === 'location' && selectedLocation && (
          <LocationView 
            location={selectedLocation} 
            onBack={handleBackToHome} 
          />
        )}
      </div>
    </WeatherProvider>
  );
}

export default App;