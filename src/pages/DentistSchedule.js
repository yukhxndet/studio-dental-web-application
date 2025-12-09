import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  BsCalendar,
  BsPerson,
  BsPhone,
  BsEnvelope,
  BsFilter,
  BsChevronDown,
  BsSearch,
  BsEye,
  BsX,
  BsClock,
  BsGeoAlt,
  BsFileText,
  BsHeart,
  BsClipboardData,
} from "react-icons/bs";
import { useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth"; //

import AnimatedStatCard from "../components/AnimatedStatCard";

moment.locale("th");
const localizer = momentLocalizer(moment);

const dentistColors = [
  "#6DD0EF",
  "#B68EE1",
  "#9AE3D2",
  "#A3BAE7",
  "#E1CC7E",
  "#E69090",
];

const hexToRgba = (hex, alpha = 0.2) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const DentistSchedule = () => {
  const { user, loading: authLoading } = useAuth();👈 เรียกใช้ useAuth

  const [treatments, setTreatments] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showDentistSelector, setShowDentistSelector] = useState(false);
  const [showEventDetail, setShowEventDetail] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentView, setCurrentView] = useState(Views.MONTH);
 เพิ่มใน DentistSchedule.js
  const [showDailyEventsModal, setShowDailyEventsModal] = useState(false);
  const [selectedDayEvents, setSelectedDayEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isDailyEventsModalVisible, setIsDailyEventsModalVisible] =
    useState(false);

  const [confirmAction, setConfirmAction] = useState({
    open: false,
    id: null,
    status: "",
    name: "",
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [dentists, setDentists] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedDentist, setSelectedDentist] = useState(null);
  const [viewMode, setViewMode] = useState("all");

  const location = useLocation();

 เพิ่มฟังก์ชันใหม่ใน DentistSchedule.js

  useEffect(() => {
   ✅ 1. ตั้งค่า View Mode และ selectedDentist หลังจากดึงข้อมูลผู้ใช้แล้ว
    if (!authLoading && user) {
     ถ้าผู้ใช้เป็นทันตแพทย์ (status: 1)
      if (user.status === "1" && user.dentistID) {
        setViewMode("individual");บังคับเป็นโหมดรายบุคคล

       หาโปรไฟล์ทันตแพทย์จาก state 'dentists' โดยใช้ user.dentistID
        const dentistProfile = dentists.find((d) => d._id === user.dentistID);
        if (dentistProfile) {
          setSelectedDentist(dentistProfile);
        }
      }
    }
  }, [user, authLoading, dentists]);

  const handleShowMore = (events, date) => {
    setSelectedDayEvents(events);
    setSelectedDate(date);
    setShowDailyEventsModal(true);
    setTimeout(() => setIsDailyEventsModalVisible(true), 10);

   ใช้ setTimeout เพื่อบังคับให้ View กลับมาเป็น Month
    setTimeout(() => {
      setCurrentView(Views.MONTH);
    }, 0);
  };

 ฟังก์ชันสำหรับคลิกที่วันในปฏิทิน
  const handleSelectSlot = ({ start }) => {
    const dayEvents = events.filter((event) => {
      const eventDate = moment(event.start).format("YYYY-MM-DD");
      const selectedDate = moment(start).format("YYYY-MM-DD");
      return eventDate === selectedDate;
    });

    if (dayEvents.length > 0) {
      setSelectedDayEvents(dayEvents);
      setSelectedDate(start);
      setShowDailyEventsModal(true);
      setTimeout(() => setIsDailyEventsModalVisible(true), 10);
    }
  };
 สมมุติ /api/appointments/update-status/:id  body: { status: ... }
  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    try {
      await apiService.post(
        `/api/appointments/update-status/${appointmentId}`,
        { status: newStatus }
      );
      toast.success(
        newStatus === "อนุมัติแล้ว" ? "อนุมัติสำเร็จ" : "ปฏิเสธสำเร็จ"
      );
     อัปเดตใน state ทันที
      setSelectedDayEvents((events) =>
        events.map((event) =>
          event.resource.appointment._id === appointmentId
            ? {
                ...event,
                resource: {
                  ...event.resource,
                  appointment: {
                    ...event.resource.appointment,
                    status: newStatus,
                  },
                },
              }
            : event
        )
      );
    } catch (err) {
      toast.error("ไม่สามารถอัปเดตสถานะได้");
    }
  };
 ฟังก์ชันแสดงรายละเอียด event จาก daily modal

 ฟังก์ชันปิด event detail แล้วกลับไป daily modal

 Filter criteria
  const [filterCriteria, setFilterCriteria] = useState({
    status: "",
    dateRange: {
      start: "",
      end: "",
    },
    treatmentType: "",
  });

  useEffect(() => {
   ตรวจสอบว่ามีการส่ง dentist มาจากหน้าอื่นหรือไม่
    if (location.state?.selectedDentistId) {
      const dentistId = location.state.selectedDentistId;
      fetchDentistById(dentistId);
    }
  }, [location.state]);

  const validStatus = [
    "อนุมัติแล้ว",
    "เคลียร์แล้ว",
    "กำลังพิจารณา",
    "ถึงคิวแล้ว",
  ];
  let filteredAppointments = appointments.filter((app) =>
    validStatus.includes(app.status)
  );

  const fetchDentistById = async (dentistId) => {
    try {
      const response = await apiService.get(`/api/dentist/${dentistId}`);
      setSelectedDentist(response.data);
    } catch (error) {
      console.error("Error fetching dentist:", error);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleConfirmAction = async () => {
    if (!confirmAction.id || !confirmAction.status) return;
    setActionLoading(true);
    try {
      await updateAppointmentStatus(confirmAction.id, confirmAction.status);state ใน modal เปลี่ยนทันที
     ดึงข้อมูลรวมใหม่ (sync calendar & events)
      await fetchAllData();
      setConfirmAction({ open: false, id: null, status: "", name: "" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelAction = () => {
    setConfirmAction({ open: false, id: null, status: "", name: "" });
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [dentistRes, appointmentRes, treatmentRes] = await Promise.all([
        apiService.get("/api/dentist"),
        apiService.get("/api/appointments"),
        apiService.get("/api/treatment"),
      ]);

      const dentistList = dentistRes.data.filter(
        (d) => !d.deletedAt && !d.isDeleted
      );
      const appointmentList = appointmentRes.data;
      const treatmentList = treatmentRes.data;

     สร้าง treatment mapping
      const treatmentMap = {};
      treatmentList.forEach((treatment) => {
        treatmentMap[treatment._id] = treatment;
      });

     ดึงข้อมูลผู้ป่วยสำหรับแต่ละ appointment
      const userPromises = appointmentList.map(async (appointment) => {
        try {
          const userRes = await apiService.get(
            `/api/user/${appointment.userID}`
          );
          return {
            ...appointment,
            userData: userRes.data,
            treatmentData: treatmentMap[appointment.treatmentID],
          };
        } catch (error) {
          console.error("Error fetching user data:", error);
          return {
            ...appointment,
            userData: null,
            treatmentData: treatmentMap[appointment.treatmentID],
          };
        }
      });

      const enhancedAppointments = await Promise.all(userPromises);

      setDentists(dentistList);
      setAppointments(enhancedAppointments);
      setTreatments(treatmentList);

     ตั้งค่า default dentist หากไม่มี
      if (!selectedDentist && dentistList.length > 0) {
        setSelectedDentist(dentistList[0]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?.status === "1" && user.dentistID) {
      setViewMode("individual");
      const dentistProfile = dentists.find((d) => d._id === user.dentistID);
      if (dentistProfile) {
        setSelectedDentist(dentistProfile);
      }
    }
  }, [user, authLoading, dentists]);

 สร้าง events สำหรับ calendar
  useEffect(() => {
    if (appointments.length === 0) {
      setEvents([]);เคลียร์ events ถ้าไม่มี appointments
      return;
    }
    let processedAppointments = appointments.filter(
      (app) => app.status !== "ยกเลิก" && app.status !== "ไม่อนุมัติ"
    );
   กรองตาม dentist ถ้าเลือกโหมด individual
    if (viewMode === "individual" && selectedDentist) {
      processedAppointments = processedAppointments.filter(
        (apt) => apt.dentistID === selectedDentist._id
      );
    }

   กรองตาม filter criteria
    if (filterCriteria.status) {
      processedAppointments = processedAppointments.filter(
        (apt) => apt.status === filterCriteria.status
      );
    }
    if (filterCriteria.treatmentType) {
      processedAppointments = processedAppointments.filter(
        (apt) => apt.treatmentID === filterCriteria.treatmentType
      );
    }
    if (filterCriteria.dateRange.start && filterCriteria.dateRange.end) {
      const startDate = new Date(filterCriteria.dateRange.start);
      const endDate = new Date(filterCriteria.dateRange.end);
      processedAppointments = processedAppointments.filter((apt) => {
        const aptDate = new Date(apt.dateTime);
        return aptDate >= startDate && aptDate <= endDate;
      });
    }

   แปลง appointments เป็น events
    const calendarEvents = processedAppointments.map((appointment) => {
      const startTime = new Date(appointment.dateTime);
      const endTime = new Date(
        startTime.getTime() + (appointment.duration || 30) * 60000
      );
      const dentist = dentists.find((d) => d._id === appointment.dentistID);

      return {
        id: appointment._id,
        title: `${appointment.userData?.name || "ไม่ระบุชื่อ"} - ${
          appointment.treatmentData?.name || "ไม่ระบุการรักษา"
        }`,
        start: startTime,
        end: endTime,
        resource: {
          appointment,
          dentist,
          patient: appointment.userData,
          treatment: appointment.treatmentData,
          color: getDentistColor(appointment.dentistID),
        },
      };
    });

    setEvents(calendarEvents);
  }, [appointments, selectedDentist, viewMode, filterCriteria, dentists]);dependencies ยังคงเดิม

  const getDentistColor = (dentistId) => {
    const index = dentists.findIndex((d) => d._id === dentistId);
    if (index === -1) return "#E5E7EB";
    return dentistColors[index % dentistColors.length];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "เคลียร์แล้ว":
        return "#3B82F6";blue
      case "อนุมัติแล้ว":
        return "#22C55E";green
      case "กำลังพิจารณา":
        return "#F59E0B";yellow
      case "ถึงคิวแล้ว":
        return "#9333EA";purple
      case "ยกเลิก":
        return "#EF4444";blue
      case "ไม่อนุมัติ":
        return "#EF4444";blue
      default:
        return "#6B7280";default
    }
  };

  const formatThaiDate = (dateString) => {
    if (!dateString) return "ไม่ระบุ";
    try {
      const date = new Date(dateString);
      const thaiMonths = [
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
      const day = date.getDate();
      const month = thaiMonths[date.getMonth()];
      const year = date.getFullYear() + 543;
      return `วันที่ ${day} ${month} ${year}`;
    } catch (error) {
      return "ไม่ระบุ";
    }
  };

 ฟังก์ชันสำหรับคลิก event โดยตรง
  const handleEventSelect = (event) => {
    const eventDate = moment(event.start).format("YYYY-MM-DD");
    const dayEvents = events.filter(
      (e) => moment(e.start).format("YYYY-MM-DD") === eventDate
    );
    setSelectedDayEvents(dayEvents);
    setSelectedDate(event.start);
    setShowDailyEventsModal(true);
    setTimeout(() => setIsDailyEventsModalVisible(true), 10);
  };

  const handleCloseDailyEventsModal = () => {
    setIsDailyEventsModalVisible(false);
    setTimeout(() => {
      setShowDailyEventsModal(false);
    }, 300);
  };

  const filteredDentists = dentists
    .filter(
      (dentist) =>
       1. กรองเฉพาะทันตแพทย์ที่ยังไม่ถูกลบ
        !dentist.isDeleted && !dentist.deletedAt
    )
    .filter((dentist) =>
     2. กรองตามการค้นหา (searchQuery)
      dentist.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

 คำนวณสถิติ
 คำนวณสถิติ
  const getStatistics = () => {
   ฟังก์ชัน helper สำหรับกรองสถานะที่ไม่ต้องการนับ
    const validForTotal = (apt) =>
      apt.status !== "ยกเลิก" && apt.status !== "ไม่อนุมัติ";

   กรณีที่ 1: แสดงผลแบบรายบุคคล (สำหรับ Staff/Admin ที่เลือก หรือ Dentist ที่ login)
    if (viewMode === "individual" && selectedDentist) {
     กรองเฉพาะนัดหมายของทันตแพทย์ที่ถูกเลือก และมีสถานะที่ถูกต้อง
      const dentistAppointments = appointments.filter(
        (apt) => apt.dentistID === selectedDentist._id && validForTotal(apt)
      );

      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();

     กรองนัดหมายเฉพาะในเดือนและปีปัจจุบัน
      const thisMonthAppointments = dentistAppointments.filter((apt) => {
        const aptDate = new Date(apt.dateTime);
        return (
          aptDate.getMonth() === thisMonth && aptDate.getFullYear() === thisYear
        );
      });

     นับจำนวนนัดที่ "เคลียร์แล้ว" ในเดือนนี้
      const completedThisMonth = thisMonthAppointments.filter(
        (apt) => apt.status === "เคลียร์แล้ว"
      ).length;

     นับจำนวนนัดที่ "อนุมัติแล้ว" และยังมาไม่ถึง
      const upcomingAppointments = dentistAppointments.filter(
        (apt) =>
          apt.status === "อนุมัติแล้ว" && new Date(apt.dateTime) > new Date()
      ).length;

     คำนวณรายได้รวมจากนัดที่ "เคลียร์แล้ว" เท่านั้น
      const totalRevenue = dentistAppointments
        .filter((apt) => apt.status === "เคลียร์แล้ว")
        .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

      return {
        totalAppointments: dentistAppointments.length,
        thisMonthAppointments: thisMonthAppointments.length,
        completedThisMonth,
        upcomingAppointments,
        totalRevenue,
      };
    }
   กรณีที่ 2: แสดงผลแบบรวมทั้งหมด (สำหรับ Staff/Admin)
    else if (viewMode === "all") {
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();

     กรองนัดหมายทั้งหมดที่มีสถานะที่ถูกต้อง
      const allValidAppointments = appointments.filter(validForTotal);

     กรองนัดหมายเฉพาะในเดือนและปีปัจจุบัน
      const thisMonthAppointments = allValidAppointments.filter((apt) => {
        const aptDate = new Date(apt.dateTime);
        return (
          aptDate.getMonth() === thisMonth && aptDate.getFullYear() === thisYear
        );
      });

     นับจำนวนนัดที่ "เคลียร์แล้ว" ในเดือนนี้
      const completedThisMonth = thisMonthAppointments.filter(
        (apt) => apt.status === "เคลียร์แล้ว"
      ).length;

     นับจำนวนนัดที่ "อนุมัติแล้ว" และยังมาไม่ถึง
      const upcomingAppointments = allValidAppointments.filter(
        (apt) =>
          apt.status === "อนุมัติแล้ว" && new Date(apt.dateTime) > new Date()
      ).length;

     คำนวณรายได้รวมจากนัดที่ "เคลียร์แล้ว" ทั้งหมด
      const totalRevenue = allValidAppointments
        .filter((apt) => apt.status === "เคลียร์แล้ว")
        .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

      return {
        totalAppointments: allValidAppointments.length,
        thisMonthAppointments: thisMonthAppointments.length,
        completedThisMonth,
        upcomingAppointments,
        totalRevenue,
      };
    }

   กรณีอื่นๆ (เช่น ข้อมูลยังโหลดไม่เสร็จ) ให้คืนค่าเริ่มต้นเป็น 0 ทั้งหมด
    return {
      totalAppointments: 0,
      thisMonthAppointments: 0,
      completedThisMonth: 0,
      upcomingAppointments: 0,
      totalRevenue: 0,
    };
  };

  const stats = getStatistics();

  return (
    <>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-4 py-8 sm:px-8 shadow-2xl border border-gray-100">
          {/* Enhanced Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                ตารางงานทันตแพทย์
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                ดูและจัดการตารางงานของทันตแพทย์
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title={
                viewMode === "individual" && selectedDentist
                  ? `นัดหมายของ ${selectedDentist.name}`เปลี่ยนข้อความเป็นของตัวเอง
                  : "นัดหมายทั้งหมด"
              }
              value={stats.totalAppointments}
              subtitle={`เดือนนี้: ${stats.thisMonthAppointments}`}
              icon={<BsCalendar />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="เสร็จสิ้นเดือนนี้"
              value={stats.completedThisMonth}
              subtitle="การรักษาสำเร็จ"
              icon={<BsClipboardData />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="นัดหมายที่กำลังจะมา"
              value={stats.upcomingAppointments}
              subtitle="ที่ต้องเตรียมพร้อม"
              icon={<BsClock />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="รายได้รวม"
              value={stats.totalRevenue}
              prefix="฿"👈 เพิ่ม prefix เพื่อแสดงสัญลักษณ์เงิน
              subtitle="จากการรักษาที่เสร็จสิ้น"
              icon={<BsHeart />}
              colorTheme="purple"
            />
          </div>

          {/* Controls */}
          {user?.status !== "1" && (
            <div className="mb-8 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4 sm:p-6 border border-gray-200">
              {" "}
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                {/* View Mode Selection */}
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-semibold text-gray-700 font-body">
                    โหมดการแสดงผล:
                  </label>
                  <div className="flex items-center space-x-2 bg-white rounded-xl p-1 border border-gray-300">
                    <button
                      onClick={() => {
                        setViewMode("individual");
                        if (dentists.length > 0 && !selectedDentist) {
                          setSelectedDentist(dentists[0]);
                        }
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 font-body ${
                        viewMode === "individual"
                          ? "bg-blue-500 text-white shadow-md"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      รายบุคคล
                    </button>
                    <button
                      onClick={() => setViewMode("all")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 font-body ${
                        viewMode === "all"
                          ? "bg-blue-500 text-white shadow-md"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      ทั้งหมด
                    </button>
                  </div>
                </div>

                {/* Dentist Selector */}
                {viewMode === "individual" && (
                  <div className="flex items-center space-x-4">
                    <label className="text-sm font-semibold text-gray-700 font-body">
                      เลือกทันตแพทย์
                    </label>
                    <div className="relative">
                      <button
                        onClick={() => setShowDentistSelector((v) => !v)}
                        className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors min-w-[200px]"
                      >
                        {selectedDentist ? (
                          <>
                            <img
                              src={
                                selectedDentist.photo ||
                                "/images/default-dentist.png"
                              }
                              alt={selectedDentist.name}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                            <span className="font-body text-sm">
                              {selectedDentist.name}
                            </span>
                          </>
                        ) : (
                          <span className="font-body text-sm text-gray-500">
                            เลือกทันตแพทย์
                          </span>
                        )}
                        <BsChevronDown
                          className={`transition-transform ${
                            showDentistSelector ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <div
                        className={`
      absolute top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-80 overflow-y-auto
      transition-all duration-300 ease-in-out origin-top-right
      ${
        showDentistSelector
          ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
          : "opacity-0 scale-95 -translate-y-4 pointer-events-none"
      }
    `}
                        style={{ willChange: "opacity, transform" }}
                      >
                        {" "}
                        <div className="p-3 border-b border-gray-200">
                          <input
                            type="text"
                            placeholder="ค้นหาทันตแพทย์..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-body"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredDentists.map((dentist) => {
                            const validStatus = [
                              "อนุมัติแล้ว",
                              "เคลียร์แล้ว",
                              "กำลังพิจารณา",
                              "ถึงคิวแล้ว",
                            ];
                            const dentistAppointments = appointments.filter(
                              (apt) =>
                                apt.dentistID === dentist._id &&
                                validStatus.includes(apt.status)
                            );
                            return (
                              <div
                                key={dentist._id}
                                onClick={() => {
                                  setSelectedDentist(dentist);
                                  setShowDentistSelector(false);
                                  setSearchQuery("");
                                }}
                                className="flex items-center space-x-3 p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                              >
                                <img
                                  src={
                                    dentist.photo ||
                                    "/images/default-dentist.png"
                                  }
                                  alt={dentist.name}
                                  className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                                />
                                <div className="flex-1">
                                  <p className="font-semibold text-gray-900 font-body text-sm">
                                    {dentist.name}
                                  </p>
                                  <p className="text-gray-500 text-xs font-body">
                                    {dentist.contact?.phone || "ไม่ระบุเบอร์"}
                                  </p>
                                </div>
                                <div className="text-xs text-gray-400 font-body">
                                  {dentistAppointments.length} นัด
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Filter Button */}
                <div className="relative">
                  <button
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                    className="flex items-center font-body gap-2 px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
                  >
                    <BsFilter />
                    <span>ตัวกรอง</span>
                    <BsChevronDown
                      className={`transition-transform duration-300 ${
                        isFilterOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`
                    absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 
                    rounded-xl shadow-xl z-50 p-6 
                    transition-all duration-300 ease-in-out origin-top-right
                    ${
                      isFilterOpen
                        ? "transform opacity-100 scale-100"
                        : "transform opacity-0 scale-95 pointer-events-none"
                    }
                  `}
                  >
                    <h3 className="font-semibold font-body text-gray-800 mb-4">
                      ตัวกรองการนัดหมาย
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                          สถานะ
                        </label>
                        <select
                          value={filterCriteria.status}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              status: e.target.value,
                            })
                          }
                          className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">ทั้งหมด</option>
                          <option value="อนุมัติแล้ว">อนุมัติแล้ว</option>
                          <option value="กำลังพิจารณา">กำลังพิจารณา</option>
                          <option value="เคลียร์แล้ว">เคลียร์แล้ว</option>
                          <option value="ยกเลิก">ยกเลิก</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                          รายการรักษา
                        </label>
                        <select
                          value={filterCriteria.treatmentType}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              treatmentType: e.target.value,
                            })
                          }
                          className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">ทั้งหมด</option>
                          {treatments.map((treatment) => (
                            <option key={treatment._id} value={treatment._id}>
                              {treatment.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                          ช่วงวันที่
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="date"
                            value={filterCriteria.dateRange.start}
                            onChange={(e) =>
                              setFilterCriteria({
                                ...filterCriteria,
                                dateRange: {
                                  ...filterCriteria.dateRange,
                                  start: e.target.value,
                                },
                              })
                            }
                            className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="date"
                            value={filterCriteria.dateRange.end}
                            onChange={(e) =>
                              setFilterCriteria({
                                ...filterCriteria,
                                dateRange: {
                                  ...filterCriteria.dateRange,
                                  end: e.target.value,
                                },
                              })
                            }
                            className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-6">
                      <button
                        onClick={() =>
                          setFilterCriteria({
                            status: "",
                            dateRange: {
                              start: "",
                              end: "",
                            },
                            treatmentType: "",
                          })
                        }
                        className="flex-1 px-4 py-2 font-body border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        รีเซ็ต
                      </button>
                      <button
                        onClick={() => setIsFilterOpen(false)}
                        className="flex-1 px-4 py-2 font-body bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        ตกลง
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 mb-4 font-body">
            <span className="text-sm text-gray-500 mr-2">สีแถบสถานะ</span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-4 h-4 rounded"
                style={{
                  background: "#3B82F6",
                  borderLeft: "5px solid #3B82F6",
                }}
              />
              <span className="text-xs text-gray-700">เคลียร์แล้ว</span>
            </span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-4 h-4 rounded"
                style={{
                  background: "#22C55E",
                  borderLeft: "5px solid #22C55E",
                }}
              />
              <span className="text-xs text-gray-700">อนุมัติแล้ว</span>
            </span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-4 h-4 rounded"
                style={{
                  background: "#F59E0B",
                  borderLeft: "5px solid #F59E0B",
                }}
              />
              <span className="text-xs text-gray-700">กำลังพิจารณา</span>
            </span>

            <span className="flex items-center gap-2">
              <span
                className="inline-block w-4 h-4 rounded"
                style={{
                  background: "#9333EA",
                  borderLeft: "5px solid #9333EA",
                }}
              />
              <span className="text-xs text-gray-700">ถึงคิวแล้ว</span>
            </span>
          </div>

          {viewMode === "all" && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-4 font-body">
              <span className="text-sm text-gray-500 mr-2">
                สีประจำทันตแพทย์
              </span>
              {dentists.map((dentist, idx) => (
                <span
                  key={dentist._id}
                  className="flex items-center text-xs font-body"
                >
                  <span
                    style={{
                      display: "inline-block",
                      width: 15,
                      height: 15,
                      background: dentistColors[idx % dentistColors.length],
                      borderRadius: "50%",
                      marginRight: 6,
                      border: "2px solid #f1f1f1",
                    }}
                  />
                  {dentist.name}
                </span>
              ))}
            </div>
          )}

          {/* Individual Dentist Header */}
          {viewMode === "individual" && selectedDentist && (
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl p-6 mb-8 text-white shadow-2xl">
              {" "}
              <div className="flex items-center justify-between">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex flex-col md:flex-row items-center text-center md:text-left space-y-4 md:space-y-0 md:space-x-6">
                    <img
                      src={
                        selectedDentist.photo || "/images/default-dentist.png"
                      }
                      alt={selectedDentist.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                    <div>
                      <h2 className="text-3xl font-bold font-body mb-2">
                        {selectedDentist.name}
                      </h2>
                      <div className="flex items-center space-x-4 text-blue-100">
                        <span className="flex items-center font-body">
                          <BsPhone className="mr-2" />
                          {selectedDentist.contact?.phone || "ไม่ระบุ"}
                        </span>
                        {selectedDentist.contact?.email && (
                          <span className="flex items-center font-body">
                            <BsEnvelope className="mr-2" />
                            {selectedDentist.contact.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-6 text-center">
                  <div className="bg-white bg-opacity-20 rounded-xl p-4">
                    <div className="text-3xl font-bold font-body">
                      {stats.totalAppointments}
                    </div>
                    <div className="text-blue-100 text-sm font-body">
                      นัดหมายทั้งหมด
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-xl p-4">
                    <div className="text-3xl font-bold font-body">
                      {stats.completedThisMonth}
                    </div>
                    <div className="text-blue-100 text-sm font-body">
                      เสร็จสิ้นเดือนนี้
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-xl p-4">
                    <div className="text-2xl font-bold font-body">
                      ฿{stats.totalRevenue.toLocaleString()}
                    </div>
                    <div className="text-blue-100 text-sm font-body">
                      รายได้รวม
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Calendar */}
          <div className="bg-gray-50 rounded-xl p-2 sm:p-6">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                <span className="ml-3 font-body text-gray-500">
                  กำลังโหลดข้อมูล...
                </span>
              </div>
            ) : (
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                popup={false}1. ปิด Popup เริ่มต้นของ library
                endAccessor="end"
                style={{ height: 700 }}
                views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
                defaultView={Views.MONTH}
                view={currentView}
                date={currentDate}
                onView={(view) => setCurrentView(view)}
                onNavigate={(date) => setCurrentDate(date)}
                onShowMore={handleShowMore}<-- เพิ่มบรรทัดนี้กลับเข้าไป
                onSelectEvent={handleEventSelect}
                onSelectSlot={handleSelectSlot}✅ เพิ่มการจัดการคลิกที่วัน
                selectable={true}✅ เพิ่มเพื่อให้คลิกวันได้
                messages={{
                  today: "วันนี้",
                  previous: "<",
                  next: ">",
                  month: "เดือน",
                  week: "สัปดาห์",
                  day: "วัน",
                  agenda: "รายการ",
                  showMore: (total) => `+${total} เพิ่มเติม`,เปลี่ยนข้อความเป็น "เพิ่มเติม" หรือตามชอบ
                }}
                eventPropGetter={(event) => {
                  const appointment = event.resource.appointment;
                  const statusColor = getStatusColor(appointment.status);
                  const dentistColor = event.resource.color;
                  return {
                    style: {
                      backgroundColor: hexToRgba(dentistColor, 0.85),
                      borderLeft: `5px solid ${statusColor}`,ลดความหนาของเส้นขอบลงเล็กน้อย
                      color: "#fff",
                     ลบ padding, margin, borderRadius, fontFamily, fontSize, fontWeight, boxShadow ออก
                     เพราะเรากำหนดไว้ใน <style jsx> แล้ว
                      cursor: "pointer",
                    },
                  };
                }}
                components={{
                  event: ({ event }) => {
                    const patient = event.resource.patient;
                    const treatment = event.resource.treatment;

                   ทำให้ component แสดงผลในบรรทัดเดียว เพื่อให้ควบคุมความสูงได้ง่าย
                    return (
                      <div className="flex items-center text-xs overflow-hidden whitespace-nowrap">
                        <div className="font-semibold text-xs mr-1 truncate font-body">
                          {patient?.name || "ไม่ระบุชื่อ"}
                        </div>
                        <div className="flex flex-row">
                          <div className="text-xs mr-1 opacity-75 font-body">
                            {moment(event.start).format("HH:mm")},
                          </div>
                          <div className="text-xs opacity-90 truncate font-body">
                            {treatment?.name || "ไม่ระบุการรักษา"}
                          </div>
                        </div>
                      </div>
                    );
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {showDailyEventsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-md md:max-w-4xl max-h-[90vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isDailyEventsModalVisible
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0"
            }`}
          >
            {" "}
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-teal-600 via-blue-600 to-purple-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl p-4 sm:p-8 space-y-4">
              <div>
                <h3 className="text-2xl font-bold font-body">
                  การนัดหมายทั้งหมด
                </h3>
                <p className="text-blue-100 font-body mt-1">
                  {formatThaiDate(selectedDate)} - จำนวน{" "}
                  {selectedDayEvents.length} การนัดหมาย
                </p>
              </div>
              <button
                onClick={handleCloseDailyEventsModal}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-2xl" />
              </button>
            </div>
            {/* Modal Content */}
            <div
              className="p-8 space-y-4 overflow-y-auto scrollbar-hide"
              style={{ maxHeight: "calc(80vh - 110px)" }}
            >
              <div className="grid gap-6">
                {selectedDayEvents
                  .sort((a, b) => moment(a.start).diff(moment(b.start)))
                  .map((event, index) => {
                    const appointment = event.resource.appointment;
                    const patient = event.resource.patient;
                    const dentist = event.resource.dentist;
                    const treatment = event.resource.treatment;
                    const statusColor = getStatusColor(appointment.status);
                    const dentistColor = event.resource.color;

                    return (
                      <div
                        key={event.id}
                        className="bg-gradient-to-r p-4 sm:p-6 from-gray-50 to-white rounded-2xl  border-l-8 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                        style={{ borderLeftColor: statusColor }}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <img
                                src={
                                  patient?.profilePic ||
                                  "/images/default-profile.png"
                                }
                                alt={patient?.name}
                                className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                              />
                            </div>
                            <div>
                              <h4 className="text-xl font-bold text-gray-800 font-body">
                                {patient?.name || "ไม่ระบุชื่อ"}
                              </h4>
                              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                                {patient?.tel && (
                                  <span className="flex items-center font-body">
                                    <BsPhone className="mr-1" />
                                    {patient.tel}
                                  </span>
                                )}
                                {patient?.email && (
                                  <span className="flex items-center font-body">
                                    <BsEnvelope className="mr-1" />
                                    {patient.email}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium font-body ${
                                appointment.status === "อนุมัติแล้ว"
                                  ? "bg-green-100 text-green-800"
                                  : appointment.status === "กำลังพิจารณา"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : appointment.status === "เคลียร์แล้ว"
                                  ? "bg-blue-100 text-blue-800"
                                  : appointment.status === "ถึงคิวแล้ว"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {appointment.status}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {/* เวลา */}
                          <div className="bg-blue-50 rounded-xl p-4">
                            <div className="flex items-center mb-2">
                              <BsClock className="text-blue-500 mr-2" />
                              <span className="text-sm font-medium text-blue-700 font-body">
                                เวลา
                              </span>
                            </div>
                            <div className="text-lg font-bold text-blue-800 font-body">
                              {moment(event.start).format("HH:mm")} -{" "}
                              {moment(event.end).format("HH:mm")} น.
                            </div>
                          </div>

                          {/* ทันตแพทย์ */}
                          <div className="bg-green-50 rounded-xl p-4">
                            <div className="flex items-center mb-2">
                              <BsPerson className="text-green-500 mr-2" />
                              <span className="text-sm font-medium text-green-700 font-body">
                                ทันตแพทย์
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <img
                                src={
                                  dentist?.photo ||
                                  "/images/default-dentist.png"
                                }
                                alt={dentist?.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <span className="font-bold text-green-800 font-body">
                                {dentist?.name || "ไม่ระบุ"}
                              </span>
                            </div>
                          </div>

                          {/* การรักษา */}
                          <div className="bg-purple-50 rounded-xl p-4">
                            <div className="flex items-center mb-2">
                              <BsHeart className="text-purple-500 mr-2" />
                              <span className="text-sm font-medium text-purple-700 font-body">
                                การรักษา
                              </span>
                            </div>
                            <div className="font-bold text-purple-800 font-body">
                              {treatment?.name || "ไม่ระบุ"}
                            </div>
                            <div className="text-sm text-purple-600 font-body mt-1">
                              ฿
                              {(
                                appointment.totalPrice ||
                                treatment?.price ||
                                0
                              ).toLocaleString()}
                            </div>
                          </div>
                        </div>

                        {/* ข้อมูลเพิ่มเติม */}
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center">
                              <BsGeoAlt className="text-gray-500 mr-2" />
                              <span className="text-gray-700 font-body">
                                ห้อง: {appointment.room || "ไม่ระบุ"}
                              </span>
                            </div>
                            <div className="flex items-center">
                              <BsClock className="text-gray-500 mr-2" />
                              <span className="text-gray-700 font-body">
                                ระยะเวลา:{" "}
                                {treatment?.duration ||
                                  appointment.duration ||
                                  30}{" "}
                                นาที
                              </span>
                            </div>
                          </div>
                        </div>

                        {appointment.status === "กำลังพิจารณา" && (
                          <div className="mt-6 flex gap-2">
                            <button
                              className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors font-body"
                              onClick={() =>
                                setConfirmAction({
                                  open: true,
                                  id: appointment._id,
                                  status: "ไม่อนุมัติ",
                                  name: patient?.name || "",
                                })
                              }
                              disabled={actionLoading}
                            >
                              ปฏิเสธ
                            </button>
                            <button
                              className="flex-1 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors font-body"
                              onClick={() =>
                                setConfirmAction({
                                  open: true,
                                  id: appointment._id,
                                  status: "อนุมัติแล้ว",
                                  name: patient?.name || "",
                                })
                              }
                              disabled={actionLoading}
                            >
                              อนุมัติ
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={() => setShowDailyEventsModal(false)}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg font-semibold font-body"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Detail Modal */}

      {confirmAction.open && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-[99999]">
          <div className="bg-white rounded-xl max-w-md w-full p-8 border shadow-lg animate-fade-in-up">
            <h3 className="font-bold text-lg mb-4 font-body text-center">
              {confirmAction.status === "อนุมัติแล้ว"
                ? "ยืนยันการอนุมัติ"
                : "ยืนยันการปฏิเสธ"}
            </h3>
            <p className="text-gray-600 text-sm mb-6 font-body text-center">
              คุณต้องการ
              {confirmAction.status === "อนุมัติแล้ว" ? "อนุมัติ" : "ปฏิเสธ"}
              นัดหมายของ
              <span className="font-semibold mx-1">{confirmAction.name}</span>
              ใช่หรือไม่?
            </p>
            <div className="flex gap-3 justify-center">
              <button
                className="px-5 py-2 rounded-lg border bg-gray-100 hover:bg-gray-200 font-body"
                onClick={handleCancelAction}
                disabled={actionLoading}
              >
                ยกเลิก
              </button>
              <button
                className={
                  "px-5 py-2 rounded-lg font-body " +
                  (confirmAction.status === "อนุมัติแล้ว"
                    ? "bg-green-500 hover:bg-green-600 text-white"
                    : "bg-red-500 hover:bg-red-600 text-white")
                }
                onClick={handleConfirmAction}
                disabled={actionLoading}
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}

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

      <style jsx>{`
        /* ✅ กำหนดฟอนต์แบบ force ให้กับ calendar */
        .rbc-calendar,
        .rbc-calendar *,
        .rbc-btn-group button,
        .rbc-toolbar-label,
        .rbc-header,
        .rbc-event-content,
        :global(.rbc-show-more) {
          color: #3b82f6 !important;
          background: transparent !important;
          font-size: 12px !important;
          font-weight: 600 !important;
          padding: 2px 5px !important;
          margin: 2px 0 !important;
          text-align: left !important;
          cursor: pointer !important; /* เปลี่ยนให้เป็น cursor pointer */
          display: block !important; /* เพิ่ม display block */
        }
        ,
        .rbc-agenda-view,
        .rbc-date-cell,
        .rbc-event {
          font-family: "Kanit", -apple-system, BlinkMacSystemFont, "Segoe UI",
            "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans",
            "Helvetica Neue", sans-serif !important;
        }

        :global(.rbc-event) {
          padding: 2px 5px !important;
          margin-top: 2px !important;
          margin-bottom: 2px !important;
          border-radius: 6px !important;
          line-height: 1.4 !important;
        }

        /* ✅ Toolbar styling เหมือน AppointmentCalendarPage */
        .rbc-toolbar {
          margin-bottom: 20px;
          padding: 16px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          font-family: "Kanit", sans-serif !important;
        }

        :global(.rbc-month-row) {
          min-height: 110px; /* ลดความสูงลงเล็กน้อย อาจจะดูดีกว่า */
          display: flex;
          flex-direction: column;
        }

        .rbc-toolbar button {
          background: #ffffff;
          border: 1px solid #d1d5db;
          color: #374151;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 500;
          transition: all 0.2s ease;
          margin: 0 2px;
          font-family: "Kanit", sans-serif !important;
        }

        .rbc-toolbar button:hover {
          background: #f3f4f6;
          border-color: #9ca3af;
          transform: translateY(-1px);
        }

        .rbc-toolbar button.rbc-active {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        /* ✅ Toolbar Label */
        .rbc-toolbar-label {
          font-family: "Kanit", sans-serif !important;
          font-weight: 600 !important;
          font-size: 1.25rem;
          color: #1f2937;
        }

        /* ✅ Header styling */
        .rbc-header {
          color: #374151;
          font-weight: 600 !important;
          padding: 2px 8px;
          border: none;
          border-bottom: 2px solid #d1d5db;
          font-family: "Kanit", sans-serif !important;
        }

        /* ✅ Month view styling */
        :global(.rbc-month-view) {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }

        .rbc-date-cell {
          text-align: right !important;
          padding: 8px 8px 8px 4px !important;
        }

        .rbc-date-cell a,
        .rbc-date-cell .rbc-button-link {
          float: right;
          font-weight: 500;
          font-family: "Kanit", sans-serif !important;
          color: #374151;
        }

        /* ✅ Today styling */
        .rbc-today {
          background-color: rgba(59, 130, 246, 0.1) !important;
        }

        .rbc-off-range-bg {
          background-color: #f9fafb;
        }

        /* ✅ Event styling */
        .rbc-event,
        .rbc-agenda-event-cell {
          border-radius: 8px !important;
          padding: 4px 8px !important;
          margin: 2px 0 !important;
          min-width: 0;
          max-width: 98%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-family: "Kanit", sans-serif !important;
          font-weight: 500 !important;
        }

        /* ✅ Show More Link */
        .rbc-show-more {
          background: linear-gradient(
            135deg,
            #6366f1 0%,
            #4f46e5 100%
          ) !important;
          color: white !important;
          border: none !important;
          border-radius: 8px !important;
          padding: 4px 8px !important;
          font-size: 12px !important;
          font-weight: 600 !important;
          margin: 2px !important;
          transition: all 0.3s ease !important;
          font-family: "Kanit", sans-serif !important;
          box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3) !important;
        }

        :global(.rbc-show-more:hover) {
          text-decoration: underline !important;
          color: #1d4ed8 !important;
        }

        /* ✅ Week and Day views */
        .rbc-time-view {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
        }

        .rbc-time-header {
          border-bottom: 2px solid #e5e7eb;
        }

        .rbc-time-content {
          border-top: none;
        }

        .rbc-time-slot {
          border-top: 1px solid #f3f4f6;
        }

        .rbc-timeslot-group {
          border-bottom: 1px solid #e5e7eb;
        }

        /* ✅ Agenda view */
        .rbc-agenda-view {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
          font-family: "Kanit", sans-serif !important;
        }

        .rbc-agenda-view * {
          font-family: "Kanit", sans-serif !important;
        }

        .rbc-agenda-view table {
          width: 100%;
        }

        .rbc-agenda-view .rbc-agenda-date-cell {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          font-weight: 600;
          color: #374151;
          font-family: "Kanit", sans-serif !important;
        }

        .rbc-date-cell:hover {
          background-color: rgba(59, 130, 246, 0.05) !important;
          cursor: pointer;
        }

        /* ✅ Responsive adjustments */
        @media (max-width: 768px) {
          .rbc-toolbar {
            flex-direction: column;
            align-items: stretch;
          }

          rbc-event:hover {
            transform: scale(1.02) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
            z-index: 10 !important;
          }

          /* ✅ Daily modal animations */
          .daily-modal-enter {
            opacity: 0;
            transform: scale(0.9);
          }

          .daily-modal-enter-active {
            opacity: 1;
            transform: scale(1);
            transition: all 0.3s ease-out;
          }

          :global(.rbc-row-content) {
            flex-grow: 1; /* ทำให้ content ขยายเต็มพื้นที่ที่เหลือ */
            min-height: 0; /* สำคัญมากสำหรับ Flexbox layout */
          }

          .rbc-toolbar-label {
            margin: 8px 0;
            text-align: center;
            font-size: 18px;
            font-weight: 600;
          }

          .rbc-btn-group {
            display: flex;
            justify-content: center;
            margin: 4px 0;
          }

          .rbc-toolbar button {
            flex: 1;
            max-width: 80px;
            font-size: 12px;
            padding: 6px 8px;
          }
        }

        /* ✅ Animation classes */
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
          opacity: 0;
          animation: fadeInUp 0.5s ease-out forwards;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-slide-in {
          animation: slideIn 0.6s ease-out forwards;
        }

        /* ✅ Scrollbar styling */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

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
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .event-card {
          animation: slideInUp 0.4s ease-out forwards;
        }

        .event-card:nth-child(1) {
          animation-delay: 0.1s;
        }
        .event-card:nth-child(2) {
          animation-delay: 0.2s;
        }
        .event-card:nth-child(3) {
          animation-delay: 0.3s;
        }
        .event-card:nth-child(4) {
          animation-delay: 0.4s;
        }
        .event-card:nth-child(5) {
          animation-delay: 0.5s;
        }

        /* ✅ Enhanced scrollbar for modals */
        .scrollbar-hide::-webkit-scrollbar {
          width: 8px;
        }

        .scrollbar-hide::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .scrollbar-hide::-webkit-scrollbar-thumb {
          background: linear-gradient(135deg, #cbd5e1, #94a3b8);
          border-radius: 10px;
        }

        .scrollbar-hide::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(135deg, #94a3b8, #64748b);
        }

        @media (max-width: 768px) {
          /* ปรับ Toolbar ของปฏิทิน */
          .rbc-toolbar {
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }
          .rbc-toolbar-label {
            text-align: center;
            font-size: 1.1rem !important; /* ลดขนาด font */
          }
          .rbc-btn-group {
            justify-content: center;
          }
          .rbc-toolbar button {
            padding: 6px 12px !important;
            font-size: 0.8rem !important;
          }
          .rbc-header {
            padding: 2px 4px !important;
            font-size: 0.75rem !important;
          }
          /* ลดขนาด font ของ event */
          :global(.rbc-event) {
            font-size: 0.7rem !important;
          }
        }
      `}</style>
    </>
  );
};

export default DentistSchedule;
