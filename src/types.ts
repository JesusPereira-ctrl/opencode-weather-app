export type Unidad = "C" | "F";

export interface City {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface Config {
  ciudades: City[];
  defaultKey: string | null;
  unidad: Unidad;
}

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface ForecastResponse {
  current?: {
    temperature_2m?: number;
  };
  daily?: {
    time?: string[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    weathercode?: number[];
    precipitation_probability_max?: Array<number | null>;
  };
}

export interface DailyForecast {
  fecha: string;
  max: number;
  min: number;
  codigo: number;
  probLluvia: number | null;
}
