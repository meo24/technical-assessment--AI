import axios from 'axios';
import { WeatherData, ForecastData } from '../types/weather';

const API_KEY = 'ae23fc0344234517a96161837252008';
const BASE_URL = 'https://api.weatherapi.com/v1';

// WeatherAPI.com response interfaces
interface WeatherAPIResponse {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
  };
  current: {
    temp_c: number;
    temp_f: number;
    condition: {
      text: string;
      icon: string;
      code: number;
    };
    humidity: number;
    wind_kph: number;
    feelslike_c: number;
    feelslike_f: number;
    pressure_mb: number;
    vis_km: number;
  };
}

interface WeatherAPIForecastResponse {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
  };
  forecast: {
    forecastday: Array<{
      date: string;
      day: {
        maxtemp_c: number;
        maxtemp_f: number;
        mintemp_c: number;
        mintemp_f: number;
        condition: {
          text: string;
          icon: string;
          code: number;
        };
        avghumidity: number;
        maxwind_kph: number;
      };
    }>;
  };
}

interface WeatherAPISearchResponse {
  id: number;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  url: string;
}

class WeatherService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION;
  }

  // Convert WeatherAPI condition code to OpenWeather-like icon code
  private getIconCode(conditionCode: number, isDay: boolean = true): string {
    const dayNight = isDay ? 'd' : 'n';
    
    switch (conditionCode) {
      case 1000: // Sunny/Clear
        return `01${dayNight}`;
      case 1003: // Partly cloudy
        return `02${dayNight}`;
      case 1006: // Cloudy
      case 1009: // Overcast
        return `03${dayNight}`;
      case 1030: // Mist
      case 1135: // Fog
      case 1147: // Freezing fog
        return `50${dayNight}`;
      case 1063: // Patchy rain possible
      case 1180: // Light rain
      case 1183: // Light rain
      case 1186: // Moderate rain at times
      case 1189: // Moderate rain
      case 1192: // Heavy rain at times
      case 1195: // Heavy rain
      case 1240: // Light rain shower
      case 1243: // Moderate or heavy rain shower
      case 1246: // Torrential rain shower
        return `10${dayNight}`;
      case 1066: // Patchy snow possible
      case 1210: // Patchy light snow
      case 1213: // Light snow
      case 1216: // Patchy moderate snow
      case 1219: // Moderate snow
      case 1222: // Patchy heavy snow
      case 1225: // Heavy snow
      case 1255: // Light snow showers
      case 1258: // Moderate or heavy snow showers
        return `13${dayNight}`;
      case 1087: // Thundery outbreaks possible
      case 1273: // Patchy light rain with thunder
      case 1276: // Moderate or heavy rain with thunder
      case 1279: // Patchy light snow with thunder
      case 1282: // Moderate or heavy snow with thunder
        return `11${dayNight}`;
      case 1150: // Patchy light drizzle
      case 1153: // Light drizzle
      case 1168: // Freezing drizzle
      case 1171: // Heavy freezing drizzle
        return `09${dayNight}`;
      default:
        return `01${dayNight}`;
    }
  }

  async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    const cacheKey = `current_${lat}_${lon}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    try {
      const response = await axios.get<WeatherAPIResponse>(
        `${BASE_URL}/current.json`,
        {
          params: {
            key: API_KEY,
            q: `${lat},${lon}`,
            aqi: 'no'
          }
        }
      );

      const data: WeatherData = {
        temperature: Math.round(response.data.current.temp_c),
        description: response.data.current.condition.text,
        icon: this.getIconCode(response.data.current.condition.code),
        humidity: response.data.current.humidity,
        windSpeed: Math.round(response.data.current.wind_kph / 3.6), // Convert km/h to m/s
        feelsLike: Math.round(response.data.current.feelslike_c),
        pressure: Math.round(response.data.current.pressure_mb),
        visibility: response.data.current.vis_km
      };

      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.error('Error fetching current weather:', error);
      throw new Error('Failed to fetch weather data');
    }
  }

  async getForecast(lat: number, lon: number): Promise<ForecastData[]> {
    const cacheKey = `forecast_${lat}_${lon}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    try {
      const response = await axios.get<WeatherAPIForecastResponse>(
        `${BASE_URL}/forecast.json`,
        {
          params: {
            key: API_KEY,
            q: `${lat},${lon}`,
            days: 5,
            aqi: 'no',
            alerts: 'no'
          }
        }
      );

      const forecast: ForecastData[] = response.data.forecast.forecastday.map(day => ({
        date: day.date,
        temperature: {
          min: Math.round(day.day.mintemp_c),
          max: Math.round(day.day.maxtemp_c)
        },
        description: day.day.condition.text,
        icon: this.getIconCode(day.day.condition.code),
        humidity: day.day.avghumidity,
        windSpeed: Math.round(day.day.maxwind_kph / 3.6) // Convert km/h to m/s
      }));

      this.cache.set(cacheKey, { data: forecast, timestamp: Date.now() });
      return forecast;
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw new Error('Failed to fetch forecast data');
    }
  }

  async searchLocation(query: string): Promise<any[]> {
    try {
      const response = await axios.get<WeatherAPISearchResponse[]>(
        `${BASE_URL}/search.json`,
        {
          params: {
            key: API_KEY,
            q: query
          }
        }
      );
      
      return response.data.map(location => ({
        name: location.name,
        region: location.region,
        country: location.country,
        lat: location.lat,
        lon: location.lon,
        state: location.region // For compatibility with existing code
      }));
    } catch (error) {
      console.error('Error searching location:', error);
      throw new Error('Failed to search locations');
    }
  }
}

export const weatherService = new WeatherService();