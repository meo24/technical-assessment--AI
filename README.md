# Weather App

A beautiful, iOS-inspired weather application built with React, TypeScript, and Tailwind CSS. This app allows users to add multiple locations, view current weather and 5-day forecasts, and manage their favorite locations.

## Features

- 🌤️ Current weather and 5-day forecasts
- 📍 Add, edit, and delete locations
- ⭐ Favorite locations (appear at top)
- 🌡️ Toggle between Celsius and Fahrenheit
- 💾 Local storage persistence
- 📱 Responsive design
- 🔄 Weather data caching to prevent API rate limiting
- 🔍 Location search with autocomplete

## Setup Instructions

### 1. API Configuration

This app uses WeatherAPI.com for weather data. The API key is already configured in the application.

### 2. Install and Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Tech Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **State Management**: React Context API
- **Storage**: Local Storage

## Project Structure

```
src/
├── components/
│   ├── HomePage.tsx          # Main home page with location list
│   ├── LocationView.tsx      # Detailed weather view for a location
│   ├── WeatherCard.tsx       # Individual location weather card
│   ├── LocationForm.tsx      # Add/edit location form
│   └── WeatherIcon.tsx       # Weather condition icons
├── contexts/
│   └── WeatherContext.tsx    # Global state management
├── services/
│   └── weatherService.ts     # OpenWeatherMap API integration
├── types/
│   └── weather.ts           # TypeScript interfaces
├── utils/
│   └── localStorage.ts      # Local storage utilities
└── App.tsx                  # Main app component
```

## API Integration

The app uses the WeatherAPI.com API with the following endpoints:

- **Current Weather**: `/current.json` - Get current weather for coordinates
- **5-Day Forecast**: `/forecast.json` - Get 5-day weather forecast
- **Location Search**: `/search.json` - Search locations for autocomplete

## Features Implemented

### Core Requirements
- ✅ Location list with current temperature
- ✅ Edit button for each location
- ✅ Favorited locations at top
- ✅ Celsius/Fahrenheit toggle
- ✅ Detailed location view with forecast
- ✅ Add/edit/delete locations
- ✅ Local storage persistence

### Stretch Goals
- ✅ React Context for temperature unit state
- ✅ Location search with autocomplete
- 🔄 React Helmet for page titles (can be added)

## Deployment

This app is ready for deployment on Netlify, Vercel, or any static hosting service:

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Ensure your API key is configured

## Performance Features

- **API Caching**: Weather data is cached for 10 minutes to prevent rate limiting
- **Debounced Search**: Location search waits 300ms before making API calls
- **Optimized Re-renders**: React Context and useMemo prevent unnecessary updates

## Browser Support

- Chrome/Chromium 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## License

MIT License - feel free to use this project as a starting point for your own weather applications.