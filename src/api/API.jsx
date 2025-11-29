import axios from 'axios';

export const FAQS = axios.create({
  baseURL: 'https://faq-crud.onrender.com/api',
});
export const LOGIN = axios.create({
  baseURL: 'https://dummyjson.com',
});
LOGIN.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
