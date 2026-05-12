export const API_BASE_URL = 'http://localhost:3000/api'|| 'http://10.160.30.221:3000/api'

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'skyway_token',
  THEME: 'skyway_theme',
  USER_DATA: 'skyway_user',
};

export const UserRole = {
  USER: 'passenger',
  ADMIN: 'admin',
};

export const FLIGHT_CLASSES = [
  { label: 'Economy', value: 'economy' },
  { label: 'Business', value: 'business' },
  { label: 'First Class', value: 'first' },
];

export const MOCK_CITIES = [
  'London', 'New York', 'Tokyo', 'Paris', 'Dubai', 'Singapore', 'Berlin', 'Sydney', 'Toronto', 'Mumbai'
];
