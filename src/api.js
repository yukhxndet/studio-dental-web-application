// UPDATED src/api.js
import axios from "axios";
import { getCurrentStaffId } from "./utils/getCurrentStaffId";

const staffID = getCurrentStaffId();

const apiService = axios.create({
  baseURL: "http://localhost:5001",
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ เพิ่ม request interceptor เพื่อส่ง token ใน header อัตโนมัติ
apiService.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ เพิ่ม response interceptor เพื่อจัดการ token หมดอายุ
apiService.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ฟังก์ชันดึงการแจ้งเตือน
export const fetchNotifications = async () => {
  return apiService.get("/api/notifications/staff");
};

// เพิ่ม API endpoint สำหรับ search
export const searchPatients = (query) => {
  return apiService.get(`/api/search/patients?q=${encodeURIComponent(query)}`);
};

export const searchDentists = (query) => {
  return apiService.get(`/api/search/dentists?q=${encodeURIComponent(query)}`);
};

export const searchAll = (query) => {
  return apiService.get(`/api/search/all?q=${encodeURIComponent(query)}`);
};

// API สำหรับดึงรายละเอียดผู้ป่วย
export const getPatientDetails = async (patientId) => {
  try {
    const response = await apiService.get(`/api/patient/${patientId}/details`);
    return response;
  } catch (error) {
    console.error("Error in getPatientDetails:", error);
    throw error;
  }
};

// API สำหรับดึงรายละเอียดทันตแพทย์
export const getDentistDetails = async (dentistId) => {
  try {
    const response = await apiService.get(`/api/dentist/${dentistId}/details`);
    return response;
  } catch (error) {
    console.error("Error in getDentistDetails:", error);
    throw error;
  }
};

export default apiService;
