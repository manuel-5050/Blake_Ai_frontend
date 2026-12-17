// Settings read from the frontend .env file. Vite only exposes names that start with VITE_.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'
