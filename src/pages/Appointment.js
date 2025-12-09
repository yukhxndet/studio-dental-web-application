import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import apiService from "../api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AnimatedStatCard from "../components/AnimatedStatCard";
import {
  BsPlus,
  BsFillPersonFill,
  BsFillPeopleFill,
  BsFileText,
  BsCalendar2X,
  BsX,
  BsSearch,
  BsFilter,
  BsCalendar,
  BsClock,
  BsPhone,
  BsEnvelope,
  BsPerson,
  BsChevronDown,
  BsCurrencyDollar,
} from "react-icons/bs";
import PatientDetailModal from "../components/PatientDetailModal";
import { PiTooth } from "react-icons/pi";
import ConfirmationModal from "../components/ConfirmationModal";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th";
import { getCurrentStaffId } from "../utils/getCurrentStaffId";
import { FixedSizeList as List } from "react-window";👈 เพิ่ม import นี้

const staffID = getCurrentStaffId();

moment.locale("th");
const localizer = momentLocalizer(moment);

// ✅ เพิ่ม dentist colors
const dentistColors = [
  "#6DD0EF",
  "#B68EE1",
  "#9AE3D2",
  "#A3BAE7",
  "#E1CC7E",
  "#E69090",
];

const Appointment = () => {
  const [isClosing, setIsClosing] = useState(false);

  const [allDentists, setAllDentists] = useState([]);
  const [dentists, setDentists] = useState([]);

  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("ยังไม่อนุมัติ");
  const [treatmentNames, setTreatmentNames] = useState({});
  const [userNames, setUserNames] = useState({});
  const [userImages, setUserImages] = useState({});
  const [userPhoneNumbers, setUserPhoneNumbers] = useState({});
  const [dentistNames, setDentistNames] = useState({});
  const [todayPatients, setTodayPatients] = useState(0);
  const [totalPatients, setTotalPatients] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [cancelledAppointments, setCancelledAppointments] = useState(0);
  const [isPatientDetailVisible, setIsPatientDetailVisible] = useState(false);เพิ่ม
  const [sortOption, setSortOption] = useState("date_upcoming");เปลี่ยนค่าเริ่มต้น
  const [filterDate, setFilterDate] = useState("");ค่าเริ่มต้นไม่กรองตามวัน
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTreatment, setFilterTreatment] = useState("");
  const [filterDentist, setFilterDentist] = useState("");

  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const filterRef = useRef();
  const sortRef = useRef();
 Modal states
  const [patients, setPatients] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [selectedDentist, setSelectedDentist] = useState(null);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [availableDates, setAvailableDates] = useState([]);

 ✅ Enhanced Patient Search (คล้าย Header.js)
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const searchRef = useRef();

  const [showPatientDetailModal, setShowPatientDetailModal] = useState(false);
  const [patientDetail, setPatientDetail] = useState(null);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [patientIsEditMode, setPatientIsEditMode] = useState(false);

 เพิ่ม state เหล่านี้ใน component
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [isAppointmentModalVisible, setIsAppointmentModalVisible] =
    useState(false);

 Animation state
  const [isTabChanging, setIsTabChanging] = useState(false);

 เพิ่ม state สำหรับโหมดการจอง
  const [bookingMode, setBookingMode] = useState("");
  const [showCalendarBooking, setShowCalendarBooking] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState([]);

 เพิ่ม state เหล่านี้ที่ด้านบน
  const [viewMode, setViewMode] = useState("all");"all" หรือ "individual"
  const [selectedPatientForView, setSelectedPatientForView] = useState(null);
  const [displayMode, setDisplayMode] = useState("card");"card" หรือ "table"
  const [showPatientSelector, setShowPatientSelector] = useState(false);

  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleData, setRescheduleData] = useState(null);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleAvailableDates, setRescheduleAvailableDates] = useState([]);วันที่ที่เลือกได้
  const [rescheduleAvailableTimes, setRescheduleAvailableTimes] = useState([]);ช่วงเวลาที่เลือกได้
  const [rescheduleRoom, setRescheduleRoom] = useState("");ห้อง
  const [rescheduleSelectedDentist, setRescheduleSelectedDentist] =
    useState(null);

 --- เพิ่ม State ส่วนนี้เข้าไปใหม่ทั้งหมด ---
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmModalData, setConfirmModalData] = useState({
    title: "",
    message: "",
    onConfirm: () => {},
    confirmText: "ยืนยัน",
    confirmColor: "blue",
  });
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  const getAvailableDentists = (treatmentId) => {
    if (!treatmentId || !allDentists || allDentists.length === 0) {
      return [];
    }
    return allDentists.filter(
      (dentist) =>
        !dentist.isDeleted &&1. กรองคนที่ยังไม่ถูกลบ
        dentist.treatmentID &&2. เช็คให้แน่ใจว่ามี array treatmentID
        dentist.treatmentID.includes(treatmentId)3. เช็คว่าทำหัตถการนี้ได้
    );
  };
 เพิ่ม component นี้ในไฟล์ Appointment.js
  const AppointmentDetailModal = ({ appointment, isOpen, onClose }) => {
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [staffDetail, setStaffDetail] = useState(null);
    const [priceUpdaterDetail, setPriceUpdaterDetail] = useState(null);

    useEffect(() => {
      if (isOpen) {
        const timer = setTimeout(() => setIsModalVisible(true), 10);
        return () => clearTimeout(timer);
      } else {
        setIsModalVisible(false);
      }
    }, [isOpen]);

   ดึงข้อมูลเจ้าหน้าที่
    useEffect(() => {
      const fetchStaffDetails = async () => {
        if (appointment?.staffID) {
          try {
            const staffRes = await apiService.get(
              `/api/user/${appointment.staffID}`
            );
            setStaffDetail(staffRes.data);
          } catch (error) {
            console.error("Error fetching staff details:", error);
          }
        }

        if (appointment?.priceUpdatedBy) {
          try {
            const priceUpdaterRes = await apiService.get(
              `/api/user/${appointment.priceUpdatedBy}`
            );
            setPriceUpdaterDetail(priceUpdaterRes.data);
          } catch (error) {
            console.error("Error fetching price updater details:", error);
          }
        }
      };

      if (isOpen && appointment) {
        fetchStaffDetails();
      }
    }, [isOpen, appointment]);

    const handleClose = () => {
      setIsModalVisible(false);
      setTimeout(() => {
        onClose();
        setStaffDetail(null);
        setPriceUpdaterDetail(null);
      }, 300);
    };

    if (!isOpen || !appointment) return null;

    const formatTime = (dateString) => {
      if (!dateString) return "ไม่ระบุ";
      return new Date(dateString).toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const formatDate = (dateString) => {
      if (!dateString) return "ไม่ระบุ";
      return new Date(dateString).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    };

    const formatDateTime = (dateString) => {
      if (!dateString) return "ไม่ระบุ";
      return new Date(dateString).toLocaleString("th-TH", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    };

    const getStatusColor = (status) => {
      switch (status) {
        case "อนุมัติแล้ว":
          return "bg-green-100 text-green-800 border-green-200";
        case "กำลังพิจารณา":
          return "bg-yellow-100 text-yellow-800 border-yellow-200";
        case "ยกเลิก":
          return "bg-red-100 text-red-800 border-red-200";
        case "เคลียร์แล้ว":
          return "bg-blue-100 text-blue-800 border-blue-200";
        case "หมดอายุ":
          return "bg-gray-100 text-gray-800 border-gray-200";
        default:
          return "bg-gray-100 text-gray-800 border-gray-200";
      }
    };

   คำนวณเวลาที่ใช้รักษาจริง
    const calculateTreatmentDuration = () => {
      if (!appointment.actualStartTime || !appointment.actualEndTime)
        return null;

      const start = new Date(appointment.actualStartTime);
      const end = new Date(appointment.actualEndTime);
      const durationMs = end - start;
      const durationMinutes = Math.floor(durationMs / (1000 * 60));
      const durationSeconds = Math.floor((durationMs % (1000 * 60)) / 1000);

      return `${durationMinutes} นาที ${durationSeconds} วินาที`;
    };

   คำนวณความแตกต่างของเวลา
    const calculateTimeDifference = () => {
      if (!appointment.actualStartTime || !appointment.actualEndTime)
        return null;

      const actualDuration =
        new Date(appointment.actualEndTime) -
        new Date(appointment.actualStartTime);
      const expectedDuration = appointment.duration * 60 * 1000;แปลงเป็น milliseconds
      const difference = actualDuration - expectedDuration;

      if (difference > 0) {
        const diffMinutes = Math.floor(difference / (1000 * 60));
        const diffSeconds = Math.floor((difference % (1000 * 60)) / 1000);
        return `+${diffMinutes} นาที ${diffSeconds} วินาที (เกินกำหนด)`;
      } else if (difference < 0) {
        const diffMinutes = Math.floor(Math.abs(difference) / (1000 * 60));
        const diffSeconds = Math.floor(
          (Math.abs(difference) % (1000 * 60)) / 1000
        );
        return `-${diffMinutes} นาที ${diffSeconds} วินาที (เร็วกว่ากำหนด)`;
      } else {
        return "ตรงเวลาที่กำหนด";
      }
    };

    return (
      <div
        className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-all duration-300
        ${
          isModalVisible
            ? "bg-black bg-opacity-50 backdrop-blur-sm"
            : "bg-transparent backdrop-blur-none"
        }`}
        onClick={handleClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`bg-white scrollbar-hide rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto transition-all duration-300 ease-out
              ${
                isModalVisible
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0 pointer-events-none"
              }`}
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
            <div className="flex items-center">
              <div className="bg-white bg-opacity-20 p-3 rounded-xl mr-4">
                <BsCalendar className="text-2xl" />
              </div>
              <div>
                <h3 className="text-2xl font-bold font-body">
                  รายละเอียดการนัดหมาย
                </h3>
                <p className="text-blue-200 text-sm font-body">
                  ID: {appointment._id?.slice(-8)}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all"
            >
              <BsX className="text-2xl" />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8">
            {/* Patient Info Section */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
              <div className="flex items-center mb-4">
                <div className="bg-blue-500 p-3 rounded-xl mr-4">
                  <BsPerson className="text-white text-xl" />
                </div>
                <h4 className="text-xl font-bold text-gray-800 font-body">
                  ข้อมูลผู้ป่วย
                </h4>
              </div>

              <div
                className="flex items-center space-x-4 cursor-pointer hover:bg-blue-100 rounded-xl p-3 transition-colors"
                onClick={() => {
                  handleClose();
                  handleOpenPatientDetail(appointment.userID);
                }}
              >
                <img
                  src={userImages[appointment.userID]}
                  alt="Patient"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <div className="flex-1">
                  <h5 className="text-2xl font-bold text-gray-800 font-body">
                    {userNames[appointment.userID]}
                  </h5>
                  <div className="flex items-center text-gray-600 mt-1">
                    <BsPhone className="mr-2" />
                    <span className="font-body text-lg">
                      {userPhoneNumbers[appointment.userID]}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-blue-600 font-body">
                    คลิกเพื่อดูรายละเอียดผู้ป่วย
                  </p>
                </div>
              </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Treatment Details */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-500 p-3 rounded-xl mr-4">
                      <PiTooth className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800 font-body">
                      รายละเอียดการรักษา
                    </h4>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        รายการรักษา
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        {treatmentNames[appointment.treatmentID]}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        ทันตแพทย์ผู้รักษา
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        ทพ. {dentistNames[appointment.dentistID]}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          ระยะเวลา (กำหนด)
                        </p>
                        <p className="text-lg font-semibold text-gray-800 font-body">
                          {appointment.duration} นาที
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          ห้องรักษา
                        </p>
                        <p className="text-lg font-semibold text-gray-800 font-body">
                          {appointment.room}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Price Information */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-500 p-3 rounded-xl mr-4">
                      <BsCurrencyDollar className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800 font-body">
                      ข้อมูลค่าใช้จ่าย
                    </h4>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        ราคารวม
                      </p>
                      <p className="text-2xl font-bold text-green-600 font-body">
                        ฿{appointment.totalPrice?.toLocaleString()}
                      </p>
                    </div>

                    {appointment.actualPrice && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          ราคาจริงที่จ่าย
                        </p>
                        <p className="text-xl font-bold text-blue-600 font-body">
                          ฿{appointment.actualPrice?.toLocaleString()}
                        </p>
                      </div>
                    )}

                    {appointment.priceNotes && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          หมายเหตุราคา
                        </p>
                        <p className="text-lg font-semibold text-gray-800 font-body">
                          {appointment.priceNotes}
                        </p>
                      </div>
                    )}

                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        สถานะการยืนยันราคา
                      </p>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          appointment.isPriceConfirmed
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {appointment.isPriceConfirmed
                          ? "ยืนยันราคาแล้ว"
                          : "ยังไม่ยืนยันราคา"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Date & Time Info */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200">
                  <div className="flex items-center mb-4">
                    <div className="bg-purple-500 p-3 rounded-xl mr-4">
                      <BsClock className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800 font-body">
                      ข้อมูลเวลา
                    </h4>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        วันที่นัดหมาย
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        {formatDate(appointment.dateTime)}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        เวลานัดหมาย
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        {formatTime(appointment.dateTime)} น.
                      </p>
                    </div>

                    {appointment.actualStartTime && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          เวลาเริ่มรักษาจริง
                        </p>
                        <p className="text-lg font-semibold text-blue-600 font-body">
                          {formatTime(appointment.actualStartTime)} น.
                        </p>
                      </div>
                    )}

                    {appointment.actualEndTime && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          เวลาเสร็จสิ้นจริง
                        </p>
                        <p className="text-lg font-semibold text-blue-600 font-body">
                          {formatTime(appointment.actualEndTime)} น.
                        </p>
                      </div>
                    )}

                    {calculateTreatmentDuration() && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          เวลาที่ใช้รักษาจริง
                        </p>
                        <p className="text-lg font-semibold text-purple-600 font-body">
                          {calculateTreatmentDuration()}
                        </p>
                      </div>
                    )}

                    {calculateTimeDifference() && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          เปรียบเทียบเวลา
                        </p>
                        <p
                          className={`text-lg font-semibold font-body ${
                            calculateTimeDifference().includes("+")
                              ? "text-red-600"
                              : calculateTimeDifference().includes("-")
                              ? "text-green-600"
                              : "text-blue-600"
                          }`}
                        >
                          {calculateTimeDifference()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* System Information */}
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                  <div className="flex items-center mb-4">
                    <div className="bg-gray-500 p-3 rounded-xl mr-4">
                      <BsFileText className="text-white text-xl" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800 font-body">
                      ข้อมูลระบบ
                    </h4>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        วันที่สร้างคำขอ
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        {formatDateTime(appointment.createdAt)}
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm">
                      <p className="text-sm text-gray-500 font-body mb-1">
                        อัปเดตล่าสุด
                      </p>
                      <p className="text-lg font-semibold text-gray-800 font-body">
                        {formatDateTime(appointment.updatedAt)}
                      </p>
                    </div>

                    {staffDetail && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          เจ้าหน้าที่ผู้ดำเนินการ
                        </p>
                        <div className="flex items-center gap-2">
                          <img
                            src={
                              staffDetail.profilePic ||
                              "/images/defaultProfilePic.png"
                            }
                            alt={staffDetail.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {staffDetail.name}
                          </p>
                        </div>
                      </div>
                    )}

                    {appointment.priceUpdatedAt && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          อัปเดตราคาเมื่อ
                        </p>
                        <p className="text-lg font-semibold text-gray-800 font-body">
                          {formatDateTime(appointment.priceUpdatedAt)}
                        </p>
                      </div>
                    )}

                    {priceUpdaterDetail && (
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <p className="text-sm text-gray-500 font-body mb-1">
                          ผู้อัปเดตราคา
                        </p>
                        <div className="flex items-center gap-2">
                          <img
                            src={
                              priceUpdaterDetail.profilePic ||
                              "/images/defaultProfilePic.png"
                            }
                            alt={priceUpdaterDetail.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <p className="text-lg font-semibold text-gray-800 font-body">
                            {priceUpdaterDetail.name}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Status Section */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-2xl p-6 border border-indigo-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="bg-indigo-500 p-3 rounded-xl mr-4">
                    <BsFileText className="text-white text-xl" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-800 font-body">
                      สถานะการนัดหมาย
                    </h4>
                    <p className="text-sm text-gray-600 font-body">
                      สถานะปัจจุบันของการนัดหมาย
                    </p>
                  </div>
                </div>
                <div
                  className={`px-6 py-3 rounded-full border-2 text-lg font-semibold font-body ${getStatusColor(
                    appointment.status
                  )}`}
                >
                  {appointment.status}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {(activeTab === "ยังไม่อนุมัติ" || activeTab === "อนุมัติแล้ว") && (
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                <h4 className="text-lg font-bold text-gray-800 mb-4 font-body">
                  การดำเนินการ
                </h4>
                <div className="flex space-x-4">
                  {activeTab === "ยังไม่อนุมัติ" && (
                    <>
                      <button
                        className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                        onClick={() => {
                          handleClose();
                          handleUpdateStatusWithConfirmation(
                            appointment._id,
                            "ไม่อนุมัติ"
                          );
                        }}
                      >
                        ไม่อนุมัติ
                      </button>
                      <button
                        className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                        onClick={() => {
                          handleClose();
                          handleUpdateStatusWithConfirmation(
                            appointment._id,
                            "อนุมัติแล้ว"
                          );
                        }}
                      >
                        อนุมัติ
                      </button>
                    </>
                  )}
                  {activeTab === "อนุมัติแล้ว" && (
                    <>
                      <button
                        className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                        onClick={() => {
                          handleClose();
                          handleUpdateStatusWithConfirmation(
                            appointment._id,
                            "ยกเลิก"
                          );
                        }}
                      >
                        ยกเลิก
                      </button>
                      <button
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                        onClick={() => {
                          handleClose();
                          openRescheduleModal(appointment._id);
                        }}
                      >
                        เลื่อนการนัดหมาย
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 px-8 py-4 flex justify-end rounded-b-3xl border-t border-gray-200">
            <button
              onClick={handleClose}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-body"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    );
  };

  const handleOpenAppointmentDetail = (appointment) => {
    setSelectedAppointment(appointment);
    setShowAppointmentModal(true);
    setTimeout(() => setIsAppointmentModalVisible(true), 10);
  };

  const handleCloseAppointmentDetail = () => {
    setIsAppointmentModalVisible(false);
    setTimeout(() => {
      setShowAppointmentModal(false);
      setSelectedAppointment(null);
    }, 300);
  };
  const openRescheduleModal = async (appointmentId) => {
    setRescheduleModalOpen(true);
    setRescheduleLoading(true);
    try {
      const res = await apiService.get(
        `/api/appointments/reschedule/${appointmentId}`
      );
      const appt = res.data.appointment;

      setRescheduleData(appt);

     --- ส่วนที่แก้ไขและเพิ่มเติม ---
     1. หาข้อมูล object ของทันตแพทย์ปัจจุบันจาก state `dentists` ที่มีอยู่แล้ว
      const currentDentistId = appt.dentistID._id || appt.dentistID;
      const currentDentistObject = dentists.find(
        (d) => d._id === currentDentistId
      );
      setRescheduleSelectedDentist(currentDentistObject);2. ตั้งค่าทันตแพทย์คนปัจจุบันเป็นค่าเริ่มต้น

     3. โหลดวันที่ว่างของทันตแพทย์คนปัจจุบัน
      const treatmentId = appt.treatmentID._id || appt.treatmentID;
      const available = getAvailableDentists(treatmentId);
      setDentists(available);อัปเดต state `dentists` ที่ใช้ใน dropdown ของ reschedule modal

      if (currentDentistId) {
        const availableDates = await getAvailableDates(currentDentistId);
        setRescheduleAvailableDates(availableDates);
      }

     รีเซ็ตค่าฟอร์ม
      setRescheduleDate("");
      setRescheduleTime("");
      setRescheduleRoom("");
      setRescheduleAvailableTimes([]);
    } catch (err) {
      toast.error("โหลดข้อมูลการนัดหมายไม่สำเร็จ");
    }
    setRescheduleLoading(false);
  };
  const handleRescheduleDateSelect = async (date) => {
    setRescheduleDate(date);
   ใช้ dentistID เดิมจาก rescheduleData
    if (rescheduleSelectedDentist) {
      await fetchRescheduleAvailableTimes(rescheduleSelectedDentist._id, date);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilterDropdown(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setShowSortDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

 ✅ ฟังก์ชันนับ active filters
  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchTerm.trim()) count++;
    if (filterTreatment) count++;
    if (filterDentist) count++;
    if (filterDate) count++;
    return count;
  };

  const getDentistColor = (dentistId) => {
    const index = dentists.findIndex((d) => d._id === dentistId);
    if (index === -1) return "#E5E7EB";
    return dentistColors[index % dentistColors.length];
  };

 ฟังก์ชันสำหรับโหลดข้อมูลปฏิทิน
  const loadCalendarData = async () => {
    if (!selectedPatient || !selectedTreatment) {
      toast.error("กรุณาเลือกผู้ป่วยและรายการรักษาก่อน");
      return;
    }

    try {
      const [scheduleRes] = await Promise.all([
        apiService.get("/api/dentist-schedule"),
      ]);

     กรองเฉพาะทันตแพทย์ที่ทำรายการรักษานี้ได้
      const availableDentists = allDentists.filter(
        (dentist) =>
          dentist.treatmentID &&
          dentist.treatmentID.includes(selectedTreatment._id)
      );
      const mapped = [];
      scheduleRes.data.forEach((schedule) => {
        const dentist = availableDentists.find(
          (d) => d._id === schedule.dentistID
        );
        if (!dentist) return;

        schedule.workingDays.forEach((day) => {
          day.availableTimes.forEach((slot) => {
            if (slot.status === "1") {
             เฉพาะช่วงว่าง
              const [hour, minute] = slot.time.split(":").map(Number);
              const start = new Date(day.date);
              start.setHours(hour, minute, 0, 0);
              const end = new Date(
                start.getTime() + selectedTreatment.duration * 60000
              );

              mapped.push({
                id: `${schedule._id}-${day.date}-${slot.time}`,
                title: `${dentist.name} - ว่าง`,
                start,
                end,
                dentistId: schedule.dentistID,
                dentistName: dentist.name,
                dentistPhoto: dentist.photo,
                room: day.room,
                status: slot.status,
              });
            }
          });
        });
      });

      setCalendarEvents(mapped);
      setShowCalendarBooking(true);
    } catch (error) {
      toast.error("ไม่สามารถโหลดข้อมูลปฏิทินได้");
    }
  };

 ฟังก์ชันจัดการการเลือกช่วงเวลาจากปฏิทิน
  const handleCalendarSlotSelect = (event) => {
    const dentist = dentists.find((d) => d._id === event.dentistId);

    setSelectedDentist(dentist);
    setSelectedDate(moment(event.start).format("YYYY-MM-DD"));
    setSelectedTime(moment(event.start).format("HH:mm"));
    setSelectedRoom(event.room);

    setShowCalendarBooking(false);
    toast.success(
      `เลือกเวลา ${moment(event.start).format("DD/MM/YYYY HH:mm")} กับ ${
        event.dentistName
      }`
    );
  };

  const handleModalClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setModalOpen(false);
      setIsClosing(false);
     รีเซ็ต state อื่นๆ ตามเดิม
      setSelectedPatient(null);
      setSearchQuery("");
      setFilteredPatients([]);
      setSelectedTreatment(null);
      setDentists(allDentists);
      setSelectedDentist(null);
      setSelectedDate("");
      setSelectedTime("");
      setSelectedRoom("");
      setAvailableDates([]);
      setAvailableTimes([]);
      setBookingMode("");
      setShowCalendarBooking(false);
      setCalendarEvents([]);
    }, 300);ระยะเวลาเดียวกับ animation
  };

  const handleUpdateStatusWithConfirmation = (appointmentId, status) => {
    let modalConfig = {};
    const appointment = appointments.find((app) => app._id === appointmentId);
    const patientName = userNames[appointment.userID] || "ผู้ป่วยท่านนี้";

    switch (status) {
      case "อนุมัติแล้ว":
        modalConfig = {
          title: "ยืนยันการอนุมัติ",
          message: `คุณต้องการอนุมัติการนัดหมายของ ${patientName} ใช่หรือไม่?`,
          confirmText: "อนุมัติ",
          confirmColor: "green",
        };
        break;
      case "ไม่อนุมัติ":
        modalConfig = {
          title: "ยืนยันการปฏิเสธ",
          message: `คุณต้องการปฏิเสธการนัดหมายของ ${patientName} ใช่หรือไม่?`,
          confirmText: "ปฏิเสธ",
          confirmColor: "red",
        };
        break;
      case "ยกเลิก":
        modalConfig = {
          title: "ยืนยันการยกเลิก",
          message: `คุณต้องการยกเลิกการนัดหมายของ ${patientName} ใช่หรือไม่?`,
          confirmText: "ยกเลิกนัด",
          confirmColor: "red",
        };
        break;
      default:
        return;
    }

    setConfirmModalData({
      ...modalConfig,
      onConfirm: () => updateAppointmentStatus(appointmentId, status),
    });
    setIsConfirmModalOpen(true);
  };

  const handleConfirmRescheduleWithConfirmation = () => {
    if (
      !rescheduleData ||
      !rescheduleSelectedDentist ||
      !rescheduleDate ||
      !rescheduleTime ||
      !rescheduleRoom
    ) {
      toast.error("กรุณาเลือกทันตแพทย์ วัน และเวลาใหม่");
      return;
    }

    setConfirmModalData({
      title: "ยืนยันการเลื่อนนัดหมาย",
      message: `คุณต้องการเลื่อนนัดไปเป็นวันที่ ${new Date(
        rescheduleDate
      ).toLocaleDateString("th-TH")} เวลา ${rescheduleTime} น. ใช่หรือไม่?`,
      confirmText: "ยืนยันการเลื่อนนัด",
      confirmColor: "yellow",
      onConfirm: handleConfirmReschedule,เรียกฟังก์ชันเดิม
    });
    setIsConfirmModalOpen(true);
  };

 เพิ่มฟังก์ชันนี้เข้าไปใหม่ทั้งหมด
  const handleRescheduleDentistSelect = async (dentistId) => {
    if (!dentistId) {
      setRescheduleSelectedDentist(null);
      setRescheduleAvailableDates([]);
      setRescheduleDate("");
      setRescheduleTime("");
      setRescheduleAvailableTimes([]);
      return;
    }

    const selected = dentists.find((dentist) => dentist._id === dentistId);
    setRescheduleSelectedDentist(selected);

   ดึงวันที่ว่างของทันตแพทย์คนใหม่
    const availableDates = await getAvailableDates(dentistId);
    setRescheduleAvailableDates(availableDates);

   รีเซ็ตค่าวันที่และเวลาที่เคยเลือกไว้ เพราะตารางเวลาเปลี่ยน
    setRescheduleDate("");
    setRescheduleTime("");
    setRescheduleAvailableTimes([]);
  };

 โหลด available times
 โหลด available times สำหรับ Reschedule - แก้ไขเรื่อง Timezone
  const fetchRescheduleAvailableTimes = async (dentistID, date) => {
    try {
      const response = await apiService.get(`/api/dentist-schedule`);
      const schedules = response.data;
      const dentistSchedule = schedules.find(
        (schedule) => schedule.dentistID === dentistID
      );

      if (dentistSchedule) {
       เปรียบเทียบ DATE (รักษา timezone) ด้วย moment.utc().local().format('YYYY-MM-DD')
        const daySchedule = dentistSchedule.workingDays.find(
          (day) => moment.utc(day.date).local().format("YYYY-MM-DD") === date
        );

        if (daySchedule) {
          const availableSlots = daySchedule.availableTimes
            .filter((slot) => slot.status === "1")
            .map((slot) => slot.time);

          setRescheduleAvailableTimes(availableSlots);
          setRescheduleRoom(daySchedule.room);
        } else {
          setRescheduleAvailableTimes([]);
          setRescheduleRoom("");
        }
      }
    } catch (error) {
      setRescheduleAvailableTimes([]);
    }
  };

 ในไฟล์ Appointment.js

  const handleConfirmReschedule = async () => {
   ไม่ต้อง validation ซ้ำ เพราะทำใน handleConfirmRescheduleWithConfirmation แล้ว
    setIsConfirmLoading(true);ใช้ loading state ของ confirmation modal

    try {
      await apiService.put(
        `/api/appointments/reschedule/${rescheduleData._id}`,
        {
          userId: rescheduleData.userID._id || rescheduleData.userID,
          newDateTime: `${rescheduleDate}T${rescheduleTime}`,
          newDentistID: rescheduleSelectedDentist._id,
          newRoom: rescheduleRoom,
          newStatus: "อนุมัติแล้ว",
        }
      );

      toast.success("เลื่อนการนัดหมายสำเร็จ");
      setIsConfirmModalOpen(false);ปิด modal ยืนยัน
      setRescheduleModalOpen(false);ปิด modal เลื่อนนัด

     เรียกข้อมูลใหม่แทนการ reload ทั้งหน้า
      fetchData();
    } catch (err) {
      toast.error(
        "เลื่อนการนัดหมายไม่สำเร็จ: " +
          (err.response?.data?.message || err.message)
      );
    } finally {
      setIsConfirmLoading(false);
    }
  };

 ✅ Mobile Table View Component
  const MobileTableView = ({ appointments }) => (
    <div className="space-y-4 md:hidden">
      {appointments.map((appointment, index) => (
        <div
          key={appointment._id}
          className="bg-white rounded-xl shadow-md border border-gray-200 p-4"
          style={{ animationDelay: `${index * 0.05}s` }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <img
                src={userImages[appointment.userID]}
                alt="Patient"
                className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
              />
              <div>
                <p className="font-semibold text-gray-900 font-body">
                  {userNames[appointment.userID]}
                </p>
                <p className="text-xs text-gray-500 font-body">
                  {userPhoneNumbers[appointment.userID]}
                </p>
              </div>
            </div>
            {getStatusBadge(appointment.status)}
          </div>

          {/* Details */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 font-body">การรักษา:</span>
              <span className="font-medium text-gray-900 font-body">
                {treatmentNames[appointment.treatmentID]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 font-body">ทันตแพทย์:</span>
              <span className="font-medium text-gray-900 font-body">
                ทพ. {dentistNames[appointment.dentistID]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 font-body">วันที่:</span>
              <span className="font-medium text-gray-900 font-body">
                {new Date(appointment.dateTime).toLocaleDateString("th-TH")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 font-body">เวลา:</span>
              <span className="font-medium text-gray-900 font-body">
                {new Date(appointment.dateTime).toLocaleTimeString("th-TH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                น.
              </span>
            </div>
          </div>

          {/* Actions */}
          {(activeTab === "ยังไม่อนุมัติ" || activeTab === "อนุมัติแล้ว") && (
            <div className="flex space-x-2 mt-4 pt-3 border-t border-gray-200">
              {activeTab === "ยังไม่อนุมัติ" && (
                <>
                  <button
                    className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors font-body"
                    onClick={
                      () =>
                        handleUpdateStatusWithConfirmation(
                          appointment._id,
                          "ไม่อนุมัติ"
                        )<-- แก้ไขตรงนี้
                    }
                  >
                    ปฏิเสธ
                  </button>
                  <button
                    className="flex-1 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors font-body"
                    onClick={
                      () =>
                        handleUpdateStatusWithConfirmation(
                          appointment._id,
                          "อนุมัติแล้ว"
                        )<-- แก้ไขตรงนี้
                    }
                  >
                    อนุมัติ
                  </button>
                </>
              )}
              {activeTab === "อนุมัติแล้ว" && (
                <>
                  <button
                    className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors font-body"
                    onClick={
                      () =>
                        handleUpdateStatusWithConfirmation(
                          appointment._id,
                          "ยกเลิก"
                        )<-- แก้ไขตรงนี้
                    }
                  >
                    ยกเลิก
                  </button>
                  <button
                    className="flex-1 px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white text-sm rounded-lg transition-colors font-body"
                    onClick={() => openRescheduleModal(appointment._id)}
                  >
                    เลื่อนการนัดหมาย
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const getStatusBadge = (status) => {
    const statusConfig = {
      อนุมัติแล้ว: "bg-green-100 text-green-800",
      กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
      ยกเลิก: "bg-red-100 text-red-800",
      เคลียร์แล้ว: "bg-blue-100 text-blue-800",
      หมดอายุ: "bg-gray-100 text-gray-800",เพิ่มสถานะหมดอายุ
      ไม่มีการนัดหมาย: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium ${
          statusConfig[status] || statusConfig["ไม่มีการนัดหมาย"]
        }`}
      >
        {status}
      </span>
    );
  };

  function formatThaiDate(dateString) {
    if (!dateString) return "ไม่ระบุ";
    try {
      const date = new Date(dateString);
      const months = [
        "มกราคม",
        "กุมภาพันธ์",
        "มีนาคม",
        "เมษายน",
        "พฤษภาคม",
        "มิถุนายน",
        "กรกฎาคม",
        "สิงหาคม",
        "กันยายน",
        "ตุลาคม",
        "พฤศจิกายน",
        "ธันวาคม",
      ];
      return `วันที่ ${date.getDate()} ${months[date.getMonth()]} ${
        date.getFullYear() + 543
      }`;
    } catch {
      return "ไม่ระบุ";
    }
  }

  function calculateAge(birthDay) {
    if (!birthDay) return "ไม่ระบุ";
    const birthDate = new Date(birthDay);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

 ✅ Socket connection
  useEffect(() => {
    const socket = io("http://localhost:5001");

    socket.on("status-updated", (updatedAppointment) => {
      toast.success(
        `สถานะการนัดหมาย ${updatedAppointment._id} ได้รับการอัปเดตแล้ว`
      );
      setAppointments((prevAppointments) =>
        prevAppointments.map((app) =>
          app._id === updatedAppointment._id ? updatedAppointment : app
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

 ✅ คำนวณสถิติจากข้อมูล appointments (แบบ Dashboard)
  useEffect(() => {
    const calculateStats = async () => {
      try {
        const responseTodayPatients = await apiService.get(
          "/api/appointments/today"
        );
        setTodayPatients(responseTodayPatients.data.length);

       🔴 เปลี่ยนตรงนี้
        const responseTotalPatients = await apiService.get(
          "/api/users/status/0"
        );แทน /api/user/status/0
        setTotalPatients(responseTotalPatients.data.length);

        const responsePendingRequests = await apiService.get(
          "/api/appointments/pending"
        );
        setPendingRequests(responsePendingRequests.data.length);

        const responseCancelledAppointments = await apiService.get(
          "/api/appointments/cancelled"
        );
        setCancelledAppointments(responseCancelledAppointments.data.length);
      } catch (error) {
        console.error("Error fetching statistics:", error);
      }
    };

    calculateStats();
  }, [appointments]);

 ดึงข้อมูลผู้ป่วย + ประวัติการนัดหมาย แบบเดียวกับ Patient.js
  const handleOpenPatientDetail = async (userID) => {
    setPatientIsEditMode(false);

    try {
      const patientRes = await apiService.get(`/api/user/${userID}`);
      const patient = patientRes.data;

     ดึงเฉพาะการนัดหมายของผู้ป่วยนี้ (exclude 'ยกเลิก')
      const allPatientAppointments = appointments.filter(
        (app) => app.userID === userID && app.status !== "ยกเลิก"
      );

     สถิติต่าง ๆ
      const totalAppointments = allPatientAppointments.length;
      const upcomingAppointments = allPatientAppointments.filter(
        (app) =>
          new Date(app.dateTime) > new Date() && app.status === "อนุมัติแล้ว"
      ).length;

      const latestAppointment = allPatientAppointments
        .slice()
        .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];

      const latestAppointmentDate = latestAppointment
        ? latestAppointment.dateTime
        : null;

      setPatientDetail({
        ...patient,
        appointments: allPatientAppointments,
        totalAppointments,
        upcomingAppointments,
        latestAppointmentDate,
      });

      setPatientAppointments(allPatientAppointments);
      setShowPatientDetailModal(true);
      setTimeout(() => setIsPatientDetailVisible(true), 10);หน่วงแล้วค่อย fade-in
    } catch (err) {
      toast.error("ไม่สามารถโหลดข้อมูลผู้ป่วย");
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
     ใช้ API endpoints ที่ถูกต้อง
      const [patientsRes, treatmentsRes, dentistsRes] = await Promise.all([
        apiService.get("/api/users/status/0"),
        apiService.get("/api/treatment"),ถูกแล้ว (หรือ /api/treatments ถ้ามี)
        apiService.get("/api/dentist"),หรือ /api/dentists ถ้ามี
      ]);

      setPatients(patientsRes.data);***** สำคัญ! ไม่ต้อง filter ซ้ำ

      setTreatments(treatmentsRes.data);
      setDentists(dentistsRes.data);

     Fetch appointments
      const appointmentsRes = await apiService.get("/api/appointments");
      const appointmentsData = appointmentsRes.data;

     Create maps for names and data
      const treatmentNamesMap = {};
      treatmentsRes.data.forEach((treatment) => {
        treatmentNamesMap[treatment._id] = treatment.name;
      });

      const userNamesMap = {};
      const userImagesMap = {};
      const userPhoneNumbersMap = {};

     Fetch user data for each appointment
      const userPromises = appointmentsData.map((appointment) =>
        apiService.get(`/api/user/${appointment.userID}`)
      );

      const userResponses = await Promise.all(userPromises);
      userResponses.forEach((res) => {
        userNamesMap[res.data._id] = res.data.name;
        userImagesMap[res.data._id] =
          res.data.profilePic || "/images/defaultProfilePic.png";
        userPhoneNumbersMap[res.data._id] = res.data.tel;
      });

      const dentistNamesMap = {};
      dentistsRes.data.forEach((dentist) => {
        dentistNamesMap[dentist._id] = dentist.name
          .split(" ")
          .slice(1)
          .join(" ");
      });
      setPatients(patientsRes.data);
      setTreatments(treatmentsRes.data);
      setAppointments(appointmentsData);
      setTreatmentNames(treatmentNamesMap);
      setUserNames(userNamesMap);
      setAllDentists(dentistsRes.data);✅✅✅ เพิ่มบรรทัดนี้
      setUserImages(userImagesMap);
      setUserPhoneNumbers(userPhoneNumbersMap);
      setDentistNames(dentistNamesMap);
    } catch (error) {
      toast.error("Failed to fetch data");
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

 ✅ Fetch data with proper API endpoints
  useEffect(() => {
    fetchData();
  }, []);

  const handleClosePatientDetail = () => {
    setIsPatientDetailVisible(false);สั่ง fade-out
    setTimeout(() => {
      setShowPatientDetailModal(false);unmount หลังจบ animation
      setPatientDetail(null);
      setPatientIsEditMode(false);
    }, 300);ระยะเวลาเดียวกับ CSS animation
  };

 ✅ Enhanced Patient Search (คล้าย Header.js)
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (searchQuery.trim()) {
        const filtered = patients.filter(
          (patient) =>
            patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            patient.tel?.includes(searchQuery) ||
            patient.email?.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredPatients(filtered);
        setShowPatientDropdown(true);
      } else {
        setFilteredPatients([]);
        setShowPatientDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, patients]);

 Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowPatientDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

 ✅ Handle patient selection
  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setSearchQuery(patient.name);
    setShowPatientDropdown(false);
  };

 ✅ Handle treatment selection
  const handleTreatmentSelect = async (treatmentId) => {
    const selected = treatments.find(
      (treatment) => treatment._id === treatmentId
    );
    setSelectedTreatment(selected);

   Filter from allDentists, not dentists
    const available = getAvailableDentists(treatmentId);
    setDentists(available);อัปเดต state `dentists` ที่ใช้ใน dropdown

   Reset ค่าที่เลือกไว้เดิม
    setSelectedDentist(null);
    setAvailableDates([]);
    setSelectedDate("");
    setAvailableTimes([]);
    setSelectedTime("");
    setSelectedRoom("");
  };

 ✅ Handle dentist selection
 ✅ Get available dates from dentist schedule
 ✅ Get available dates from dentist schedule
 ✅ Get available dates from dentist schedule - แก้ไขเรื่อง Timezone
 ใน Appointment.js

 ✅ Get available dates from dentist schedule - แก้ไขเรื่อง Timezone
  const getAvailableDates = async (dentistId) => {
    if (!dentistId) return [];

    try {
      const response = await apiService.get(`/api/dentist-schedule`, {
        params: { dentistID: dentistId },
      });

      const schedules = response.data;
      const dentistSchedule = schedules.find(
        (schedule) => schedule.dentistID === dentistId
      );

      if (!dentistSchedule) return [];

      const today = moment().startOf("day");วันนี้ตอนเที่ยงคืน Local Time

      return dentistSchedule.workingDays
        .filter((day) => {
         🔥 ใช้ moment เพื่อจัดการ timezone อย่างถูกต้อง
          const workingDate = moment.utc(day.date).startOf("day");
          return (
            workingDate.isSameOrAfter(today) &&
            day.availableTimes.some((time) => time.status === "1")
          );
        })
        .map((day) => {
         🔥 แปลงเป็น Local Time แล้ว format เป็น YYYY-MM-DD
          return moment.utc(day.date).local().format("YYYY-MM-DD");
        });
    } catch (error) {
      console.error("Error fetching dentist schedule:", error);
      toast.error("ไม่สามารถโหลดตารางเวลาของทันตแพทย์ได้");
      return [];
    }
  };

 ใน handleDentistSelect ให้เรียกใช้ฟังก์ชันนี้
  const handleDentistSelect = async (dentistId) => {
    const selected = dentists.find((dentist) => dentist._id === dentistId);
    setSelectedDentist(selected);

   ดึงวันที่ที่มีเวลาว่าง
    const availableDates = await getAvailableDates(dentistId);
    setAvailableDates(availableDates);

    if (selectedDate && availableDates.includes(selectedDate)) {
      await fetchAvailableTimes(dentistId, selectedDate);
    } else {
      setSelectedDate("");
      setAvailableTimes([]);
    }
  };

 ✅ Handle date selection
  const handleDateSelect = async (date) => {
    setSelectedDate(date);
    if (selectedDentist) {
      await fetchAvailableTimes(selectedDentist._id, date);
    }
  };

 ✅ Fetch available times
 ✅ Fetch available times - แก้ไขเรื่อง Timezone
 ใน Appointment.js

 ✅ Fetch available times - แก้ไขเรื่อง Timezone
  const fetchAvailableTimes = async (dentistId, date) => {
   'date' คือ string YYYY-MM-DD
    try {
      const response = await apiService.get(`/api/dentist-schedule`);
      const schedules = response.data;

      const dentistSchedule = schedules.find(
        (schedule) => schedule.dentistID === dentistId
      );

      if (dentistSchedule) {
       🔥 เปรียบเทียบโดยแปลงวันที่จาก DB เป็น YYYY-MM-DD ในโซน Local ก่อน
        const daySchedule = dentistSchedule.workingDays.find(
          (day) => moment.utc(day.date).local().format("YYYY-MM-DD") === date
        );

        if (daySchedule) {
          const availableSlots = daySchedule.availableTimes
            .filter((slot) => slot.status === "1")
            .map((slot) => slot.time);

          setAvailableTimes(availableSlots);
          setSelectedRoom(daySchedule.room);
        } else {
          setAvailableTimes([]);
          setSelectedRoom("");
        }
      }
    } catch (error) {
      console.error("Error fetching available times:", error);
      setAvailableTimes([]);
    }
  };

  const handleCloseCalendarBooking = () => {
    setIsClosing(true);
    setTimeout(() => {
      setShowCalendarBooking(false);
      setIsClosing(false);
    }, 300);
  };

 ✅ Handle save appointment
  const handleSaveAppointment = async () => {
    if (
      !selectedPatient ||
      !selectedTreatment ||
      !selectedDentist ||
      !selectedDate ||
      !selectedTime
    ) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    setLoading(true);
    const appointmentData = {
      userID: selectedPatient._id,
      treatmentID: selectedTreatment._id,
      dentistID: selectedDentist._id,
      room: selectedRoom,
      dateTime: `${selectedDate}T${selectedTime}`,
      totalPrice: selectedTreatment.price,
      duration: selectedTreatment.duration,
      status: "อนุมัติแล้ว",
      staffID: staffID,👈 เพิ่มบรรทัดนี้เข้าไป
    };

    try {
      await apiService.post("/api/appointments", appointmentData);
      toast.success("เพิ่มการนัดหมายสำเร็จ");
      setModalOpen(false);

     Reset form
      setSelectedPatient(null);
      setSelectedTreatment(null);
      setSelectedDentist(null);
      setSelectedDate("");
      setSelectedTime("");
      setSearchQuery("");

     Refresh appointments
      window.location.reload();
    } catch (error) {
      console.error("Error saving appointment:", error);
      toast.error("ไม่สามารถเพิ่มการนัดหมายได้");
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    setIsConfirmLoading(true);เริ่ม loading
    try {
      await apiService.patch(`/api/appointment/${appointmentId}`, {
        status,สถานะใหม่
        staffID,ผู้ดำเนินการ (ได้จาก auth หรือตัวแปรล็อกอิน)
      });

      let successMessage = "อัปเดตสถานะสำเร็จ";
      if (status === "อนุมัติแล้ว")
        successMessage = "อนุมัติการนัดหมายเรียบร้อยแล้ว";
      if (status === "ไม่อนุมัติ")
        successMessage = "ปฏิเสธการนัดหมายเรียบร้อยแล้ว";
      if (status === "ยกเลิก") successMessage = "ยกเลิกการนัดหมายเรียบร้อยแล้ว";

      toast.success(successMessage);

      setAppointments(
        appointments.map((app) =>
          app._id === appointmentId ? { ...app, status } : app
        )
      );

      setIsConfirmModalOpen(false);ปิด modal
    } catch (error) {
      toast.error("ล้มเหลวในการอัปเดตสถานะ");
    } finally {
      setIsConfirmLoading(false);จบ loading
    }
  };

 ✅ Get tab counts
  const getTabCounts = () => {
    return {
      อนุมัติแล้ว: appointments.filter((app) => app.status === "อนุมัติแล้ว")
        .length,
      ยังไม่อนุมัติ: appointments.filter((app) => app.status === "กำลังพิจารณา")
        .length,
      ยกเลิกคำขอ: appointments.filter(
        (app) => app.status === "ยกเลิก" || app.status === "ไม่อนุมัติ"
      ).length,
      การนัดหมายที่สำเร็จแล้ว: appointments.filter(
        (app) => app.status === "เคลียร์แล้ว"
      ).length,
      หมดอายุ: appointments.filter((app) => app.status === "หมดอายุ").length,เพิ่มแท็บหมดอายุ
      ทั้งหมด: appointments.length,
    };
  };

  const tabCounts = getTabCounts();

 ✅ Enhanced tab click with animation
  const handleTabClick = (tabName) => {
    setIsTabChanging(true);
    setTimeout(() => {
      setActiveTab(tabName);
      setIsTabChanging(false);
    }, 150);
  };

 ✅ Filter appointments based on active tab
 ✅ Filter & Sort appointments based on active tab and controls
  const getFilteredAppointments = () => {
    let baseAppointments = appointments;

   1. กรองตาม viewMode (เหมือนเดิม)
    if (viewMode === "individual" && selectedPatientForView) {
      baseAppointments = appointments.filter(
        (app) => app.userID === selectedPatientForView._id
      );
    }

   2. กรองตาม active tab (เหมือนเดิม)
    switch (activeTab) {
      case "อนุมัติแล้ว":
        baseAppointments = baseAppointments.filter(
          (app) => app.status === "อนุมัติแล้ว"
        );
        break;
      case "ยังไม่อนุมัติ":
        baseAppointments = baseAppointments.filter(
          (app) => app.status === "กำลังพิจารณา"
        );
        break;
      case "ยกเลิกคำขอ":
        baseAppointments = baseAppointments.filter(
          (app) => app.status === "ยกเลิก" || app.status === "ไม่อนุมัติ"
        );
        break;
      case "การนัดหมายที่สำเร็จแล้ว":
        baseAppointments = baseAppointments.filter(
          (app) => app.status === "เคลียร์แล้ว"
        );
        break;
      case "หมดอายุ":
        baseAppointments = baseAppointments.filter(
          (app) => app.status === "หมดอายุ"
        );
        break;
     case "ทั้งหมด": ไม่ต้องทำอะไร
    }

   3. กรองตามวันที่ที่เลือก
    if (filterDate) {
      baseAppointments = baseAppointments.filter((app) => {
        const appDate = new Date(app.dateTime).toISOString().split("T")[0];
        return appDate === filterDate;
      });
    }

   ✅ 4. กรองตามรายการรักษา (ใหม่)
    if (filterTreatment) {
      baseAppointments = baseAppointments.filter(
        (app) => app.treatmentID === filterTreatment
      );
    }

   ✅ 5. กรองตามทันตแพทย์ (ใหม่)
    if (filterDentist) {
      baseAppointments = baseAppointments.filter(
        (app) => app.dentistID === filterDentist
      );
    }

   6. ค้นหาตามข้อความ
    if (searchTerm.trim() !== "") {
      const lowercasedTerm = searchTerm.toLowerCase();
      baseAppointments = baseAppointments.filter((app) => {
        const patientName = userNames[app.userID]?.toLowerCase() || "";
        const treatmentName =
          treatmentNames[app.treatmentID]?.toLowerCase() || "";
        const dentistName = dentistNames[app.dentistID]?.toLowerCase() || "";

        return (
          patientName.includes(lowercasedTerm) ||
          treatmentName.includes(lowercasedTerm) ||
          dentistName.includes(lowercasedTerm)
        );
      });
    }

   ✅ 7. จัดเรียงข้อมูล (ปรับปรุงใหม่)
    const sortedAppointments = [...baseAppointments].sort((a, b) => {
      const now = new Date();

      switch (sortOption) {
        case "date_upcoming":
          const dateA = moment(a.dateTime);
          const dateB = moment(b.dateTime);
          const today = moment().startOf("day");

         ตรวจสอบสถานะของแต่ละวันเทียบกับ "วันนี้"
          const isAToday = dateA.isSame(today, "day");
          const isBToday = dateB.isSame(today, "day");
          const isAFuture = dateA.isAfter(today, "day");
          const isBFuture = dateB.isAfter(today, "day");

         1. ถ้า A คือวันนี้ และ B ไม่ใช่ -> A ขึ้นก่อน
          if (isAToday && !isBToday) return -1;
         2. ถ้า B คือวันนี้ และ A ไม่ใช่ -> B ขึ้นก่อน
          if (isBToday && !isAToday) return 1;

         3. ถ้าทั้งคู่คือวันนี้ -> เรียงตามเวลาจากน้อยไปมาก
          if (isAToday && isBToday) return dateA.valueOf() - dateB.valueOf();

         4. ถ้า A อยู่ในอนาคต และ B ไม่ใช่ (เป็นอดีต) -> A ขึ้นก่อน
          if (isAFuture && !isBFuture) return -1;
         5. ถ้า B อยู่ในอนาคต และ A ไม่ใช่ (เป็นอดีต) -> B ขึ้นก่อน
          if (!isAFuture && isBFuture) return 1;

         6. ถ้าทั้งคู่อยู่ในอนาคต -> เรียงวันที่จากน้อยไปมาก
          if (isAFuture && isBFuture) return dateA.valueOf() - dateB.valueOf();

         7. ถ้าทั้งคู่เป็นอดีต -> เรียงวันที่จากมากไปน้อย (ล่าสุดก่อน)
          return dateB.valueOf() - dateA.valueOf();

        case "date_asc":
          return new Date(a.dateTime) - new Date(b.dateTime);

        case "patient_asc":
          return (userNames[a.userID] || "").localeCompare(
            userNames[b.userID] || "",
            "th"
          );

        case "treatment_asc":
          return (treatmentNames[a.treatmentID] || "").localeCompare(
            treatmentNames[b.treatmentID] || "",
            "th"
          );

        case "dentist_asc":
          return (dentistNames[a.dentistID] || "").localeCompare(
            dentistNames[b.dentistID] || "",
            "th"
          );

        case "date_desc":
        default:
          return new Date(b.dateTime) - new Date(a.dateTime);
      }
    });

    return sortedAppointments;
  };

 ✅ Table View Component
  const TableView = ({ appointments }) => {
   กำหนดความสูงของแต่ละแถว
    const ROW_HEIGHT = 88;ปรับค่านี้ให้ตรงกับความสูงของ <tr> ของคุณ

   Component สำหรับ Render แต่ละแถว
    const Row = ({ index, style }) => {
      const appointment = appointments[index];
      if (!appointment) return null;ป้องกัน error

      return (
        <div style={style} className="table-row-virtual">
          <div
            className="table-cell-virtual cursor-pointer hover:bg-gray-50 rounded p-2 transition-colors"
            style={{ width: "15%" }}
            onClick={() => handleOpenAppointmentDetail(appointment)}
          >
            {" "}
            {/* Patient */}
            <div
              className="flex items-center space-x-3 cursor-pointer hover:bg-blue-50 rounded-lg p-2 transition-colors"
              onClick={() => handleOpenPatientDetail(appointment.userID)}
            >
              <img
                src={userImages[appointment.userID]}
                alt="Patient"
                className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
              />
              <div>
                <p className="font-semibold text-gray-900 font-body truncate">
                  {userNames[appointment.userID]}
                </p>
                <p className="text-sm text-gray-500 font-body flex items-center">
                  <BsPhone className="mr-1" />
                  {userPhoneNumbers[appointment.userID]}
                </p>
              </div>
            </div>
          </div>
          <div className="table-cell-virtual" style={{ width: "15%" }}>
            {" "}
            {/* Treatment */}
            <p className="font-medium text-gray-900 font-body">
              {treatmentNames[appointment.treatmentID]}
            </p>
          </div>
          <div className="table-cell-virtual" style={{ width: "15%" }}>
            {" "}
            {/* Dentist */}
            <p className="font-medium text-gray-900 font-body">
              ทพ. {dentistNames[appointment.dentistID]}
            </p>
          </div>
          <div className="table-cell-virtual" style={{ width: "20%" }}>
            {" "}
            {/* DateTime */}
            <div>
              <p className="font-medium text-gray-900 font-body">
                {new Date(appointment.dateTime).toLocaleDateString("th-TH")}
              </p>
              <p className="text-sm text-gray-500 font-body">
                {new Date(appointment.dateTime).toLocaleTimeString("th-TH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                น.
              </p>
            </div>
          </div>
          <div className="table-cell-virtual" style={{ width: "10%" }}>
            {" "}
            {/* Status */}
            {getStatusBadge(appointment.status)}
          </div>
          <div
            className="table-cell-virtual text-center"
            style={{ width: "15%" }}
          >
            {" "}
            {/* Actions */}
            {activeTab === "ยังไม่อนุมัติ" && (
              <>
                <button
                  className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg transition-colors font-body"
                  onClick={
                    () =>
                      handleUpdateStatusWithConfirmation(
                        appointment._id,
                        "ไม่อนุมัติ"
                      )<-- แก้ไขตรงนี้
                  }
                >
                  ปฏิเสธ
                </button>
                <button
                  className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg transition-colors font-body"
                  onClick={
                    () =>
                      handleUpdateStatusWithConfirmation(
                        appointment._id,
                        "อนุมัติแล้ว"
                      )<-- แก้ไขตรงนี้
                  }
                >
                  อนุมัติ
                </button>
              </>
            )}
            {activeTab === "อนุมัติแล้ว" && (
              <>
                <button
                  className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg transition-colors font-body"
                  onClick={
                    () =>
                      handleUpdateStatusWithConfirmation(
                        appointment._id,
                        "ยกเลิก"
                      )<-- แก้ไขตรงนี้
                  }
                >
                  ยกเลิก
                </button>
                <button
                  className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded-lg transition-colors font-body"
                  onClick={() => openRescheduleModal(appointment._id)}
                >
                  เลื่อนการนัดหมาย
                </button>
              </>
            )}{" "}
          </div>
        </div>
      );
    };

    return (
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-200">
        {/* Table Header */}
        <div className="table-header-virtual bg-gradient-to-r from-gray-50 to-gray-100">
          <div className="th-virtual" style={{ width: "25%" }}>
            ผู้ป่วย
          </div>
          <div className="th-virtual" style={{ width: "15%" }}>
            การรักษา
          </div>
          <div className="th-virtual" style={{ width: "15%" }}>
            ทันตแพทย์
          </div>
          <div className="th-virtual" style={{ width: "20%" }}>
            วันที่และเวลา
          </div>
          <div className="th-virtual" style={{ width: "10%" }}>
            สถานะ
          </div>
          <div className="th-virtual text-center" style={{ width: "15%" }}>
            จัดการ
          </div>
        </div>

        {/* Virtualized List */}
        <List
          height={600}ความสูงของพื้นที่แสดงผล (ปรับได้)
          itemCount={appointments.length}
          itemSize={ROW_HEIGHT}
          width={"100%"}
        >
          {Row}
        </List>
      </div>
    );
  };

  const IndividualPatientHeader = ({ patient }) => {
    const patientAppointments = appointments.filter(
      (app) => app.userID === patient._id
    );
    const completedAppointments = patientAppointments.filter(
      (app) => app.status === "เคลียร์แล้ว"
    ).length;
    const upcomingAppointments = patientAppointments.filter(
      (app) =>
        app.status === "อนุมัติแล้ว" && new Date(app.dateTime) > new Date()
    ).length;
    const totalSpent = patientAppointments
      .filter((app) => app.status === "เคลียร์แล้ว")
      .reduce((sum, app) => {
        const treatment = treatments.find((t) => t._id === app.treatmentID);
        return sum + (treatment?.price || 0);
      }, 0);

    return (
      <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-8 mb-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <img
              src={patient.profilePic || "/images/defaultProfilePic.png"}
              alt={patient.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
            <div>
              <h2 className="text-3xl font-bold font-body mb-2">
                {patient.name}
              </h2>
              <div className="flex items-center space-x-4 text-blue-100">
                <span className="flex items-center font-body">
                  <BsPhone className="mr-2" />
                  {patient.tel}
                </span>
                {patient.email && (
                  <span className="flex items-center font-body">
                    <BsEnvelope className="mr-2" />
                    {patient.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 text-center">
            <div className="bg-white bg-opacity-20 rounded-xl p-4">
              <div className="text-3xl font-bold font-body">
                {patientAppointments.length}
              </div>
              <div className="text-blue-100 text-sm font-body">
                การนัดหมายทั้งหมด
              </div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-xl p-4">
              <div className="text-3xl font-bold font-body">
                {completedAppointments}
              </div>
              <div className="text-blue-100 text-sm font-body">
                เสร็จสิ้นแล้ว
              </div>
            </div>
            <div className="bg-white bg-opacity-20 rounded-xl p-4">
              <div className="text-3xl font-bold font-body">
                ฿{totalSpent.toLocaleString()}
              </div>
              <div className="text-blue-100 text-sm font-body">ยอดใช้จ่าย</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const filteredAppointments = getFilteredAppointments();

  return (
    <>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* ✅ Enhanced Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                การนัดหมาย
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการการนัดหมายของคลินิกทันตกรรม
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
            >
              <div className="flex items-center space-x-3">
                <BsPlus
                  size={24}
                  className="transition-transform group-hover:rotate-90 duration-300"
                />
                <span>เพิ่มการนัดหมายใหม่</span>
              </div>
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </button>
          </div>

          {/* ✅ Enhanced Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="ผู้ป่วยวันนี้"
              value={todayPatients}
              subtitle={`ตรวจนับล่าสุด ${new Date().toLocaleTimeString(
                "th-TH",
                { hour: "2-digit", minute: "2-digit" }
              )} น.`}
              icon={<BsFillPersonFill />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="ผู้ป่วยทั้งหมด"
              value={totalPatients}
              subtitle={`ผู้ป่วยใหม่เดือนนี้ ${
                patients.filter((p) => {
                  const d = new Date(p.createdAt);
                  const now = new Date();
                  return (
                    d.getMonth() === now.getMonth() &&
                    d.getFullYear() === now.getFullYear()
                  );
                }).length
              } คน`}
              icon={<BsFillPeopleFill />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="คำขอรอพิจารณา"
              value={pendingRequests}
              subtitle={pendingRequests > 0 ? "ตรวจสอบด่วน!" : "เคลียร์แล้ว"}
              icon={<BsFileText />}
              colorTheme="pink"
            />
            <AnimatedStatCard
              title="ยกเลิกการนัดหมาย"
              value={cancelledAppointments}
              subtitle={`คิดเป็น ${
                appointments.length
                  ? Math.round(
                      (cancelledAppointments / appointments.length) * 100
                    )
                  : 0
              }% ของนัดหมาย`}
              icon={<BsCalendar2X />}
              colorTheme="red"
            />
          </div>

          {/* ✅ Enhanced Tabs with proper border-bottom and counts */}
          <div className="mb-10">
            <div className="border-b border-gray-200">
              <nav
                className="-mb-px flex space-x-8 overflow-x-auto"
                aria-label="Tabs"
              >
                {[
                  {
                    key: "ยังไม่อนุมัติ",
                    label: "ยังไม่อนุมัติ",
                    color: "orange",
                    icon: <BsClock />,
                  },
                  {
                    key: "อนุมัติแล้ว",
                    label: "อนุมัติแล้ว",
                    color: "green",
                    icon: <BsCalendar />,
                  },
                  {
                    key: "ยกเลิกคำขอ",
                    label: "ยกเลิกคำขอ",
                    color: "red",
                    icon: <BsX />,
                  },
                  {
                    key: "การนัดหมายที่สำเร็จแล้ว",
                    label: "สำเร็จแล้ว",
                    color: "blue",
                    icon: <BsFileText />,
                  },
                  {
                    key: "หมดอายุ",เพิ่มแท็บหมดอายุ
                    label: "หมดอายุ",
                    color: "gray",
                    icon: <BsCalendar2X />,
                  },
                  {
                    key: "ทั้งหมด",
                    label: "ทั้งหมด",
                    color: "gray",
                    icon: <BsFilter />,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => handleTabClick(tab.key)}
                    className={`
                      group relative rounded-md whitespace-nowrap py-4 px-6 border-b-3 font-semibold text-sm transition-all duration-300 ease-in-out flex items-center space-x-3
                      ${
                        activeTab === tab.key
                          ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50 rounded-md`
                          : "border-transparent text-gray-500 rounded-md hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                      }

                      
                    `}
                  >
                    <span
                      className={`transition-colors rounded-md ${
                        activeTab === tab.key
                          ? `text-${tab.color}-600 rounded-md`
                          : "text-gray-400 rounded-md"
                      }`}
                    >
                      {tab.icon}
                    </span>
                    <span className="font-body">{tab.label}</span>
                    <span
                      className={`
                      inline-flex items-center justify-center px-3 py-1 text-xs font-bold leading-none text-white rounded-full transition-all duration-300
                      ${
                        activeTab === tab.key
                          ? `bg-${tab.color}-500 shadow-lg transform scale-110`
                          : "bg-gray-400 group-hover:bg-gray-500"
                      }
                    `}
                    >
                      {tabCounts[tab.key]}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* เพิ่มหลังจาก Enhanced Tabs */}
          <div className="mb-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              {/* View Mode Selection (เหมือนเดิม) */}
              <div className="flex items-center space-x-4">
                <label className="text-sm font-semibold text-gray-700 font-body">
                  โหมดการแสดงผล:
                </label>
                <div className="flex items-center space-x-2 bg-white rounded-xl p-1 border border-gray-300">
                  <button
                    onClick={() => {
                      setViewMode("all");
                      setSelectedPatientForView(null);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 font-body ${
                      viewMode === "all"
                        ? "bg-blue-500 text-white shadow-md"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    ทั้งหมด
                  </button>
                  <button
                    onClick={() => setViewMode("individual")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 font-body ${
                      viewMode === "individual"
                        ? "bg-blue-500 text-white shadow-md"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    รายบุคคล
                  </button>
                </div>
              </div>

              {/* Patient Selector (แสดงเมื่อเลือก individual) */}
              {viewMode === "individual" && (
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-semibold text-gray-700 font-body">
                    เลือกผู้ป่วย:
                  </label>
                  <div className="relative">
                    <button
                      onClick={() =>
                        setShowPatientSelector(!showPatientSelector)
                      }
                      className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      {selectedPatientForView ? (
                        <>
                          <img
                            src={
                              selectedPatientForView.profilePic ||
                              "/images/defaultProfilePic.png"
                            }
                            alt={selectedPatientForView.name}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span className="font-body text-sm">
                            {selectedPatientForView.name}
                          </span>
                        </>
                      ) : (
                        <span className="font-body text-sm text-gray-500">
                          เลือกผู้ป่วย
                        </span>
                      )}
                      <BsChevronDown
                        className={`transition-transform ${
                          showPatientSelector ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {showPatientSelector && (
                      <div className="absolute top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-80 overflow-y-auto">
                        <div className="p-3 border-b border-gray-200">
                          <input
                            type="text"
                            placeholder="ค้นหาผู้ป่วย..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-body"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {patients
                            .filter(
                              (patient) =>
                                patient.name
                                  .toLowerCase()
                                  .includes(searchQuery.toLowerCase()) ||
                                patient.tel?.includes(searchQuery) ||
                                patient.email
                                  ?.toLowerCase()
                                  .includes(searchQuery.toLowerCase())
                            )
                            .map((patient) => (
                              <div
                                key={patient._id}
                                onClick={() => {
                                  setSelectedPatientForView(patient);
                                  setShowPatientSelector(false);
                                  setSearchQuery("");
                                }}
                                className="flex items-center space-x-3 p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                              >
                                <img
                                  src={
                                    patient.profilePic ||
                                    "/images/defaultProfilePic.png"
                                  }
                                  alt={patient.name}
                                  className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                                />
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900 font-body text-sm">
                                    {patient.name}
                                  </p>
                                  <p className="text-gray-500 text-xs font-body">
                                    {patient.tel}
                                  </p>
                                </div>
                                <div className="text-xs text-gray-400 font-body">
                                  {
                                    appointments.filter(
                                      (app) => app.userID === patient._id
                                    ).length
                                  }{" "}
                                  นัด
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Display Mode Toggle (เหมือนเดิม) */}
              <div className="flex items-center space-x-4">
                <label className="text-sm font-semibold text-gray-700 font-body">
                  รูปแบบ:
                </label>
                <div className="flex items-center space-x-2 bg-white rounded-xl p-1 border border-gray-300">
                  <button
                    onClick={() => setDisplayMode("card")}
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      displayMode === "card"
                        ? "bg-purple-500 text-white shadow-md"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    title="แสดงแบบการ์ด"
                  >
                    <div className="grid grid-cols-2 gap-1 w-4 h-4">
                      <div className="bg-current rounded-sm"></div>
                      <div className="bg-current rounded-sm"></div>
                      <div className="bg-current rounded-sm"></div>
                      <div className="bg-current rounded-sm"></div>
                    </div>
                  </button>
                  <button
                    onClick={() => setDisplayMode("table")}
                    className={`p-2 rounded-lg transition-all duration-300 ${
                      displayMode === "table"
                        ? "bg-purple-500 text-white shadow-md"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    title="แสดงแบบตาราง"
                  >
                    <div className="space-y-1 w-4 h-4">
                      <div className="bg-current h-1 rounded-sm"></div>
                      <div className="bg-current h-1 rounded-sm"></div>
                      <div className="bg-current h-1 rounded-sm"></div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* ✅ Filter & Sort Buttons - ใหม่ */}
            <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-4">
                {/* Filter Button */}
                <div className="relative" ref={filterRef}>
                  <button
                    onClick={() => {
                      setShowFilterDropdown(!showFilterDropdown);
                      setShowSortDropdown(false);
                    }}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 font-body ${
                      getActiveFiltersCount() > 0
                        ? "bg-blue-500 text-white shadow-lg hover:bg-blue-600"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <BsFilter size={18} />
                    <span>กรองข้อมูล</span>
                    {getActiveFiltersCount() > 0 && (
                      <span className="bg-white text-blue-500 px-2 py-1 rounded-full text-xs font-bold">
                        {getActiveFiltersCount()}
                      </span>
                    )}
                    <BsChevronDown
                      className={`transition-transform ${
                        showFilterDropdown ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Filter Dropdown */}
                  {showFilterDropdown && (
                    <div className="absolute top-full mt-2 left-0 w-96 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 p-6">
                      <h4 className="font-bold text-lg text-gray-800 mb-4 font-body">
                        🔍 กรองข้อมูล
                      </h4>

                      <div className="space-y-4">
                        {/* Search */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            ค้นหา
                          </label>
                          <div className="relative">
                            <BsSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              placeholder="ค้นหาผู้ป่วย, การรักษา, ทันตแพทย์..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-body text-sm"
                            />
                          </div>
                        </div>

                        {/* Treatment Filter */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            รายการรักษา
                          </label>
                          <select
                            value={filterTreatment}
                            onChange={(e) => setFilterTreatment(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-body text-sm"
                          >
                            <option value="">ทุกรายการรักษา</option>
                            {treatments.map((treatment) => (
                              <option key={treatment._id} value={treatment._id}>
                                {treatment.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Dentist Filter */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            ทันตแพทย์
                          </label>
                          <select
                            value={filterDentist}
                            onChange={(e) => setFilterDentist(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-body text-sm"
                          >
                            <option value="">ทุกทันตแพทย์</option>
                            {allDentists.map((dentist) => (
                              <option key={dentist._id} value={dentist._id}>
                                {dentist.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Date Filter */}
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            วันที่
                          </label>
                          <input
                            type="date"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-body text-sm"
                          />
                        </div>

                        {/* Clear Filters */}
                        <div className="flex space-x-2 pt-4 border-t border-gray-200">
                          <button
                            onClick={() => {
                              setSearchTerm("");
                              setFilterTreatment("");
                              setFilterDentist("");
                              setFilterDate("");
                            }}
                            className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-body"
                          >
                            ล้างทั้งหมด
                          </button>
                          <button
                            onClick={() => setShowFilterDropdown(false)}
                            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-body"
                          >
                            ปิด
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sort Button */}
                <div className="relative" ref={sortRef}>
                  <button
                    onClick={() => {
                      setShowSortDropdown(!showSortDropdown);
                      setShowFilterDropdown(false);
                    }}
                    className="flex items-center space-x-2 px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 font-body font-semibold"
                  >
                    <BsCalendar size={18} />
                    <span>
                      {sortOption === "date_upcoming" && "ใกล้จะถึงก่อน"}
                      {sortOption === "date_desc" && "ล่าสุดไปเก่าสุด"}
                      {sortOption === "date_asc" && "เก่าสุดไปล่าสุด"}
                      {sortOption === "patient_asc" && "ชื่อผู้ป่วย"}
                      {sortOption === "treatment_asc" && "รายการรักษา"}
                      {sortOption === "dentist_asc" && "ชื่อทันตแพทย์"}
                    </span>
                    <BsChevronDown
                      className={`transition-transform ${
                        showSortDropdown ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Sort Dropdown */}
                  {showSortDropdown && (
                    <div className="absolute top-full mt-2 left-0 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 p-4">
                      <h4 className="font-bold text-lg text-gray-800 mb-4 font-body">
                        📊 เรียงลำดับ
                      </h4>

                      <div className="space-y-2">
                        {[
                          {
                            value: "date_upcoming",
                            label: "วันที่: ใกล้จะถึงก่อน",
                            icon: "🔜",
                          },
                          {
                            value: "date_desc",
                            label: "วันที่: ล่าสุดไปเก่าสุด",
                            icon: "📅",
                          },
                          {
                            value: "date_asc",
                            label: "วันที่: เก่าสุดไปล่าสุด",
                            icon: "📆",
                          },
                          {
                            value: "patient_asc",
                            label: "ชื่อผู้ป่วย: ก-ฮ",
                            icon: "👤",
                          },
                          {
                            value: "treatment_asc",
                            label: "รายการรักษา: ก-ฮ",
                            icon: "🦷",
                          },
                          {
                            value: "dentist_asc",
                            label: "ชื่อทันตแพทย์: ก-ฮ",
                            icon: "👨‍⚕️",
                          },
                        ].map((sort) => (
                          <button
                            key={sort.value}
                            onClick={() => {
                              setSortOption(sort.value);
                              setShowSortDropdown(false);
                            }}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all font-body text-left ${
                              sortOption === sort.value
                                ? "bg-blue-500 text-white shadow-md"
                                : "hover:bg-gray-100 text-gray-700"
                            }`}
                          >
                            <span className="text-lg">{sort.icon}</span>
                            <span className="font-medium">{sort.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Active Filters Display */}
              {getActiveFiltersCount() > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-gray-700 font-body">
                    กรองอยู่:
                  </span>

                  {searchTerm && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-body">
                      🔍 "{searchTerm.substring(0, 10)}
                      {searchTerm.length > 10 ? "..." : ""}"
                      <button
                        onClick={() => setSearchTerm("")}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <BsX size={14} />
                      </button>
                    </span>
                  )}

                  {filterTreatment && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-body">
                      🦷 {treatmentNames[filterTreatment]?.substring(0, 15)}
                      {treatmentNames[filterTreatment]?.length > 15
                        ? "..."
                        : ""}
                      <button
                        onClick={() => setFilterTreatment("")}
                        className="text-green-600 hover:text-green-800"
                      >
                        <BsX size={14} />
                      </button>
                    </span>
                  )}

                  {filterDentist && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-body">
                      👨‍⚕️ {dentistNames[filterDentist]}
                      <button
                        onClick={() => setFilterDentist("")}
                        className="text-purple-600 hover:text-purple-800"
                      >
                        <BsX size={14} />
                      </button>
                    </span>
                  )}

                  {filterDate && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-body">
                      📅 {new Date(filterDate).toLocaleDateString("th-TH")}
                      <button
                        onClick={() => setFilterDate("")}
                        className="text-orange-600 hover:text-orange-800"
                      >
                        <BsX size={14} />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Content with slide animation */}
          <div
            className={`transition-all duration-500 ease-in-out ${
              isTabChanging
                ? "opacity-0 transform translate-x-4"
                : "opacity-100 transform translate-x-0"
            }`}
          >
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-gray-400 text-8xl mb-6">📅</div>
                <h3 className="text-2xl font-semibold text-gray-600 mb-3 font-body">
                  ไม่มีการนัดหมาย
                </h3>
                <p className="text-gray-500 font-body">
                  {viewMode === "individual" && selectedPatientForView
                    ? `ไม่พบการนัดหมายของ ${selectedPatientForView.name} ในหมวดหมู่นี้`
                    : "ไม่พบการนัดหมายในหมวดหมู่นี้"}
                </p>
                {viewMode === "individual" && (
                  <button
                    onClick={() => {
                      setViewMode("all");
                      setSelectedPatientForView(null);
                    }}
                    className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-body"
                  >
                    ดูการนัดหมายทั้งหมด
                  </button>
                )}
              </div>
            ) : displayMode === "table" ? (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block">
                  <TableView appointments={filteredAppointments} />
                </div>
                {/* Mobile Table */}
                <div className="md:hidden">
                  <MobileTableView appointments={filteredAppointments} />
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3 animate-fadeIn">
                {filteredAppointments.map((appointment, index) => (
                  <div
                    key={appointment._id}
                    className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 border border-gray-100 overflow-hidden"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Status Indicator */}
                    <div
                      className={`h-2 ${
                        appointment.status === "อนุมัติแล้ว"
                          ? "bg-gradient-to-r from-green-400 to-green-600"
                          : appointment.status === "กำลังพิจารณา"
                          ? "bg-gradient-to-r from-orange-400 to-orange-600"
                          : appointment.status === "เคลียร์แล้ว"
                          ? "bg-gradient-to-r from-blue-400 to-blue-600"
                          : "bg-gradient-to-r from-red-400 to-red-600"
                      }`}
                    ></div>

                    <div className="p-8">
                      <div
                        className="cursor-pointer hover:bg-gray-50 rounded-lg transition-colors p-2 -m-2"
                        onClick={() => handleOpenAppointmentDetail(appointment)}
                      >
                        {/* Header */}
                        <div className="flex justify-between items-start mb-6">
                          <div className="bg-gray-100 px-4 py-2 rounded-full">
                            <p className="font-body text-sm text-gray-600 font-medium">
                              ID: {appointment._id.substring(0, 8)}...
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-body text-xs text-gray-500">
                              ทันตแพทย์
                            </p>
                            <p className="font-semibold text-gray-800 font-body">
                              ทพ. {dentistNames[appointment.dentistID]}
                            </p>
                          </div>
                        </div>

                        {/* Patient Info */}
                        <div
                          className="flex items-center space-x-4 mb-6 cursor-pointer hover:bg-blue-50 rounded-xl transition p-2"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenPatientDetail(appointment.userID);
                          }}
                        >
                          <div className="relative">
                            <img
                              src={userImages[appointment.userID]}
                              alt="Patient"
                              className="w-20 h-20 rounded-full border-4 border-white shadow-lg object-cover"
                            />
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1">
                            <p className="text-gray-500 font-body text-sm mb-1">
                              ชื่อผู้ป่วย
                            </p>
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-body font-bold text-xl text-gray-800">
                                {userNames[appointment.userID]}
                              </p>
                              {/* Status Badge ข้างชื่อ สำหรับ tab ทั้งหมด */}
                              {activeTab === "ทั้งหมด" && (
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium font-body ${
                                    appointment.status === "อนุมัติแล้ว"
                                      ? "bg-green-100 text-green-800"
                                      : appointment.status === "กำลังพิจารณา"
                                      ? "bg-orange-100 text-orange-800"
                                      : appointment.status === "ยกเลิก" ||
                                        appointment.status === "ไม่อนุมัติ"
                                      ? "bg-red-100 text-red-800"
                                      : appointment.status === "เคลียร์แล้ว"
                                      ? "bg-blue-100 text-blue-800"
                                      : appointment.status === "หมดอายุ"เพิ่มสถานะหมดอายุ
                                      ? "bg-gray-100 text-gray-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {appointment.status}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center text-gray-500 text-sm">
                              <BsPhone className="mr-2" />
                              <span className="font-body">
                                {userPhoneNumbers[appointment.userID]}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Treatment & Date Info */}
                        <div className="space-y-4 mb-8">
                          <div className="bg-gray-50 rounded-2xl p-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-gray-500 font-body text-xs mb-1">
                                  รายการรักษา
                                </p>
                                <p className="font-body font-semibold text-gray-800">
                                  {treatmentNames[appointment.treatmentID]}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-gray-500 font-body text-xs mb-1">
                                  วันที่ส่งคำขอ
                                </p>
                                <p className="font-body text-gray-800">
                                  {new Date(
                                    appointment.createdAt
                                  ).toLocaleDateString("th-TH")}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-blue-50 rounded-2xl p-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-blue-600 font-body text-xs mb-1">
                                  วันที่นัดหมาย
                                </p>
                                <p className="font-body font-semibold text-blue-800">
                                  {new Date(
                                    appointment.dateTime
                                  ).toLocaleDateString("th-TH")}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-blue-600 font-body text-xs mb-1">
                                  เวลา
                                </p>
                                <p className="font-body font-semibold text-blue-800">
                                  {new Date(
                                    appointment.dateTime
                                  ).toLocaleTimeString("th-TH", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}{" "}
                                  น.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                      </div>
                      <div onClick={(e) => e.stopPropagation()}>
                        {activeTab === "ยังไม่อนุมัติ" && (
                          <div className="flex space-x-3">
                            <button
                              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                              onClick={() =>
                                handleUpdateStatusWithConfirmation(
                                  appointment._id,
                                  "ไม่อนุมัติ"<-- แก้ไขตรงนี้
                                )
                              }
                            >
                              ไม่อนุมัติ
                            </button>
                            <button
                              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                              onClick={() =>
                                handleUpdateStatusWithConfirmation(
                                  appointment._id,
                                  "อนุมัติแล้ว"<-- แก้ไขตรงนี้
                                )
                              }
                            >
                              อนุมัติ
                            </button>
                          </div>
                        )}
                        {activeTab === "อนุมัติแล้ว" && (
                          <div className="flex space-x-3">
                            <button
                              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                              onClick={() =>
                                updateAppointmentStatus(
                                  appointment._id,
                                  "ยกเลิก"
                                )
                              }
                            >
                              ยกเลิก
                            </button>
                            <button
                              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                              onClick={() =>
                                openRescheduleModal(appointment._id)
                              }
                            >
                              เลื่อนการนัดหมาย
                            </button>
                          </div>
                        )}{" "}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* ✅ Enhanced Modal */}
      {modalOpen && (
        <div
          className={`fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-9999 p-4 modal-backdrop ${
            isClosing ? "out" : ""
          }`}
        >
          <div
            className={`bg-white mt-10 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto scrollbar-hide modal-content ${
              isClosing ? "out" : ""
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex z-50 justify-between items-center rounded-t-3xl backdrop-blur-sm">
              <div>
                <h3 className="font-bold text-2xl text-gray-800 font-body">
                  เพิ่มการนัดหมายใหม่
                </h3>
                <p className="text-gray-500 text-sm mt-1 font-body">
                  กรุณากรอกข้อมูลการนัดหมายด้านล่าง
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              >
                <BsX size={28} />
              </button>
            </div>

            <div className="px-8 py-8 space-y-8">
              {/* Patient Selection */}
              <div className="relative" ref={searchRef}>
                <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                  <BsPerson className="mr-2 text-blue-500" />
                  เลือกคนไข้
                </label>
                <div className="relative">
                  <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="ค้นหาชื่อ, เบอร์โทร, หรืออีเมลคนไข้..."
                    className="w-full pl-12 pr-4 py-2.5 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body text-base"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setShowPatientDropdown(true)}
                  />
                </div>

                {showPatientDropdown && filteredPatients.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-xl mt-2 max-h-80 overflow-y-auto shadow-2xl">
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient._id}
                        onClick={() => handlePatientSelect(patient)}
                        className="px-6 py-4 hover:bg-blue-50 cursor-pointer flex items-center space-x-4 transition-colors border-b border-gray-100 last:border-b-0"
                      >
                        <img
                          src={
                            patient.profilePic ||
                            "/images/defaultProfilePic.png"
                          }
                          alt={patient.name}
                          className="w-14 h-14 rounded-full object-cover border-2 border-gray-200"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 font-body">
                            {patient.name}
                          </p>
                          <div className="flex items-center text-gray-500 text-sm space-x-4">
                            <span className="flex items-center">
                              <BsPhone className="mr-1" />
                              {patient.tel}
                            </span>
                            {patient.email && (
                              <span className="flex items-center">
                                <BsEnvelope className="mr-1" />
                                {patient.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Treatment Selection */}
              <div className="relative">
                <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                  <PiTooth className="mr-2 text-green-500" />
                  เลือกรายการรักษา
                </label>
                <select
                  onChange={(e) => handleTreatmentSelect(e.target.value)}
                  className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
                  value={selectedTreatment?._id || ""}
                >
                  <option value="">เลือกการรักษา</option>
                  {treatments.map((treatment) => (
                    <option key={treatment._id} value={treatment._id}>
                      {treatment.name} - ฿{treatment.price?.toLocaleString()} (
                      {treatment.duration} นาที)
                    </option>
                  ))}
                </select>

                {/* ลูกศร dropdown */}
                <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
                  <BsChevronDown />
                </div>
              </div>

              <div className="mb-6 bg-gray-50 rounded-xl p-4">
                <label className="block text-sm font-bold text-gray-700 mb-3 font-body">
                  โหมดการจอง
                </label>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setBookingMode("form")}
                    className={`flex-1 py-3 px-4 rounded-xl font-body font-medium transition-all ${
                      bookingMode === "form"
                        ? "bg-blue-500 text-white shadow-lg"
                        : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    📝 แบบฟอร์ม
                    <div className="text-xs mt-1 opacity-75">
                      เหมาะสำหรับการจองเร็ว
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingMode("calendar")}
                    className={`flex-1 py-3 px-4 rounded-xl font-body font-medium transition-all ${
                      bookingMode === "calendar"
                        ? "bg-purple-500 text-white shadow-lg"
                        : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    📅 ปฏิทิน
                    <div className="text-xs mt-1 opacity-75">
                      เห็นภาพรวมตารางเวลา
                    </div>
                  </button>
                </div>
              </div>

              {/* แสดงปุ่มเปิดปฏิทินเมื่อเลือกโหมด calendar */}
              {bookingMode === "calendar" &&
                selectedPatient &&
                selectedTreatment && (
                  <div className="mb-6">
                    <button
                      type="button"
                      onClick={loadCalendarData}
                      className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-body font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg"
                    >
                      🗓️ เปิดปฏิทินเลือกเวลา
                      <div className="text-sm mt-1 opacity-90">
                        สำหรับ {selectedPatient.name} - {selectedTreatment.name}
                      </div>
                    </button>
                  </div>
                )}

              {/* Dentist Selection */}

              {bookingMode === "form" && (
                <div className="relative">
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                      <BsPerson className="mr-2 text-purple-500" />
                      เลือกทันตแพทย์
                    </label>
                    <select
                      onChange={(e) => handleDentistSelect(e.target.value)}
                      className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
                      value={selectedDentist?._id || ""}
                      disabled={!selectedTreatment}
                    >
                      <option value="">เลือกทันตแพทย์</option>
                      {dentists.map((dentist) => (
                        <option key={dentist._id} value={dentist._id}>
                          {dentist.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
                      <BsChevronDown />
                    </div>
                  </div>{" "}
                </div>
              )}
              {bookingMode === "form" && (
                <div className="relative">
                  {/* Date Selection */}
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                      <BsCalendar className="mr-2 text-orange-500" />
                      เลือกวันที่
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        className="w-full pl-12 pr-4 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 font-body text-base"
                        value={selectedDate}
                        onChange={(e) => handleDateSelect(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                        disabled={!selectedDentist}
                      />
                      <BsCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>

                    {/* แสดงวันที่ที่มีเวลาว่าง */}
                    {selectedDentist && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {availableDates.map((date) => (
                          <button
                            key={date}
                            onClick={() => handleDateSelect(date)}
                            className={`px-3 py-1 font-body text-sm rounded-lg border ${
                              selectedDate === date
                                ? "bg-blue-500 text-white border-blue-500"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50"
                            }`}
                          >
                            {moment(date).format("D MMM")}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>{" "}
                </div>
              )}

              {bookingMode === "form" && (
                <div className="relative">
                  {/* Time Selection */}
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                      <BsClock className="mr-2 text-red-500" />
                      เลือกเวลา
                    </label>
                    <select
                      className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      disabled={availableTimes.length === 0}
                    >
                      <option value="">เลือกเวลา</option>
                      {availableTimes.map((time, index) => (
                        <option key={index} value={time}>
                          {time} น.
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
                      <BsChevronDown />
                    </div>
                    {selectedDentist &&
                      selectedDate &&
                      availableTimes.length === 0 && (
                        <p className="text-red-500 text-sm mt-2 font-body">
                          ไม่มีช่วงเวลาว่างในวันที่เลือก
                          (รายการรักษานี้ใช้เวลารักษา 60 นาที)
                        </p>
                      )}
                  </div>{" "}
                </div>
              )}

              {/* Appointment Overview */}
              {selectedPatient &&
                selectedTreatment &&
                selectedDentist &&
                selectedDate &&
                selectedTime && (
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-8 border border-blue-200 shadow-lg">
                    <h4 className="font-bold text-xl text-blue-800 mb-6 font-body flex items-center">
                      <BsFileText className="mr-3 text-blue-600" />
                      ภาพรวมการนัดหมาย
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-4">
                          <img
                            src={
                              selectedPatient.profilePic ||
                              "/images/defaultProfilePic.png"
                            }
                            alt={selectedPatient.name}
                            className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                          />
                          <div>
                            <p className="text-gray-600 text-sm font-body">
                              คนไข้
                            </p>
                            <p className="font-bold text-lg text-gray-800 font-body">
                              {selectedPatient.name}
                            </p>
                            <p className="text-gray-500 text-sm font-body">
                              {selectedPatient.tel}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-body">
                            การรักษา
                          </span>
                          <span className="font-semibold text-gray-800 font-body">
                            {selectedTreatment.name}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-600 font-body">
                            ทันตแพทย์
                          </span>
                          <span className="font-semibold text-gray-800 font-body">
                            {selectedDentist.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-body">
                            วันที่
                          </span>
                          <span className="font-semibold text-gray-800 font-body">
                            {new Date(selectedDate).toLocaleDateString("th-TH")}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-body">เวลา</span>
                          <span className="font-semibold text-gray-800 font-body">
                            {selectedTime} น.
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-body">ห้อง</span>
                          <span className="font-semibold text-gray-800 font-body">
                            {selectedRoom}
                          </span>
                        </div>
                        <div className="flex justify-between border-t pt-3">
                          <span className="text-gray-600 font-body">ราคา</span>
                          <span className="font-bold text-2xl text-green-600 font-body">
                            ฿{selectedTreatment.price?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-8 py-6 flex justify-end space-x-4 rounded-b-3xl border-t border-gray-200">
              <button
                type="button"
                onClick={() => handleModalClose()}
                className="px-8 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors font-body font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveAppointment}
                disabled={
                  !selectedPatient ||
                  !selectedTreatment ||
                  !selectedDentist ||
                  !selectedDate ||
                  !selectedTime ||
                  loading
                }
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl transition-all duration-300 font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <BsPlus />
                    <span>เพิ่มการนัดหมาย</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {showCalendarBooking && (
        <div
          className={`fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-[10000] p-4 modal-backdrop ${
            isClosing ? "out" : ""
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden modal-content ${
              isClosing ? "out" : ""
            }`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-6 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-bold font-body">
                  เลือกเวลานัดหมาย
                </h3>
                <p className="text-purple-100 font-body mt-1">
                  {selectedPatient.name} - {selectedTreatment.name} (
                  {selectedTreatment.duration} นาที)
                </p>
              </div>
              <button
                onClick={handleCloseCalendarBooking}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all"
              >
                <BsX className="text-2xl" />
              </button>
            </div>

            {/* Calendar */}
            <div className="p-6" style={{ height: "calc(95vh - 120px)" }}>
              <Calendar
                localizer={localizer}
                events={calendarEvents}
                startAccessor="start"
                endAccessor="end"
                style={{ height: "100%" }}
                defaultView={Views.MONTH}
                views={{ month: true, week: true, day: true }}
                onSelectEvent={handleCalendarSlotSelect}
                messages={{
                  today: "วันนี้",
                  previous: "<",
                  next: ">",
                  month: "เดือน",
                  week: "สัปดาห์",
                  day: "วัน",
                  showMore: (total) => `+${total} ช่วงว่าง`,
                }}
                eventPropGetter={(event) => ({
                  style: {
                    backgroundColor: getDentistColor(event.dentistId),
                    borderRadius: "8px",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "12px",
                    padding: "2px 6px",
                  },
                })}
                components={{
                  event: ({ event }) => (
                    <div className="cursor-pointer hover:scale-105 transition-transform">
                      <div className="flex items-center gap-1">
                        {event.dentistPhoto && (
                          <img
                            src={event.dentistPhoto}
                            alt={event.dentistName}
                            className="w-4 h-4 rounded-full object-cover"
                          />
                        )}
                        <strong className="font-body text-xs">
                          {event.dentistName}
                        </strong>
                      </div>
                      <div className="text-xs font-body opacity-90">
                        {moment(event.start).format("HH:mm")} - ห้อง{" "}
                        {event.room}
                      </div>
                    </div>
                  ),
                }}
              />
            </div>
          </div>
        </div>
      )}
      {rescheduleModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-9999 p-4 modal-backdrop">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto scrollbar-hide modal-content">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex z-50 justify-between items-center rounded-t-3xl backdrop-blur-sm">
              <div>
                <h3 className="font-bold text-2xl text-gray-800 font-body">
                  เลื่อนการนัดหมาย
                </h3>
                <p className="text-gray-500 text-sm mt-1 font-body">
                  เลือกทันตแพทย์ วัน และเวลาใหม่สำหรับการนัดหมาย
                </p>
              </div>
              <button
                onClick={() => setRescheduleModalOpen(false)}
                className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              >
                <BsX size={28} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-8 py-8 space-y-8">
              {rescheduleLoading || !rescheduleData ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                  <span className="ml-3 font-body text-gray-500">
                    กำลังโหลดข้อมูล...
                  </span>
                </div>
              ) : (
                <>
                  {/* Patient and Treatment Info (Read-only) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 font-body flex items-center">
                        <BsPerson className="mr-2 text-gray-500" />
                        ชื่อผู้ป่วย
                      </label>
                      <input
                        className="w-full border rounded-xl p-3 bg-gray-100 text-gray-600 font-body cursor-not-allowed"
                        value={
                          userNames[
                            rescheduleData.userID?._id || rescheduleData.userID
                          ] || ""
                        }
                        disabled
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2 font-body flex items-center">
                        <PiTooth className="mr-2 text-gray-500" />
                        รายการรักษา
                      </label>
                      <input
                        className="w-full border rounded-xl p-3 bg-gray-100 text-gray-600 font-body cursor-not-allowed"
                        value={
                          treatmentNames[
                            rescheduleData.treatmentID?._id ||
                              rescheduleData.treatmentID
                          ] || ""
                        }
                        disabled
                        readOnly
                      />
                    </div>
                  </div>

                  {/* Dentist Selection (Editable) */}
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-2 font-body flex items-center">
                      <BsPerson className="mr-2 text-purple-500" />
                      เลือกทันตแพทย์
                    </label>
                    <select
                      onChange={(e) =>
                        handleRescheduleDentistSelect(e.target.value)
                      }
                      className="w-full pl-4 pr-12 py-3 border text-gray-700 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
                      value={rescheduleSelectedDentist?._id || ""}
                    >
                      <option value="">เลือกทันตแพทย์</option>
                      {dentists.map((dentist) => (
                        <option key={dentist._id} value={dentist._id}>
                          {dentist.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-11 pointer-events-none text-gray-500">
                      <BsChevronDown />
                    </div>
                  </div>

                  {/* Date Selection */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
                      <BsCalendar className="mr-2 text-orange-500" />
                      เลือกวันที่
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {rescheduleAvailableDates.length > 0 ? (
                        rescheduleAvailableDates.map((date) => (
                          <button
                            key={date}
                            className={`px-4 py-2 rounded-lg border font-body text-sm transition-all ${
                              rescheduleDate === date
                                ? "bg-blue-500 text-white border-blue-500 shadow-md"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50 hover:border-blue-300"
                            }`}
                            onClick={() => handleRescheduleDateSelect(date)}
                          >
                            {moment(date).format("D MMM")}
                          </button>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm font-body">
                          กรุณาเลือกทันตแพทย์เพื่อดูวันที่ว่าง
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div className="relative">
                    <label className="block text-sm font-bold text-gray-700 mb-2 font-body flex items-center">
                      <BsClock className="mr-2 text-red-500" />
                      เลือกเวลา
                    </label>
                    <select
                      className="w-full pl-4 pr-12 py-3 border text-gray-700 border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
                      value={rescheduleTime}
                      onChange={(e) => setRescheduleTime(e.target.value)}
                      disabled={
                        !rescheduleDate || rescheduleAvailableTimes.length === 0
                      }
                    >
                      <option value="">เลือกเวลา</option>
                      {rescheduleAvailableTimes.map((time) => (
                        <option key={time} value={time}>
                          {time} น.
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-11 pointer-events-none text-gray-500">
                      <BsChevronDown />
                    </div>
                    {rescheduleDate &&
                      rescheduleAvailableTimes.length === 0 && (
                        <p className="text-red-500 text-sm mt-2 font-body">
                          ไม่มีช่วงเวลาว่างในวันที่เลือก{" "}
                        </p>
                      )}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-8 py-6 flex justify-end space-x-4 rounded-b-3xl border-t border-gray-200">
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                className="px-8 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors font-body font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmRescheduleWithConfirmation}
                disabled={
                  !rescheduleDate ||
                  !rescheduleTime ||
                  rescheduleLoading ||
                  !rescheduleSelectedDentist
                }
                className="px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl transition-all duration-300 font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {rescheduleLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <span>ยืนยันการเลื่อนนัด</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={confirmModalData.onConfirm}
        title={confirmModalData.title}
        message={confirmModalData.message}
        confirmText={confirmModalData.confirmText}
        confirmColor={confirmModalData.confirmColor}
        isLoading={isConfirmLoading}
      />

      <AppointmentDetailModal
        appointment={selectedAppointment}
        isOpen={showAppointmentModal}
        onClose={handleCloseAppointmentDetail}
      />
      <PatientDetailModal
        isOpen={showPatientDetailModal && !!patientDetail}
        isVisible={isPatientDetailVisible}
        handleClose={handleClosePatientDetail}
        patient={patientDetail}
        treatments={treatments}
        patientData={patientDetail}
        isEditMode={patientIsEditMode}
        setIsEditMode={setPatientIsEditMode}
        handleEdit={() => setPatientIsEditMode(true)}
        loading={loading}
        formatThaiDate={formatThaiDate}
        calculateAge={calculateAge}
        getStatusBadge={getStatusBadge}
        handleChange={() => {}}read only
        handleSave={() => {}}read only
        hideEditButton={true}ส่ง prop นี้ เพื่อ "ซ่อน" ปุ่มแก้ไข
        handleCreateAppointmentClick={() => {}}
      />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        className="mt-16"
      />
      {/* ✅ Enhanced CSS Styles */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
        /* เพิ่มใน style ของคุณ */
@keyframes fadeOut {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.95);
  }
}

.modal-backdrop {
  animation: fadeInBackdrop 0.3s ease-out;
}

.modal-backdrop.out {
  animation: fadeOutBackdrop 0.3s ease-out;
}

.modal-content {
  animation: slideInModal 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-content.out {
  animation: slideOutModal 0.3s ease-out;
}

@keyframes fadeInBackdrop {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fadeOutBackdrop {
  from { opacity: 1; }
  to { opacity: 0; }
}

@keyframes slideInModal {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes slideOutModal {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(-50px) scale(0.95);
  }
}
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out forwards;
        }
        
        .animate-fadeIn > div {
          animation: fadeIn 0.8s ease-out forwards;
        }
        
        .animate-fadeIn > div:nth-child(1) { animation-delay: 0.1s; }
        .animate-fadeIn > div:nth-child(2) { animation-delay: 0.2s; }
        .animate-fadeIn > div:nth-child(3) { animation-delay: 0.3s; }
        .animate-fadeIn > div:nth-child(4) { animation-delay: 0.4s; }
        .animate-fadeIn > div:nth-child(5) { animation-delay: 0.5s; }
        .animate-fadeIn > div:nth-child(6) { animation-delay: 0.6s; }
        .animate-fadeIn > div:nth-child(7) { animation-delay: 0.7s; }
        .animate-fadeIn > div:nth-child(8) { animation-delay: 0.8s; }
        .animate-fadeIn > div:nth-child(9) { animation-delay: 0.9s; }
        
        /* Enhanced card animations */
        .group:hover {
          transform: translateY(-8px) scale(1.02);
        }
        
        /* Tab transition animations */
        .tab-slide-enter {
          opacity: 0;
          transform: translateX(100px);
        }
        
        .tab-slide-enter-active {
          opacity: 1;
          transform: translateX(0);
          transition: all 0.4s ease-out;
        }
        
        .tab-slide-exit {
          opacity: 1;
          transform: translateX(0);
        }
        
        .tab-slide-exit-active {
          opacity: 0;
          transform: translateX(-100px);
          transition: all 0.3s ease-in;
        }
        
        /* Modal animations */
        .modal-backdrop {
          animation: fadeInBackdrop 0.3s ease-out;
        }
        
        .modal-content {
          animation: slideInModal 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        @keyframes fadeInBackdrop {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideInModal {
          from {
            opacity: 0;
            transform: translateY(-50px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        /* Enhanced button animations */
        .btn-animated {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        
        .btn-animated::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }
        
        .btn-animated:hover::before {
          left: 100%;
        }
        
        /* Custom scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 8px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }
        
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
        
        /* Gradient text animation */
        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        
        .gradient-animate {
          background: linear-gradient(-45deg, #3b82f6, #8b5cf6, #06b6d4, #10b981);
          background-size: 400% 400%;
          animation: gradientShift 3s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        /* Floating action button */
        .floating-action {
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .floating-action:hover {
          box-shadow: 0 20px 40px rgba(59, 130, 246, 0.4);
          transform: translateY(-2px);
        }
        
        /* Status badge animations */
        .status-badge {
          position: relative;
          overflow: hidden;
        }
        
        .status-badge::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 100%; }
        }
        
        /* Enhanced focus states */
        input:focus, select:focus, textarea:focus {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          border-color: #3b82f6;
        }
        
        /* Loading spinner */
        .spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #3b82f6;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* Mobile responsive adjustments */
        @media (max-width: 768px) {
          .modal-content {
            margin: 1rem;
            max-height: calc(100vh - 2rem);
          }
          
          .grid-mobile-1 {
            grid-template-columns: 1fr;
          }
          
          .text-mobile-sm {
            font-size: 0.875rem;
          }
          
          .px-mobile-4 {
            padding-left: 1rem;
            padding-right: 1rem;
          }
        }
        
        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .bg-white {
            background-color: #1f2937;
            color: #f9fafb;
          }
          
          .text-gray-800 {
            color: #f9fafb;
          }
          
          .text-gray-600 {
            color: #d1d5db;
          }
          
          .border-gray-200 {
            border-color: #374151;
          }
        }
        
        /* Accessibility improvements */
        .focus-visible:focus {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }
        
        /* Print styles */
        @media print {
          .no-print {
            display: none !important;
          }
          
          .print-break {
            page-break-before: always;
          }
        }

       .table-row-enter {
  opacity: 0;
  transform: translateY(10px);
}

.table-row-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: all 0.3s ease-out;
}

.patient-selector-dropdown {
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.individual-header {
  animation: headerSlide 0.6s ease-out;
}

@keyframes headerSlide {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ✅ Table hover effects - ปรับปรุงใหม่ */
.table-row:hover {
  background-color: #f8fafc;
  transform: translateX(2px);
  transition: all 0.2s ease;
}

/* ✅ Table fixed layout - ไม่มี scroll */
.table-fixed {
  table-layout: fixed;
}

.table-fixed td,
.table-fixed th {
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.group:hover .group-hover:visible {
  visibility: visible;
}

@media (max-width: 768px) {
  .table-fixed {
    font-size: 0.875rem;
  }
  
  .table-fixed td,
  .table-fixed th {
    padding: 0.5rem;
  }
}

.view-toggle {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.view-toggle:hover {
  transform: scale(1.05);
}

.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

button[title]:hover::after {
  content: attr(title);
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: #374151;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  white-space: nowrap;
  z-index: 50;
}

* {
  transition: color 0.2s ease, background-color 0.2s ease;
}

/* ✅ Remove horizontal scroll */
.overflow-hidden {
  overflow: hidden;
}

/* ✅ Table container */
.table-container {
  width: 100%;
  overflow: visible;
}

@keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          /* ตั้งค่าเริ่มต้นให้โปร่งใสก่อน animation จะเริ่ม */
          opacity: 0;
          /* เรียกใช้ keyframe ที่สร้างไว้ */
          animation: fadeInUp 0.5s ease-out forwards;
        }

        /* เดือน/ปีด้านบนให้เป็นสีดำ */
.rbc-toolbar-label {
  color: #222;
  font-weight: bold;
}

/* ชื่อวันในสัปดาห์ */
.rbc-header {
  color: #222;
  background: #fff;
  font-weight: 600;
  font-size: 15px;
}

/* ปรับเลขวันที่ปกติ */
.rbc-date-cell,
.rbc-day-bg {
  color: #222;
}

/* วันที่ของเดือนอื่น (จางลง) */
.rbc-off-range {
  color: #bbb !important;
}

/* วันที่วันนี้ (เน้น) */
.rbc-date-cell.rbc-now,
.rbc-today {
  color: #222 !important;
  background: #A7C7E7 !important;
  border-radius: 7px;
  font-weight: bold;
}

.table-row-virtual {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e5e7eb; /* เส้นคั่นเหมือน <tbody> */
  box-sizing: border-box;
}
.table-row-virtual:hover {
  background-color: #f9fafb;
}
.table-cell-virtual {
  padding: 1rem 1.5rem; /* px-6 py-4 */
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.table-header-virtual {
  display: flex;
  font-weight: 600; /* font-semibold */
  font-size: 0.875rem; /* text-sm */
  color: #374151; /* text-gray-700 */
}
.th-virtual {
  padding: 1rem 1.5rem; /* px-6 py-4 */
  text-align: left;
}

.rbc-calendar .rbc-event {
    margin-bottom: 4px !important; /* เพิ่มบรรทัดนี้ */
  }

  /* คุณอาจจะต้องปรับ CSS ของ Calendar นิดหน่อยเพื่อให้เข้ากัน */
  .rbc-calendar .rbc-month-row {
    min-height: 110px; /* อาจจะต้องปรับความสูงของแถวให้เหมาะสม */
  }


      `}</style>
    </>
  );
};

export default Appointment;
