import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // ✅ your backend
});

// Users
export const register = (data) => API.post("/api/users/register", data);
export const login = (data) => API.post("/api/users/login", data);

// Admins
export const adminRegister = (data) => API.post("/api/admins/register", data);
export const adminLogin = (data) => API.post("/api/admins/login", data);
