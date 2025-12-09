import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";<-- มันจะเรียกใช้ useAuth ของคุณตรงนี้

const RoleBasedRoute = ({ allowedRoles }) => {
 1. useAuth ถูกเรียก และจะเริ่มกระบวนการ fetch user
  const { user, loading } = useAuth();

 2. ระหว่างที่ useAuth กำลัง fetch ข้อมูล (loading === true), เราจะแสดงผลหน้า loading
  if (loading) {
    return;
  }

 3. เมื่อ fetch เสร็จแล้วแต่ไม่มี user (token ผิด, หมดอายุ) จะถูกส่งกลับไปหน้า Login
  if (!user) {
    return <Navigate to="/" replace />;
  }

 4. ✅ จุดสำคัญ: ระบบจะใช้ user.status ที่ได้มาจาก API มาตรวจสอบกับ allowedRoles
    สมมติ API คืนค่า { ..., status: 5 }, และ allowedRoles คือ [5] -> true
    สมมติ API คืนค่า { ..., status: 2 }, และ allowedRoles คือ [5] -> false
  const hasPermission = allowedRoles.includes(user.status);

 5. ถ้ามีสิทธิ์ (hasPermission === true) ก็แสดงหน้า Component นั้นๆ ผ่าน <Outlet />
    ถ้าไม่มีสิทธิ์ จะถูกส่งกลับไปที่หน้า /dashboard
  return hasPermission ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export default RoleBasedRoute;
