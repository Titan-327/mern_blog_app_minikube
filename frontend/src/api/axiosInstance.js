import axios from 'axios';

// 1. Define your Minikube Tunnel URL here
// In the future, you can move this to a .env file (VITE_API_URL)
const BASE_URL = "http://127.0.0.1:51234";

const API = axios.create({
  baseURL: BASE_URL,
});

// 2. Add an Interceptor to automatically attach the JWT Token
// This saves you from writing headers: { Authorization: ... } in every file!
API.interceptors.request.use((req) => {
  const savedUser = localStorage.getItem('userInfo');
  if (savedUser) {
    const { token } = JSON.parse(savedUser);
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// 3. Export both the instance and the BASE_URL (useful for image pathing)
export { BASE_URL };
export default API;