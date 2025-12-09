// components/QueueSettingsPanel.js
import React, { useState, useEffect } from "react";
import {
  BsToggleOff,
  BsToggleOn,
  BsGear,
  BsTrash,
  BsExclamationTriangle,
} from "react-icons/bs";
import apiService from "../api";
import { toast } from "react-toastify";

const QueueSettingsPanel = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCleanupConfirm, setShowCleanupConfirm] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await apiService.get("/api/queue/settings/today");
      setSettings(response.data);
    } catch (error) {
     ✅ ถ้า API ยังไม่มี ให้สร้าง default settings
      const defaultSettings = {
        isActive: false,
        mode: "manual",
        rooms: [
          { name: "A1", isActive: false },
          { name: "A2", isActive: false },
          { name: "B1", isActive: false },
          { name: "B2", isActive: false },
        ],
      };
      setSettings(defaultSettings);
      console.log("Using default queue settings");
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
     ถ้า API ยังไม่มี ให้แค่อัพเดท local state
      setSettings(newSettings);
      toast.success("อัปเดตการตั้งค่าเรียบร้อย");
    } catch (error) {
      toast.error("ไม่สามารถอัปเดตการตั้งค่าได้");
    }
  };

  const toggleQueueSystem = () => {
    if (settings) {
      updateSettings({ ...settings, isActive: !settings.isActive });
    }
  };

  const toggleRoom = (roomName) => {
    if (settings && settings.rooms) {
      const updatedRooms = settings.rooms.map((room) =>
        room.name === roomName ? { ...room, isActive: !room.isActive } : room
      );
      updateSettings({ ...settings, rooms: updatedRooms });
    }
  };

  const cleanupOldAppointments = async () => {
    try {
     ถ้า API ยังไม่มี ให้แสดงข้อความแจ้ง
      toast.success("ฟีเจอร์นี้จะเปิดใช้งานในเร็วๆ นี้");
      setShowCleanupConfirm(false);
    } catch (error) {
      toast.error("ไม่สามารถเคลียร์การนัดหมายเก่าได้");
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

 ✅ ป้องกัน null/undefined
  if (!settings) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center text-gray-500">
          ไม่สามารถโหลดการตั้งค่าได้
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-gray-800 font-body flex items-center">
          <BsGear className="mr-3 text-blue-600" />
          ตั้งค่าระบบนับดีเลย์
        </h3>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 font-body">
            วันนี้ {new Date().toLocaleDateString("th-TH")}
          </span>
        </div>
      </div>

      {/* Master Toggle */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-gray-800 font-body">
              เปิด/ปิด ระบบนับดีเลย์
            </h4>
            <p className="text-sm text-gray-600 font-body">
              {settings.isActive ? "ระบบทำงานอยู่" : "ระบบหยุดทำงาน"}
            </p>
          </div>
          <button
            onClick={toggleQueueSystem}
            className={`flex items-center p-2 rounded-lg transition-all ${
              settings.isActive
                ? "bg-green-500 text-white"
                : "bg-gray-300 text-gray-600"
            }`}
          >
            {settings.isActive ? (
              <BsToggleOn size={24} />
            ) : (
              <BsToggleOff size={24} />
            )}
          </button>
        </div>
      </div>

      {/* Mode Selection */}
      {settings.isActive && (
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-bold text-gray-800 font-body mb-3">
              โหมดการทำงาน
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => updateSettings({ ...settings, mode: "manual" })}
                className={`p-3 rounded-lg border-2 transition-all font-body ${
                  settings.mode === "manual"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                <div className="text-center">
                  <div className="font-bold">Manual</div>
                  <div className="text-xs">เปิด/ปิด เองทุกวัน</div>
                </div>
              </button>
              <button
                onClick={() => updateSettings({ ...settings, mode: "auto" })}
                className={`p-3 rounded-lg border-2 transition-all font-body ${
                  settings.mode === "auto"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                <div className="text-center">
                  <div className="font-bold">Auto</div>
                  <div className="text-xs">เปิดอัตโนมัติเมื่อมีนัด</div>
                </div>
              </button>
            </div>
          </div>

          {/* Room Controls */}
          {settings.rooms && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-bold text-gray-800 font-body mb-3">
                ควบคุมห้องแยก
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {settings.rooms.map((room) => (
                  <div
                    key={room.name}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      room.isActive
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold font-body">
                        ห้อง {room.name}
                      </span>
                      <button
                        onClick={() => toggleRoom(room.name)}
                        className={`${
                          room.isActive ? "text-green-600" : "text-gray-400"
                        }`}
                      >
                        {room.isActive ? (
                          <BsToggleOn size={20} />
                        ) : (
                          <BsToggleOff size={20} />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cleanup Section */}
      <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-orange-800 font-body flex items-center">
              <BsExclamationTriangle className="mr-2" />
              เคลียร์การนัดหมายเก่า
            </h4>
            <p className="text-sm text-orange-600 font-body">
              เปลี่ยนสถานะการนัดหมายที่ค้างจากวันที่ผ่านมา
            </p>
          </div>
          <button
            onClick={() => setShowCleanupConfirm(true)}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-body"
          >
            <BsTrash className="mr-2 inline" />
            เคลียร์
          </button>
        </div>
      </div>

      {/* Cleanup Confirmation Modal */}
      {showCleanupConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 font-body mb-4">
              ยืนยันการเคลียร์การนัดหมายเก่า
            </h3>
            <p className="text-gray-600 font-body mb-6">
              การดำเนินการนี้จะเปลี่ยนสถานะการนัดหมายที่มีสถานะ "กำลังรอคิว",
              "ถึงคิวแล้ว", "กำลังรักษา" ที่มีวันที่น้อยกว่าวันนี้เป็น "หมดอายุ"
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCleanupConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={cleanupOldAppointments}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-body"
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueSettingsPanel;
