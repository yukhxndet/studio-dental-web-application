import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
 1. ตรวจสอบว่ามี token ใน localStorage หรือไม่
  const token = localStorage.getItem("token");

 2. ถ้ามี token ให้แสดงหน้าที่ต้องการ (ผ่าน <Outlet />)
    ถ้าไม่มี ให้ส่งกลับไปหน้า Login (ผ่าน <Navigate to="/" />)
  return token ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
