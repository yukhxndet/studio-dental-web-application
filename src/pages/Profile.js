// src/pages/Profile.js

import React, { useEffect, useState } from "react";
import apiService from "../api";
import {
  BsPencil,
  BsX,
  BsCheck,
  BsEye,
  BsEyeSlash,
  BsKey,
  BsLock,
  BsArrowLeft,
  BsChevronBarLeft,
  BsChevronLeft,<-- ต้องเพิ่ม!
} from "react-icons/bs";

const statusMap = {
  1: { label: "ทันตแพทย์", color: "bg-blue-100 text-blue-800 border-blue-300" },
  2: {
    label: "เจ้าหน้าที่",
    color: "bg-orange-100 text-orange-800 border-orange-300",
  },
  5: {
    label: "ผู้ดูแลระบบ",
    color: "bg-purple-100 text-purple-800 border-purple-300",
  },
  0: {
    label: "ผู้ป่วย",
    color: "bg-green-100 text-green-800 border-green-300",
  },
};

function formatDateTH(dateString) {
  if (!dateString) return "-";
  const d = new Date(dateString);
  const months = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ย.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค.",
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`;
}
function calcAge(birthDay) {
  if (!birthDay) return "-";
  const b = new Date(birthDay);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (
    now.getMonth() < b.getMonth() ||
    (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  ) {
    age--;
  }
  return age;
}
const Profile = () => {
  const [user, setUser] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", tel: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

 โหลดข้อมูล user
  useEffect(() => {
    const fetchMyData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setUser(null);
          return;
        }
        const res = await apiService.post("/userdata", { token });
        setUser(res.data.user);
      } catch (err) {
        setUser(null);
      }
    };
    fetchMyData();
  }, []);

  const handleOpenEdit = () => {
    setEditForm({ name: user.name || "", tel: user.tel || "" });
    setEditOpen(true);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditForm({ name: "", tel: "" });
  };

  const handleEditChange = (e) =>
    setEditForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handlePasswordChange = (e) =>
    setPasswordForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const togglePasswordVisibility = (field) =>
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));

 ✅ ฟังก์ชันสำหรับอัปเดตข้อมูล
  const handleSaveEdit = async () => {
    if (!editForm.name.trim() || !editForm.tel.trim()) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await apiService.put(
        "/update-profile",
        { name: editForm.name, tel: editForm.tel },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(res.data.data);
      setEditOpen(false);
      alert("อัปเดตข้อมูลสำเร็จ");
    } catch (err) {
      if (err.response?.status === 401) {
        alert("กรุณาเข้าสู่ระบบใหม่");
        localStorage.removeItem("token");
        window.location.href = "/login";
      } else {
        alert("อัปเดตข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setLoading(false);
    }
  };

 ✅ ฟังก์ชันเปลี่ยนรหัสผ่าน
  const handleChangePassword = async () => {
    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("รหัสผ่านใหม่ไม่ตรงกัน");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      alert("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      await apiService.put(
        "/change-password",
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowPasswordForm(false);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      alert("เปลี่ยนรหัสผ่านสำเร็จ");
    } catch (err) {
      if (err.response?.status === 401) {
        alert("รหัสผ่านปัจจุบันไม่ถูกต้อง");
      } else {
        alert("เปลี่ยนรหัสผ่านไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setLoading(false);
    }
  };

 Loading state
  if (!user)
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500 font-body">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center">
          {/* ปุ่มย้อนกลับ */}
          <button
            onClick={() => window.history.back()}
            className="mr-3 text-gray-500 hover:text-blue-600 px-2 py-1"
            aria-label="ย้อนกลับ"
            title="ย้อนกลับ"
          >
            <BsChevronLeft className="inline w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-body">
              ข้อมูลโปรไฟล์
            </h1>
            <p className="text-gray-500 text-sm mt-1 font-body">
              จัดการข้อมูลส่วนตัวและการตั้งค่าบัญชี
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <div className="relative inline-block">
                  <img
                    src={user.profilePic || "/images/default-profile.png"}
                    alt="Profile"
                    className="w-24 h-24 object-cover rounded-full border-4 border-gray-100 shadow-sm mx-auto"
                  />
                  <span
                    className={`absolute bottom-0 right-0 px-2 py-1 font-body rounded-full border text-xs font-medium ${
                      statusMap[user.status]?.color ??
                      "bg-gray-100 text-gray-600 border-gray-300"
                    }`}
                  >
                    {statusMap[user.status]?.label ?? "ผู้ใช้ทั่วไป"}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mt-4 font-body">
                  {user.name || "ไม่ระบุชื่อ"}
                </h2>
                <p className="text-gray-500 text-sm font-body mt-1">
                  {user.email || "ไม่ระบุอีเมล"}
                </p>
                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleOpenEdit}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-body"
                  >
                    <BsPencil className="text-sm" />
                    แก้ไขข้อมูล
                  </button>
                  <button
                    onClick={() => setShowPasswordForm(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-body"
                  >
                    <BsLock className="text-sm" />
                    เปลี่ยนรหัสผ่าน
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Information Cards */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 font-body">
                ข้อมูลพื้นฐาน
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    ชื่อ - นามสกุล
                  </label>
                  <p className="text-gray-900 font-body">{user.name || "-"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    เบอร์โทรศัพท์
                  </label>
                  <p className="text-gray-900 font-body">{user.tel || "-"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    วันเกิด
                  </label>
                  <p className="text-gray-900 font-body">
                    {user.birthDay ? formatDateTH(user.birthDay) : "-"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    อายุ
                  </label>
                  <p className="text-gray-900 font-body">
                    {user.birthDay ? `${calcAge(user.birthDay)} ปี` : "-"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    เพศ
                  </label>
                  <p className="text-gray-900 font-body">
                    {user.gender || "-"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    สถานะ
                  </label>
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-sm font-body font-medium ${
                      statusMap[user.status]?.color ??
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {statusMap[user.status]?.label ?? "ผู้ใช้ทั่วไป"}
                  </span>
                </div>
              </div>
            </div>
            {/* Account Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 font-body">
                ข้อมูลบัญชี
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    วันที่สมัครสมาชิก
                  </label>
                  <p className="text-gray-900 font-body">
                    {user.createdAt ? formatDateTH(user.createdAt) : "-"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 font-body">
                    อัปเดตล่าสุด
                  </label>
                  <p className="text-gray-900 font-body">
                    {user.updatedAt ? formatDateTH(user.updatedAt) : "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 font-body">
                  แก้ไขข้อมูลส่วนตัว
                </h3>
                <button
                  onClick={handleCloseEdit}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <BsX className="text-xl" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  ชื่อ - นามสกุล
                </label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body"
                  placeholder="กรอกชื่อ - นามสกุล"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  เบอร์โทรศัพท์
                </label>
                <input
                  type="tel"
                  name="tel"
                  value={editForm.tel}
                  onChange={handleEditChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body"
                  placeholder="กรอกเบอร์โทรศัพท์"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={handleCloseEdit}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-body"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <BsCheck className="text-lg" />
                    <span>บันทึก</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 font-body">
                  เปลี่ยนรหัสผ่าน
                </h3>
                <button
                  onClick={() => setShowPasswordForm(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <BsX className="text-xl" />
                </button>
              </div>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  รหัสผ่านปัจจุบัน
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body"
                    placeholder="กรอกรหัสผ่านปัจจุบัน"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("current")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.current ? <BsEyeSlash /> : <BsEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  รหัสผ่านใหม่
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body"
                    placeholder="กรอกรหัสผ่านใหม่"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("new")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.new ? <BsEyeSlash /> : <BsEye />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body"
                    placeholder="ยืนยันรหัสผ่านใหม่"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility("confirm")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.confirm ? <BsEyeSlash /> : <BsEye />}
                  </button>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowPasswordForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleChangePassword}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-body"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>กำลังเปลี่ยน...</span>
                  </>
                ) : (
                  <>
                    <BsCheck className="text-lg" />
                    <span>เปลี่ยนรหัสผ่าน</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
