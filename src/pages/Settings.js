// src/pages/Settings.js

import React, { useState } from "react";
import apiService from "../api";
import {
  BsEye,
  BsEyeSlash,
  BsArrowLeft,
  BsCheck,
  BsMoon,
  BsSun,
  BsLock,
} from "react-icons/bs";

export default function Settings() {
 เปลี่ยนรหัสผ่าน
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
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

 ตัวอย่าง state dark mode (ถ้าใช้ Context จริงควรโยกไป context)
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const handlePasswordChange = (e) =>
    setPasswordForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const togglePasswordVisibility = (field) =>
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
   Validate
    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setError("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("รหัสผ่านใหม่ไม่ตรงกัน");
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccess("เปลี่ยนรหัสผ่านสำเร็จ");
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
      }
    } finally {
      setLoading(false);
    }
  };

 ตัวอย่าง toggle dark mode
  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-boxdark shadow-sm border-b px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center">
          <button
            onClick={() => window.history.back()}
            className="mr-3 text-gray-500 hover:text-blue-700 px-2 py-1 rounded"
            aria-label="ย้อนกลับ"
            title="ย้อนกลับ"
          >
            <BsArrowLeft className="inline w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-body">
              ตั้งค่าบัญชี
            </h1>
            <p className="text-gray-500 text-sm mt-1 font-body dark:text-gray-200">
              จัดการความปลอดภัยและการตั้งค่าของบัญชีผู้ใช้
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-0 py-8 space-y-8">
        {/* Security Section */}
        <section className="bg-white dark:bg-boxdark shadow-sm border border-gray-200 dark:border-none rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <BsLock className="text-blue-500" size={20} />
            <h2 className="text-lg font-semibold font-body text-gray-900 dark:text-white">
              ความปลอดภัยของบัญชี
            </h2>
          </div>
          <form
            className="space-y-4"
            onSubmit={handleChangePassword}
            autoComplete="off"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2 font-body">
                รหัสผ่านปัจจุบัน
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  placeholder="กรอกรหัสผ่านปัจจุบัน"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("current")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPasswords.current ? <BsEyeSlash /> : <BsEye />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2 font-body">
                รหัสผ่านใหม่
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  placeholder="กรอกรหัสผ่านใหม่"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("new")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPasswords.new ? <BsEyeSlash /> : <BsEye />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2 font-body">
                ยืนยันรหัสผ่านใหม่
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-body bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  placeholder="ยืนยันรหัสผ่านใหม่"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirm")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPasswords.confirm ? <BsEyeSlash /> : <BsEye />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-red-600 font-body text-sm">{error}</div>
            )}
            {success && (
              <div className="text-green-600 font-body text-sm">
                <BsCheck className="inline mr-1" />
                {success}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 font-body flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-b-2 border-white rounded-full mr-2 inline-block"></span>
                    กำลังเปลี่ยน...
                  </>
                ) : (
                  <>
                    <BsCheck className="text-lg" />
                    เปลี่ยนรหัสผ่าน
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* เพิ่ม future settings/tips ได้ที่นี่ */}
      </div>
    </div>
  );
}
