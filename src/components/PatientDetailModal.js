import React, { useState } from "react";👈 1. Import useState
import {
  BsX,
  BsPerson,
  BsPhone,
  BsEnvelope,
  BsFileText,
  BsHeart,
  BsClipboardData,
  BsCalendar,
  BsPencil,
  BsChevronDown,👈 2. Import ไอคอนที่ต้องใช้เพิ่ม
  BsChevronUp,
  BsTrash,
} from "react-icons/bs";
import useAuth from "../hooks/useAuth";
import { toast } from "react-toastify";
import apiService from "../api";
import ConfirmationModal from "./ConfirmationModal";

export default function PatientDetailModal({
  isOpen,
  isVisible,
  patient,
  treatments,
  isEditMode,
  setIsEditMode,
  handleEdit,
  handleClose,***
  patientData,
  handleChange,
  handleSave,
  loading,
  handleCreateAppointmentClick,
  formatThaiDate,
  calculateAge,
  getStatusBadge,
  hideEditButton = false,default = false ปุ่มจะแสดง
  hideActions = false,✅ 1. รับ prop 'hideActions' เข้ามา
}) {
  const { user } = useAuth();👈 เรียกใช้ useAuth

  const [showAllAppointments, setShowAllAppointments] = useState(false);
 ✅ เพิ่ม state สำหรับพฤติกรรม
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);👈✅ 2. เพิ่ม state สำหรับเปิด/ปิด modal ยืนยัน

 ✅ 3. ย้ายเงื่อนไข return มาไว้ตรงนี้
  if (!isOpen || !patient) {
    return null;หรือจะ return <></> เพื่อให้ transition ทำงานได้สวยขึ้นก็ได้
  }

 ... (ถอดรหัส code ดูง่ายขึ้น: ตัด helper/ฟังก์ชันภายใน ออกไปแล้วรับจาก props แทน)
  const toggleShowAllAppointments = () => {
    setShowAllAppointments((prev) => !prev);
  };

  if (!isOpen || !patient) return null;

  const displayedAppointments = showAllAppointments
    ? patient.appointments?.sort(
        (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
      )ถ้าแสดงทั้งหมด ให้เรียงลำดับใหม่ล่าสุดก่อน
    : patient.appointments
        ?.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))
        .slice(0, 5);แสดง 5 รายการล่าสุด

  const handleDeletePatient = async () => {
    try {
      await apiService.delete(`/api/user/${patient._id}`);
      toast.success("ลบผู้ป่วยสำเร็จ");
      setIsConfirmModalOpen(false);ปิด modal ยืนยัน
      handleClose();ปิด Modal รายละเอียด

     ใช้ timeout เพื่อให้ UI อัปเดตก่อน จากนั้นควรเรียก fetchData จาก Parent Component
     แต่เนื่องจาก Modal นี้ไม่มีฟังก์ชัน fetchData เราจึงต้อง reload หน้าไปก่อน
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "ไม่สามารถลบผู้ป่วยได้";
      toast.error(errorMessage);
      setIsConfirmModalOpen(false);
    }
  };

  return (
    <>
      <div
        className={`
        fixed inset-0 flex items-center justify-center z-9999 p-4
        transition-opacity duration-300 ease-in-out
        ${
          isVisible
            ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
            : "opacity-0"
        }
      `}
      >
        <div
          className={`
          bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden
          transition-all duration-300 ease-in-out
          ${isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}
        `}
        >
          {/* ✅ Enhanced Modal Header */}
          <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-8 flex justify-between items-center rounded-t-3xl">
            <div className="flex items-center">
              <div className="relative">
                <img
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl mr-6"
                  src={patient.profilePic || "/images/default-profile.png"}
                  alt={patient.name}
                />
              </div>
              <div>
                <div className="flex items-center mt-2 space-x-4">
                  <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-body">
                    ID: {patient._id?.slice(-6) || "N/A"}
                  </span>
                  <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-body">
                    {patient.status === "0" ? "ผู้ป่วย" : "สถานะอื่น"}
                  </span>
                </div>
                <h3 className="text-3xl font-bold font-body mb-1">
                  {patient.name}
                </h3>
                <p className="text-blue-100 font-body text-lg">
                  อายุ {calculateAge(patient.birthDay)} ปี ,{patient.tel}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
            >
              <BsX className="text-3xl" />
            </button>
          </div>

          {/* ✅ Modal Content with hidden scrollbar */}
          <div
            className="overflow-y-auto max-h-[calc(95vh-200px)]"
            style={{
              scrollbarWidth: "none",Firefox
              msOverflowStyle: "none",IE/Edge
            }}
          >
            <style jsx>{`
              div::-webkit-scrollbar {
                display: none; /* Chrome, Safari, Opera */
              }
            `}</style>

            <div className="p-8 mb-15">
              {!isEditMode ? (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  {/* ✅ Main Patient Information */}
                  <div className="xl:col-span-2 space-y-8">
                    {/* Basic Information */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-blue-500 p-3 rounded-xl mr-4">
                          <BsPerson className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ข้อมูลส่วนตัว
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            วันเกิด
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {formatThaiDate(patient.birthDay)}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            อายุ
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {calculateAge(patient.birthDay)} ปี
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            เพศ
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {patient.gender}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            วิธีการสมัคร
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {patient.signupMethod === "manual"
                              ? "สมัครด้วยตนเอง"
                              : patient.signupMethod === "google"
                              ? "Google"
                              : patient.signupMethod || "ไม่ระบุ"}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            วันที่สมัคร
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {formatThaiDate(patient.createdAt)}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            อัปเดตล่าสุด
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {formatThaiDate(patient.updatedAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-green-500 p-3 rounded-xl mr-4">
                          <BsPhone className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ข้อมูลติดต่อ
                        </h4>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center bg-white p-4 rounded-xl shadow-sm">
                          <BsPhone className="text-green-500 mr-4 text-xl" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-500 font-body">
                              เบอร์โทรศัพท์
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {patient.tel}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center bg-white p-4 rounded-xl shadow-sm">
                          <BsEnvelope className="text-green-500 mr-4 text-xl" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-500 font-body">
                              อีเมล
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {patient.email || "ไม่ระบุ"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ✅ Referral System Information */}
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-purple-500 p-3 rounded-xl mr-4">
                          <BsFileText className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ระบบแนะนำเพื่อน
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            รหัสแนะนำ
                          </p>
                          <p className="text-lg font-semibold text-purple-600 font-body">
                            {patient.referralCode || "ไม่มี"}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            โบนัสแนะนำ
                          </p>
                          <p className="text-lg font-semibold text-green-600 font-body">
                            ฿{patient.referralBonus || 0}
                          </p>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            สถานะรางวัล
                          </p>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-body ${
                              patient.isReferralRewardClaimed
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {patient.isReferralRewardClaimed
                              ? "รับแล้ว"
                              : "ยังไม่รับ"}
                          </span>
                        </div>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                          <p className="text-sm text-gray-500 font-body mb-1">
                            แนะนำโดย
                          </p>
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {patient.referredBy || "ไม่มี"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ✅ Treatment Plans */}
                    {patient.treatmentPlans &&
                      patient.treatmentPlans.length > 0 && (
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 shadow-sm">
                          <div className="flex items-center mb-6">
                            <div className="bg-orange-500 p-3 rounded-xl mr-4">
                              <BsHeart className="text-white text-xl" />
                            </div>
                            <h4 className="text-2xl font-bold text-gray-800 font-body">
                              แผนการรักษา
                            </h4>
                          </div>
                          <div className="space-y-4">
                            {patient.treatmentPlans.map((plan, index) => (
                              <div
                                key={index}
                                className="bg-white p-4 rounded-xl shadow-sm"
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <h5 className="text-lg font-semibold text-gray-800 font-body">
                                      {plan.type}
                                    </h5>
                                    <p className="text-sm text-gray-500 font-body">
                                      เริ่ม: {formatThaiDate(plan.startDate)}
                                    </p>
                                  </div>
                                  <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-body">
                                    กำลังรักษา
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                  <div>
                                    <p className="text-sm text-gray-500 font-body">
                                      ยอดคงเหลือ
                                    </p>
                                    <p className="text-lg font-semibold text-red-600 font-body">
                                      ฿
                                      {plan.remainingBalance?.toLocaleString() ||
                                        0}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-gray-500 font-body">
                                      หมายเหตุ
                                    </p>
                                    <p className="text-sm text-gray-800 font-body">
                                      {plan.notes || "ไม่มีหมายเหตุ"}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* ✅ Right Sidebar */}
                  <div className="space-y-6">
                    {/* Action Buttons */}
                    {/* Action Buttons */}

                    {!hideActions && (
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 shadow-sm">
                        <h4 className="text-lg font-bold text-gray-800 mb-4 font-body">
                          การดำเนินการ
                        </h4>
                        <div className="space-y-3">
                          {/* ปุ่มแก้ไขข้อมูล */}
                          {user?.status !== "1" && (ซ่อนจากทันตแพทย์อยู่แล้ว แต่ใส่ไว้เผื่อกรณีอื่น
                            <button
                              onClick={handleEdit}
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsPencil className="text-lg" />
                              <span className="font-semibold font-body">
                                แก้ไขข้อมูล
                              </span>
                            </button>
                          )}

                          {/* ปุ่มสร้างนัดหมาย */}
                          {user?.status !== "1" && (
                            <button
                              onClick={() =>
                                handleCreateAppointmentClick(patient)
                              }
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsCalendar className="text-lg" />
                              <span className="font-semibold font-body">
                                สร้างนัดหมาย
                              </span>
                            </button>
                          )}

                          {/* ปุ่มลบผู้ป่วย (สำหรับ Admin) */}
                          {user?.status == 5 && (
                            <button
                              onClick={() => setIsConfirmModalOpen(true)}👈✅ 5. เปลี่ยน onClick ให้เปิด modal ยืนยัน
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsTrash className="text-lg" />
                              <span className="font-semibold font-body">
                                ลบผู้ป่วย
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    <ConfirmationModal
                      isOpen={isConfirmModalOpen}
                      onClose={() => setIsConfirmModalOpen(false)}
                      onConfirm={handleDeletePatient}
                      title="ยืนยันการลบข้อมูล"
                      message={`คุณแน่ใจหรือไม่ว่าต้องการลบผู้ป่วย "${patient?.name}" ออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้`}
                      confirmText="ยืนยันการลบ"
                      confirmColor="red"
                    />
                    {/* ✅ Stats Card with Real Data */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                      <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                        <BsClipboardData className="mr-3 text-blue-600" />
                        สถิติการนัดหมาย
                      </h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            การนัดหมายทั้งหมด
                          </span>
                          <span className="text-2xl font-bold text-blue-600 font-body">
                            {patient.totalAppointments || 0}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            นัดหมายที่กำลังจะมาถึง
                          </span>
                          <span className="text-2xl font-bold text-green-600 font-body">
                            {patient.upcomingAppointments || 0}
                          </span>
                        </div>
                        <div className="p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            การนัดหมายล่าสุด
                          </span>
                          <p className="text-sm font-semibold text-gray-800 font-body mt-1">
                            {patient.latestAppointmentDate
                              ? formatThaiDate(patient.latestAppointmentDate)
                              : "ไม่มีการนัดหมาย"}
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* Recent Appointments */}
                    <div className="bg-gradient-to-br n from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-xl font-bold text-gray-800 font-body flex items-center">
                          <BsCalendar className="mr-3 text-orange-600" />
                          ประวัติการนัดหมาย
                        </h4>
                        {/* 👈 6. เพิ่มปุ่ม "ดูทั้งหมด" / "ดูน้อยลง" */}
                        {patient.appointments &&
                          patient.appointments.length > 5 && (
                            <button
                              onClick={toggleShowAllAppointments}
                              className="flex font-body items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                            >
                              {showAllAppointments ? (
                                <>
                                  <span>ดูน้อยลง</span>
                                  <BsChevronUp />
                                </>
                              ) : (
                                <>
                                  <span>
                                    ดูทั้งหมด ({patient.appointments.length})
                                  </span>
                                  <BsChevronDown />
                                </>
                              )}
                            </button>
                          )}
                      </div>
                      <div
                        className="space-y-3 max-h-[400px] overflow-y-auto pr-2"
                        style={{
                          scrollbarWidth: "thin",
                          scrollbarColor: "#a8a8a8 #f1f1f1",
                        }}
                      >
                        <style jsx>{`
                          div::-webkit-scrollbar {
                            width: 6px;
                          }
                          div::-webkit-scrollbar-track {
                            background: #f1f1f1;
                            border-radius: 3px;
                          }
                          div::-webkit-scrollbar-thumb {
                            background: #c1c1c1;
                            border-radius: 3px;
                          }
                          div::-webkit-scrollbar-thumb:hover {
                            background: #a8a8a8;
                          }
                        `}</style>
                        {/* 👈 7. ใช้ displayedAppointments ในการ map */}
                        {displayedAppointments &&
                        displayedAppointments.length > 0 ? (
                          displayedAppointments.map((appointment, index) => (
                            <div
                              key={appointment._id || index}ใช้ _id ถ้ามี
                              className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                            >
                              <div className="flex justify-between font-body items-start mb-2">
                                <div className="flex-1">
                                  <p className="text-sm font-semibold text-gray-800 font-body">
                                    {treatments.find(
                                      (t) => t._id === appointment.treatmentID
                                    )?.name || "ไม่ระบุ"}
                                  </p>
                                  <p className="text-xs text-gray-500 font-body mt-1">
                                    {formatThaiDate(appointment.dateTime)}
                                  </p>
                                </div>
                                {getStatusBadge(appointment.status)}
                              </div>
                              <div className="flex justify-between items-center">
                                <p className="text-sm font-semibold text-green-600 font-body">
                                  ฿
                                  {appointment.totalPrice?.toLocaleString() ||
                                    "0"}
                                </p>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                            <BsCalendar className="mx-auto text-4xl text-gray-300 mb-3" />
                            <p className="text-gray-500 font-body">
                              ไม่มีการนัดหมาย
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
               ✅ Enhanced Edit Mode
                <div className="space-y-8">
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-xl p-6 mb-8">
                    <div className="flex items-center">
                      <BsPencil className="text-yellow-600 mr-3 text-xl" />
                      <div>
                        <h3 className="text-xl font-bold text-yellow-800 font-body">
                          โหมดแก้ไขข้อมูล
                        </h3>
                        <p className="text-yellow-700 font-body mt-1">
                          กรุณาแก้ไขข้อมูลที่ต้องการเปลี่ยนแปลง
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Basic Information */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                      <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                        <BsPerson className="mr-3 text-blue-600" />
                        ข้อมูลพื้นฐาน
                      </h4>

                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                            ชื่อผู้ป่วย *
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={patientData.name}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                            placeholder="กรอกชื่อผู้ป่วย"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                            วันเกิด *
                          </label>
                          <input
                            type="date"
                            name="birthDay"
                            value={
                              patientData.birthDay
                                ? patientData.birthDay.split("T")[0]
                                : ""
                            }
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                            เพศ *
                          </label>
                          <select
                            name="gender"
                            value={patientData.gender}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                          >
                            <option value="เพศชาย">เพศชาย</option>
                            <option value="เพศหญิง">เพศหญิง</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                      <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                        <BsPhone className="mr-3 text-green-600" />
                        ข้อมูลติดต่อ
                      </h4>

                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                            เบอร์โทรศัพท์ *
                          </label>
                          <input
                            type="tel"
                            name="tel"
                            value={patientData.tel}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                            placeholder="เช่น 081-234-5678"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                            อีเมล
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={patientData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                            placeholder="patient@email.com"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ✅ Enhanced Modal Footer */}
          <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
            {isEditMode ? (
              <>
                <button
                  onClick={() => setIsEditMode(false)}
                  className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 font-semibold font-body"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg font-body"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span className="font-semibold">กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <BsClipboardData className="text-lg" />
                      <span className="font-semibold">บันทึกการแก้ไข</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg font-semibold font-body"
              >
                ปิด
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
