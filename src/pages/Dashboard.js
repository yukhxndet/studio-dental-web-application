// ✅ โค้ดที่แก้ไขแล้ว

import React from "react";
import useAuth from "../hooks/useAuth";
import AdminDashboard from "./AdminDashboard";
import DentistDashboard from "./DentistDashboard";
import StaffDashboard from "./StaffDashboard"; // 👈 ให้ใช้ StaffDashboard แทน Dashboard เดิม

// Dashboard.js จะทำหน้าที่เป็นแค่ตัวสลับ Component เท่านั้น
const Dashboard = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    // อาจจะ redirect หรือแสดงข้อความก็ได้
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            ไม่พบข้อมูลผู้ใช้
          </h2>
          <p className="text-gray-600">กรุณาเข้าสู่ระบบใหม่อีกครั้ง</p>
        </div>
      </div>
    );
  }

  const userStatus = parseInt(user.status, 10);

  switch (userStatus) {
    case 5: // Admin
      return <AdminDashboard />;
    case 1: // Dentist
      return <DentistDashboard />;
    case 2: // Staff (สถานะอื่นๆ)
    default:
      // ให้ใช้ component ของ Staff ที่มี Logic ทั้งหมดอยู่
      return <StaffDashboard />;
  }
};

export default Dashboard;
