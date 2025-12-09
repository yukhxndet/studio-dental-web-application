// src/hooks/useAuth.js
import { useState, useEffect } from "react";
import apiService from "../api";
import { jwtDecode } from "jwt-decode";

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const decoded = jwtDecode(token);
          console.log("Decoded Token:", decoded);เก็บไว้ดูได้ครับ มีประโยชน์

         ✅✅✅ เปลี่ยนจาก decoded.id เป็น decoded.userId ✅✅✅
          const userId = decoded.userId;

          if (userId) {
            const response = await apiService.get(`/api/user/${userId}`);
            console.log("Fetched User Data:", response.data);เพิ่ม Log เพื่อดูข้อมูลที่ได้จาก API
            setUser(response.data);
          } else {
            console.error(
              "User ID (userId) not found in token payload:",
              decoded
            );
            setUser(null);
          }
        } catch (error) {
          console.error("Failed to fetch user or decode token", error);
          localStorage.removeItem("token");
          setUser(null);
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, []);

  return { user, loading };
};

export default useAuth;
