import React, { useState, useEffect, useCallback } from "react";
import {
  BsPlus,
  BsSearch,
  BsFilter,
  BsChevronDown,
  BsPerson,
  BsPhone,
  BsEnvelope,
  BsCalendar,
  BsClipboardData,
  BsHeart,
  BsX,
  BsPencil,
  BsEye,
  BsFileText,
  BsGeoAlt,
  BsTrash,
} from "react-icons/bs";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import AnimatedStatCard from "../components/AnimatedStatCard";
import useAuth from "../hooks/useAuth";
import ConfirmationModal from "../components/ConfirmationModal";👈✅ แก้ไขชื่อ Component ที่ import
import moment from "moment-timezone";

const Dentist = () => {
  const { user, loading: authLoading } = useAuth();👈 2. เรียกใช้ useAuth
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newDentistData, setNewDentistData] = useState({
    name: "",
    contact: { phone: "", email: "" },
    treatmentID: [],
    photo: "",
  });
  const [dentists, setDentists] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [totalDentists, setTotalDentists] = useState(0);
  const [activeDentists, setActiveDentists] = useState(0);
  const [totalTreatments, setTotalTreatments] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDentist, setSelectedDentist] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTreatments, setSelectedTreatments] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);👈 เพิ่ม state นี้
  const [stats, setStats] = useState({
    totalDentists: 0,
    activeDentists: 0,
    dentistsWithUpcoming: 0,
    totalTreatments: 0,
    finishedThisMonth: 0,
    finishedLastMonth: 0,
    finishedPercentChange: 0,
    topDentist: null,
    topDentistCount: 0,
    totalIncomeThisMonth: 0,
  });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);State นี้ใช้ได้เลย

  const navigate = useNavigate();

 ✅ เพิ่ม state สำหรับตัวกรอง
  const [filterCriteria, setFilterCriteria] = useState({
    specialization: "",
    treatmentType: "",
    dateRange: {
      start: "",
      end: "",
    },
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [dentistRes, treatmentRes, scheduleRes, appointmentRes] =
        await Promise.all([
          apiService.get("/api/dentist"),
          apiService.get("/api/treatment"),
          apiService.get("/api/dentist-schedule"),
          apiService.get("/api/appointments/all"),
        ]);

      const activeDentistList = dentistRes.data.filter(
        (d) => d.isDeleted !== true
      );

      const treatmentList = treatmentRes.data;
      const scheduleList = scheduleRes.data;
      const appointmentList = appointmentRes.data;

      const treatmentMap = {};
      treatmentList.forEach((treatment) => {
        treatmentMap[treatment._id] = treatment;
      });

     ✅ Enhanced dentist data พร้อมดึงรายการรักษาที่ทำได้
      const enhancedDentists = activeDentistList.map((dentist) => {
       ดึงรายการรักษาที่ทันตแพทย์ทำได้
        const dentistTreatments = dentist.treatmentID
          ? dentist.treatmentID
              .map((treatmentId) => treatmentMap[treatmentId])
              .filter(Boolean)
          : [];

       หา appointments ของทันตแพทย์คนนี้
        const dentistAppointments = appointmentList.filter(
          (appointment) => appointment.dentistID === dentist._id
        );

       หา schedule ของทันตแพทย์
        const dentistSchedule = scheduleList.find(
          (schedule) => schedule.dentistID === dentist._id
        );

       นับการรักษาที่เสร็จแล้ว
        const completedTreatments = dentistAppointments.filter(
          (appointment) => appointment.status === "เคลียร์แล้ว"
        ).length;

       หาการรักษาล่าสุด
        const latestAppointment = dentistAppointments
          .filter((appointment) => appointment.status === "เคลียร์แล้ว")
          .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];

        const latestTreatmentName = latestAppointment
          ? treatmentMap[latestAppointment.treatmentID]?.name || "ไม่ระบุ"
          : "ไม่มีการรักษา";

        const latestTreatmentDate = latestAppointment
          ? latestAppointment.dateTime
          : null;

       นับนัดหมายที่กำลังจะมาถึง
        const upcomingAppointments = dentistAppointments.filter(
          (appointment) =>
            appointment.status === "อนุมัติแล้ว" &&
            new Date(appointment.dateTime) > new Date()
        ).length;

        return {
          ...dentist,
          treatmentDetails: dentistTreatments,
          schedule: dentistSchedule,
          totalAppointments: dentistAppointments.length,
          completedTreatments,
          upcomingAppointments,
          latestTreatmentName,
          latestTreatmentDate,
          appointments: dentistAppointments,
        };
      });

      setDentists(enhancedDentists);
      setTreatments(treatmentList);
      setAppointments(appointmentList);
      setTotalDentists(enhancedDentists.length);
      setActiveDentists(
        enhancedDentists.filter((d) => d.upcomingAppointments > 0).length
      );
      setTotalTreatments(treatmentList.length);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAddModalToggle = () => {
    if (!isAddModalOpen) {
     Reset form data
      setNewDentistData({
        name: "",
        contact: { phone: "", email: "" },
        treatmentID: [],
        photo: "",
      });
      setIsAddModalOpen(true);
      setTimeout(() => setIsAddModalVisible(true), 10);
    } else {
      setIsAddModalVisible(false);
      setTimeout(() => {
        setIsAddModalOpen(false);
      }, 300);
    }
  };

 ✅✅✅ เพิ่มฟังก์ชันสำหรับ Handle การเปลี่ยนแปลงในฟอร์มเพิ่ม ✅✅✅
  const handleNewDentistChange = (e) => {
    const { name, value, type, files, checked } = e.target;

    if (name === "photo" && files.length > 0) {
      setNewDentistData((prev) => ({ ...prev, photo: files[0] }));
    } else if (name === "phone" || name === "email") {
      setNewDentistData((prev) => ({
        ...prev,
        contact: { ...prev.contact, [name]: value },
      }));
    } else if (type === "checkbox" && name === "treatment") {
      const treatmentId = value;
      if (checked) {
       เพิ่ม ID เข้าไปใน Array ถ้ายังไม่มี
        setNewDentistData((prev) => ({
          ...prev,
          treatmentID: [...prev.treatmentID, treatmentId],
        }));
      } else {
       เอา ID ออกจาก Array
        setNewDentistData((prev) => ({
          ...prev,
          treatmentID: prev.treatmentID.filter((id) => id !== treatmentId),
        }));
      }
    } else {
      setNewDentistData((prev) => ({ ...prev, [name]: value }));
    }
  };

 ✅✅✅ แก้ไขฟังก์ชันสำหรับบันทึกทันตแพทย์ใหม่ ✅✅✅
 ✅ แก้ไข handleAddDentist ให้ไม่ reload หน้า
  const handleAddDentist = async () => {
    if (
      !newDentistData.name ||
      !newDentistData.contact.phone ||
      !newDentistData.contact.email
    ) {
      toast.error("กรุณากรอกชื่อ, เบอร์โทร, และอีเมลให้ครบถ้วน");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", newDentistData.name);
      formData.append("contact[phone]", newDentistData.contact.phone);
      formData.append("contact[email]", newDentistData.contact.email);
      formData.append(
        "treatmentID",
        JSON.stringify(newDentistData.treatmentID || [])
      );

      if (newDentistData.photo && newDentistData.photo instanceof File) {
        formData.append("photo", newDentistData.photo);
      }

      const response = await apiService.post("/api/dentist", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Response:", response.data);

     ✅ ปิด modal ก่อน แล้วค่อยแสดง toast
      handleAddModalToggle();

     ✅ รอให้ modal ปิดเสร็จก่อน แล้วแสดง toast
      setTimeout(() => {
        toast.success("เพิ่มทันตแพทย์ใหม่สำเร็จ!");
      }, 300);

     ✅ รีเฟรชข้อมูลแทนการ reload หน้า
      fetchData();
    } catch (error) {
      console.error("Error adding dentist:", error);
      console.error("Error response:", error.response?.data);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "เกิดข้อผิดพลาดในการเพิ่มทันตแพทย์";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("newDentistData state changed:", newDentistData);
  }, [newDentistData]);

  useEffect(() => {
   ทุกอย่าง fetch มาครบรอ data loading
    if (!(dentists.length && appointments.length && treatments.length)) return;
    const now = moment().tz("Asia/Bangkok");
    const thisMonth = now.month();👉 แก้จาก getMonth() เป็น .month()
    const thisYear = now.year();
    const lastMonth = (thisMonth - 1 + 12) % 12;
    const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

   นัดรักษาสำเร็จเดือนนี้ + เดือนที่แล้ว
    const finishedThisMonth = appointments.filter((a) => {
      if (a.status !== "เคลียร์แล้ว") return false;
      const m = moment(a.dateTime).tz("Asia/Bangkok");
      return m.month() === thisMonth && m.year() === thisYear;
    });
    const finishedLastMonth = appointments.filter(
      (a) =>
        a.status === "เคลียร์แล้ว" &&
        new Date(a.dateTime).getMonth() === lastMonth &&
        new Date(a.dateTime).getFullYear() === lastMonthYear
    );
    const finishedPercentChange =
      finishedLastMonth.length === 0
        ? 100
        : Math.round(
            ((finishedThisMonth.length - finishedLastMonth.length) /
              Math.max(1, finishedLastMonth.length)) *
              100
          );

   นับหมอที่ "active" (มีนัดเดือนนี้) หรือ "มีนัดอนาคต"
    const dentistsWithUpcoming = new Set(
      appointments
        .filter((a) => a.status === "อนุมัติแล้ว" && new Date(a.dateTime) > now)
        .map((a) => a.dentistID)
    ).size;
    const activeDentists = dentistsWithUpcoming;(หรือจะนับ "เคลียร์แล้ว" ในเดือนนี้ ในมุม month)

   รายได้รวมของหมอทุกคน (เดือนนี้)
    const totalIncomeThisMonth = finishedThisMonth.reduce(
      (sum, a) => sum + (a.totalPrice || 0),
      0
    );
   TOP Dentist ของเดือนนี้ (หมอที่ "เคลียร์แล้ว" เดือนนี้ เยอะสุด)
    const finishCountByDentist = {};
    finishedThisMonth.forEach((a) => {
      const d = a.dentistID;
      if (!finishCountByDentist[d]) finishCountByDentist[d] = 1;
      else finishCountByDentist[d]++;
    });
    let topDentistId = null,
      topDentistCount = 0;
    for (let id in finishCountByDentist) {
      if (finishCountByDentist[id] > topDentistCount) {
        topDentistId = id;
        topDentistCount = finishCountByDentist[id];
      }
    }
    const topDentist = dentists.find((d) => d._id === topDentistId) || null;

    setStats({
      totalDentists: dentists.length,
      activeDentists,
      dentistsWithUpcoming,
      totalTreatments: treatments.length,
      finishedThisMonth: finishedThisMonth.length,
      finishedLastMonth: finishedLastMonth.length,
      finishedPercentChange,
      topDentist,
      topDentistCount,
      totalIncomeThisMonth,
    });
  }, [dentists, appointments, treatments]);

  const handleViewSchedule = (dentistId, dentistName) => {
   Navigate to calendar page with dentist selected
    navigate("/dashboard/calendar", {
      state: {
        selectedDentistId: dentistId,
        selectedDentistName: dentistName,
      },
    });
  };
  const [schedules, setSchedules] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

 ✅ เพิ่มฟังก์ชันสำหรับ format วันที่เป็นภาษาไทย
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

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const response = await apiService.get("/api/dentist-schedule");
        setSchedules(response.data);
      } catch (error) {
        console.error("Error fetching schedules:", error);
      }
    };
    fetchSchedules();
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

 ✅ ฟังก์ชันเปิด modal รายละเอียดทันตแพทย์
  const handleOpenModal = async (dentistId) => {
    try {
      setLoading(true);
      const dentist = dentists.find((d) => d._id === dentistId);

      if (!dentist) {
        toast.error("ไม่พบข้อมูลทันตแพทย์");
        return;
      }

     คำนวณสถิติเพิ่มเติม
      const dentistAppointments = appointments.filter(
        (appointment) => appointment.dentistID === dentistId
      );

      const totalTreatments = dentistAppointments.filter(
        (appointment) => appointment.status === "เคลียร์แล้ว"
      ).length;

      const latestTreatment = dentistAppointments
        .filter((appointment) => appointment.status === "เคลียร์แล้ว")
        .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];

      setSelectedDentist({
        ...dentist,
        totalTreatments,
        latestTreatment,
        appointmentHistory: dentistAppointments
          .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))
          .slice(0, 10),เอา 10 รายการล่าสุด
      });

      setSelectedTreatments(dentist.treatmentID || []);

      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);👈 เพิ่ม: หน่วงเวลาเล็กน้อยเพื่อให้ CSS transition ทำงาน

      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching dentist details:", error);
      toast.error("ไม่สามารถโหลดข้อมูลทันตแพทย์ได้");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);👈 เพิ่ม: เริ่ม animation การปิด
    setTimeout(() => {
      setIsModalOpen(false);
      setSelectedDentist(null);
      setIsEditMode(false);
    }, 300);👈 เพิ่ม: รอให้ animation จบ (300ms คือระยะเวลา transition)
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

 Filter dentists
 ✅ ฟังก์ชันกรองทันตแพทย์
  const filteredDentists = dentists.filter((dentist) => {
    const matchesSearch =
      dentist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dentist.contact?.email
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      dentist.contact?.phone?.includes(searchQuery);

   กรองตามประเภทการรักษา
    const matchesTreatment = filterCriteria.treatmentType
      ? dentist.treatmentDetails?.some(
          (treatment) => treatment._id === filterCriteria.treatmentType
        )
      : true;

   กรองตามช่วงวันที่ในตารางเวลา
    const matchesDateRange = (() => {
      if (!filterCriteria.dateRange.start || !filterCriteria.dateRange.end) {
        return true;
      }

      const startDate = new Date(filterCriteria.dateRange.start);
      const endDate = new Date(filterCriteria.dateRange.end);

      return dentist.schedule?.workingDays?.some((day) => {
        const dayDate = new Date(day.date);
        return dayDate >= startDate && dayDate <= endDate;
      });
    })();

    return matchesSearch && matchesTreatment && matchesDateRange;
  });

  const handleSaveDentist = async () => {
    try {
      setLoading(true);

      const updatedData = {
        name: selectedDentist.name,
        contact: selectedDentist.contact,
        treatmentID: selectedTreatments,✅ อัปเดตรายการรักษา
      };

      await apiService.put(`/api/dentist/${selectedDentist._id}`, updatedData);

      setIsEditMode(false);
      toast.success("บันทึกข้อมูลทันตแพทย์สำเร็จ");

     Refresh data
      window.location.reload();
    } catch (error) {
      console.error("Error saving dentist:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDentist = async () => {
   ไม่ต้องเช็ค window.confirm แล้ว
    try {
      setLoading(true);
      await apiService.delete(`/api/dentist/${selectedDentist._id}`);

     ปิด Modal ทั้งสอง
      handleCloseModal();ปิด Modal รายละเอียด
      setIsConfirmModalOpen(false);ปิด Modal ยืนยัน

     ใช้ setTimeout เพื่อให้ UI มีเวลาอัปเดตก่อนแสดง toast
      setTimeout(() => {
        toast.success(`ลบทันตแพทย์ "${selectedDentist.name}" สำเร็จ`);
        fetchData();รีเฟรชข้อมูลในตาราง
      }, 300);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "ไม่สามารถลบทันตแพทย์ได้";
      toast.error(errorMessage);
      setIsConfirmModalOpen(false);ปิด modal ยืนยันเมื่อเกิด error
    } finally {
      setLoading(false);
    }
  };

 ✅ เพิ่มฟังก์ชันดูผู้ป่วย
  const handleViewPatients = (dentistId, dentistName) => {
    navigate("/dashboard/patient", {
      state: {
        selectedDentistId: dentistId,
        selectedDentistName: dentistName,
      },
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      อนุมัติแล้ว: "bg-green-100 text-green-800",
      กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
      ยกเลิก: "bg-red-100 text-red-800",
      เคลียร์แล้ว: "bg-blue-100 text-blue-800",
      ไม่มีการรักษา: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium font-body ${
          statusConfig[status] || statusConfig["ไม่มีการรักษา"]
        }`}
      >
        {status}
      </span>
    );
  };

  const formData = new FormData();
  formData.append("name", newDentistData.name);
  formData.append("contact[phone]", newDentistData.contact.phone);
  formData.append("contact[email]", newDentistData.contact.email);
  formData.append("treatmentID", JSON.stringify(newDentistData.treatmentID));
  if (newDentistData.photo instanceof File) {
    formData.append("photo", newDentistData.photo);
  }

  const handleFilterToggle = () => setIsFilterOpen((prev) => !prev);

  return (
    <>
      <style>{`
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
      `}</style>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* ✅ Enhanced Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                ข้อมูลทันตแพทย์
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการและติดตามข้อมูลทันตแพทย์ทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* ✅ Enhanced Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="ทันตแพทย์ทั้งหมด"
              value={stats.totalDentists}
              subtitle={`Active เดือนนี้ ${stats.activeDentists}`}
              icon={<BsPerson />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="การรักษาสำเร็จเดือนนี้"
              value={stats.finishedThisMonth}
              subtitle={
                stats.finishedPercentChange !== 0
                  ? `${stats.finishedPercentChange > 0 ? "+" : ""}${
                      stats.finishedPercentChange
                    }% จากเดือนที่แล้ว`
                  : "เดือนนี้"
              }
              icon={<BsClipboardData />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="รายได้จากการรักษา"
              value={stats.totalIncomeThisMonth}
              subtitle="เฉพาะรายการเสร็จสิ้นเดือนนี้"
              icon={<BsHeart />}
              colorTheme="purple"
            />
            <AnimatedStatCard
              title="ผลงานสูงสุด (เดือนนี้)"
              value={stats.topDentistCount || " - "}
              subtitle={`โดย: ${stats.topDentist?.name || 0}`}
              icon={<BsFileText />}
              colorTheme="green"
            />
          </div>

          {/* ✅ Search and Filter Section */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหาทันตแพทย์ (ชื่อ, เบอร์โทร, อีเมล)..."
                className="w-full font-body pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              {/* Filter Button */}
              <div className="relative">
                <button
                  onClick={handleFilterToggle}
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
                    ตัวกรองข้อมูล
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                        รายการรักษา
                      </label>
                      <select
                        name="treatmentType"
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
                        ช่วงวันที่ปฏิบัติงาน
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
                          placeholder="วันที่เริ่ม"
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
                          placeholder="วันที่สิ้นสุด"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={() =>
                        setFilterCriteria({
                          specialization: "",
                          treatmentType: "",
                          dateRange: {
                            start: "",
                            end: "",
                          },
                        })
                      }
                      className="flex-1 px-4 py-2 font-body border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      รีเซ็ต
                    </button>
                    <button
                      onClick={handleFilterToggle}
                      className="flex-1 px-4 py-2 font-body bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      ตกลง
                    </button>
                  </div>
                </div>
              </div>

              {/* ✅ Add Dentist Button - ย้ายมาไว้ข้างขวา */}
              {user?.status == 5 && (
                <button
                  onClick={handleAddModalToggle}
                  className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body whitespace-nowrap"
                >
                  <div className="flex items-center space-x-3">
                    <BsPlus
                      size={20}
                      className="transition-transform group-hover:rotate-90 duration-300"
                    />
                    <span>เพิ่มทันตแพทย์</span>
                  </div>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </button>
              )}
            </div>
          </div>

          {/* ✅ Enhanced Table */}
          <div className="bg-gray-50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ทันตแพทย์
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      รายการรักษาที่ทำได้
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การรักษาเสร็จสิ้น
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การรักษาล่าสุด
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      วันที่รักษาล่าสุด
                    </th>
                    <th className="px-6 py-4 text-center font-body text-sm font-semibold text-gray-700">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                          <span className="ml-3 font-body text-gray-500">
                            กำลังโหลดข้อมูล...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredDentists.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 font-body text-center text-gray-500"
                      >
                        ไม่พบข้อมูลทันตแพทย์
                      </td>
                    </tr>
                  ) : (
                    filteredDentists.map((dentist, index) => (
                      <tr
                        key={dentist._id}
                        className="animate-fade-in-up hover:bg-gray-50 transition-colors duration-200"
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        <td className="px-6 py-4">
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={() => handleOpenModal(dentist._id)}
                          >
                            <img
                              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                              src={
                                dentist.photo ||
                                "https://www.pinnacledentalgroupmi.com/wp-content/uploads/2023/11/general-dentistry-img.jpeg"
                              }
                              alt={dentist.name}
                            />
                            <div className="ml-4">
                              <div className="text-base font-body font-semibold text-gray-900">
                                {dentist.name}
                              </div>
                              <div className="text-sm font-body text-gray-500 flex items-center">
                                <BsPhone className="mr-1" />
                                {dentist.contact?.phone || "ไม่ระบุ"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-sm">
                            {dentist.treatmentDetails &&
                            dentist.treatmentDetails.length > 0
                              ? dentist.treatmentDetails
                                  .map((treatment) => treatment.name)
                                  .join(", ")
                              : "ไม่ระบุ"}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {dentist.treatmentDetails?.length || 0} รายการ
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-lg font-semibold text-green-600">
                            {dentist.completedTreatments || 0}
                          </div>
                          <div className="text-xs text-gray-500">การรักษา</div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-sm text-gray-900">
                            {dentist.latestTreatmentName}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-body text-gray-900">
                          {dentist.latestTreatmentDate
                            ? formatThaiDate(dentist.latestTreatmentDate)
                            : "ไม่มีข้อมูล"}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleOpenModal(dentist._id)}
                            className="inline-flex font-body font-semibold items-center gap-1 px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                          >
                            <span>ดูข้อมูล</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {/* ✅ Enhanced Dentist Detail Modal */}
      {isModalOpen && selectedDentist && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
          <div
            className={`
              bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden
              transition-all duration-300 ease-in-out
              ${isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}
            `}
          >
            {" "}
            {/* ✅ Enhanced Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-8 flex justify-between items-center rounded-t-3xl">
              <div className="flex items-center">
                <div className="relative">
                  <img
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl mr-6"
                    src={
                      selectedDentist.photo ||
                      "https://www.pinnacledentalgroupmi.com/wp-content/uploads/2023/11/general-dentistry-img.jpeg"
                    }
                    alt={selectedDentist.name}
                  />
                </div>
                <div>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-body">
                      ID: {selectedDentist._id?.slice(-6) || "N/A"}
                    </span>
                    <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-body">
                      ทันตแพทย์
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold font-body mb-1">
                    {selectedDentist.name}
                  </h3>
                  <p className="text-blue-100 font-body text-lg">
                    ทันตแพทย์ผู้เชี่ยวชาญ
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-3xl" />
              </button>
            </div>
            {/* ✅ Modal Content with hidden scrollbar */}
            <div
              className="overflow-y-auto max-h-[calc(95vh-200px)]"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              <style>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>

              <div className="p-8">
                {!isEditMode ? (
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* ✅ Main Dentist Information */}
                    <div className="xl:col-span-2 mb-16 space-y-8">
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
                                {selectedDentist.contact?.phone || "ไม่ระบุ"}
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
                                {selectedDentist.contact?.email || "ไม่ระบุ"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ✅ Treatment Specializations */}
                      {/* ✅ Treatment Specializations */}
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-purple-500 p-3 rounded-xl mr-4">
                            <BsHeart className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            ความเชี่ยวชาญ
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedDentist.treatmentDetails &&
                          selectedDentist.treatmentDetails.length > 0 ? (
                            selectedDentist.treatmentDetails.map(
                              (treatment, index) => (
                                <div
                                  key={index}
                                  className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                                >
                                  <div className="flex justify-between items-center">
                                    <div className="flex-1">
                                      <h5 className="font-semibold text-gray-800 font-body">
                                        {treatment.name}
                                      </h5>
                                      <div className="text-sm text-gray-600 font-body mt-1">
                                        ฿{treatment.price?.toLocaleString()} •{" "}
                                        {treatment.duration} นาที
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            )
                          ) : (
                            <div className="col-span-2 text-center py-8 text-gray-500 font-body">
                              ไม่มีข้อมูลความเชี่ยวชาญ
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ✅ Recent Treatments */}
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-orange-500 p-3 rounded-xl mr-4">
                            <BsClipboardData className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            การรักษาล่าสุด
                          </h4>
                        </div>
                        <div
                          className="space-y-3 max-h-80 overflow-y-auto"
                          style={{
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                          }}
                        >
                          <style>{`
                            div::-webkit-scrollbar {
                              display: none;
                            }
                          `}</style>
                          {selectedDentist.appointmentHistory &&
                          selectedDentist.appointmentHistory.length > 0 ? (
                            selectedDentist.appointmentHistory
                              .slice(0, 5)
                              .map((appointment, index) => (
                                <div
                                  key={index}
                                  className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                      <p className="text-sm font-semibold text-gray-800 font-body">
                                        {appointment.treatmentName || "ไม่ระบุ"}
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
                                    <p className="text-xs text-gray-500 font-body">
                                      ห้อง {appointment.room}
                                    </p>
                                  </div>
                                </div>
                              ))
                          ) : (
                            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                              <BsCalendar className="mx-auto text-4xl text-gray-300 mb-3" />
                              <p className="text-gray-500 font-body">
                                ไม่มีประวัติการรักษา
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ✅ Right Sidebar */}
                    <div className="space-y-6">
                      {/* Action Buttons */}
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 shadow-sm">
                        <h4 className="text-lg font-bold text-gray-800 mb-4 font-body">
                          การดำเนินการ
                        </h4>
                        <div className="space-y-3">
                          {user?.status == 5 && (
                            <button
                              onClick={handleEdit}
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsPencil className="text-lg" />
                              <span className="font-semibold">แก้ไขข้อมูล</span>
                            </button>
                          )}
                          <button
                            onClick={() =>
                              handleViewSchedule(
                                selectedDentist._id,
                                selectedDentist.name
                              )
                            }
                            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                          >
                            <BsCalendar className="text-lg" />
                            <span className="font-semibold">ดูตารางเวลา</span>
                          </button>
                          <button
                            onClick={() =>
                              handleViewPatients(
                                selectedDentist._id,
                                selectedDentist.name
                              )
                            }
                            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                          >
                            <BsPerson className="text-lg" />
                            <span className="font-semibold">ดูผู้ป่วย</span>
                          </button>
                          {user?.status == 5 && (
                            <button
                              onClick={() => setIsConfirmModalOpen(true)}👈✅ เปิด Modal ยืนยันเมื่อคลิก
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsTrash className="text-lg" />
                              <span className="font-semibold">ลบทันตแพทย์</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <ConfirmationModal
                        isOpen={isConfirmModalOpen}
                        onClose={() => setIsConfirmModalOpen(false)}
                        onConfirm={handleDeleteDentist}
                        isLoading={loading}
                        title="ยืนยันการลบข้อมูล"
                        message={`คุณแน่ใจหรือไม่ว่าต้องการลบทันตแพทย์ "${selectedDentist?.name}" ออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้`}
                        confirmText="ยืนยันการลบ"
                        confirmColor="red"👈✅ กำหนดสีปุ่มยืนยันเป็นสีแดง
                      />
                      {/* ✅ Stats Card */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsClipboardData className="mr-3 text-blue-600" />
                          สถิติการรักษา
                        </h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              การรักษาทั้งหมด
                            </span>
                            <span className="text-2xl font-bold text-blue-600 font-body">
                              {selectedDentist.totalAppointments || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              การรักษาเสร็จสิ้น
                            </span>
                            <span className="text-2xl font-bold text-green-600 font-body">
                              {selectedDentist.totalTreatments || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              นัดหมายที่กำลังจะมา
                            </span>
                            <span className="text-2xl font-bold text-orange-600 font-body">
                              {selectedDentist.upcomingAppointments || 0}
                            </span>
                          </div>
                          <div className="p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              การรักษาล่าสุด
                            </span>
                            <p className="text-sm font-semibold text-gray-800 font-body mt-1">
                              {selectedDentist.latestTreatment
                                ? formatThaiDate(
                                    selectedDentist.latestTreatment.dateTime
                                  )
                                : "ไม่มีข้อมูล"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* ✅ Performance Metrics */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsFileText className="mr-3 text-gray-600" />
                          ประสิทธิภาพ
                        </h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 font-body">
                              อัตราความสำเร็จ
                            </span>
                            <div className="flex items-center">
                              <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{
                                    width: `${
                                      selectedDentist.totalAppointments > 0
                                        ? (selectedDentist.totalTreatments /
                                            selectedDentist.totalAppointments) *
                                          100
                                        : 0
                                    }%`,
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-semibold text-gray-800 font-body">
                                {selectedDentist.totalAppointments > 0
                                  ? Math.round(
                                      (selectedDentist.totalTreatments /
                                        selectedDentist.totalAppointments) *
                                        100
                                    )
                                  : 0}
                                %
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 font-body">
                              จำนวนความเชี่ยวชาญ
                            </span>
                            <span className="text-lg font-bold text-purple-600 font-body">
                              {selectedDentist.treatmentID?.length || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                 ✅ Enhanced Edit Mode
                  <div className="space-y-8 mb-17">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-xl p-6 mb-8">
                      <div className="flex items-center">
                        <BsPencil className="text-yellow-600 mr-3 text-xl" />
                        <div>
                          <h3 className="text-xl font-bold text-yellow-800 font-body">
                            โหมดแก้ไขข้อมูล
                          </h3>
                          <p className="text-yellow-700 font-body mt-1">
                            กรุณาแก้ไขข้อมูลทันตแพทย์ที่ต้องการเปลี่ยนแปลง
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
                              ชื่อทันตแพทย์ *
                            </label>
                            <input
                              type="text"
                              name="name"
                              value={selectedDentist.name}
                              onChange={(e) =>
                                setSelectedDentist({
                                  ...selectedDentist,
                                  name: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="กรอกชื่อทันตแพทย์"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              รูปภาพโปรไฟล์
                            </label>
                            <input
                              type="file"
                              name="photo"
                              accept="image/*"
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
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
                              name="phone"
                              value={selectedDentist.contact?.phone || ""}
                              onChange={(e) =>
                                setSelectedDentist({
                                  ...selectedDentist,
                                  contact: {
                                    ...selectedDentist.contact,
                                    phone: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="เช่น 081-234-5678"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              อีเมล *
                            </label>
                            <input
                              type="email"
                              name="email"
                              value={selectedDentist.contact?.email || ""}
                              onChange={(e) =>
                                setSelectedDentist({
                                  ...selectedDentist,
                                  contact: {
                                    ...selectedDentist.contact,
                                    email: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="dentist@email.com"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="col-span-2 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsHeart className="mr-3 text-orange-600" />
                          จัดการรายการรักษา
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto">
                          {treatments.map((treatment) => (
                            <label
                              key={treatment._id}
                              className="flex items-center p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedTreatments.includes(
                                  treatment._id
                                )}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedTreatments([
                                      ...selectedTreatments,
                                      treatment._id,
                                    ]);
                                  } else {
                                    setSelectedTreatments(
                                      selectedTreatments.filter(
                                        (id) => id !== treatment._id
                                      )
                                    );
                                  }
                                }}
                                className="mr-3 w-4 h-4 accent-orange-500"
                              />
                              <div className="flex-1">
                                <div className="font-semibold text-gray-800 font-body">
                                  {treatment.name}
                                </div>
                                <div className="text-sm text-gray-600 font-body">
                                  ฿{treatment.price?.toLocaleString()} •{" "}
                                  {treatment.duration} นาที
                                </div>
                              </div>
                            </label>
                          ))}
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
                    onClick={handleSaveDentist}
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
                  onClick={handleCloseModal}
                  className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg font-semibold font-body"
                >
                  ปิด
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ✅✅✅ Modal สำหรับเพิ่มทันตแพทย์ใหม่ ✅✅✅ */}

      {/* ✅✅✅ Modal สำหรับเพิ่มทันตแพทย์ใหม่ (ปรับปรุงใหม่) ✅✅✅ */}
      {isAddModalOpen && (
        <div
          className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-opacity duration-300 ease-in-out ${
            isAddModalVisible
              ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isAddModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold font-body">
                เพิ่มทันตแพทย์ใหม่
              </h3>
              <button
                onClick={handleAddModalToggle}
                className="p-2 hover:bg-white/20 rounded-full transition"
              >
                <BsX className="text-2xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div
              className="overflow-y-auto max-h-[calc(95vh-150px)] p-8"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              <style>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Column 1: Basic & Contact Info */}
                <div className="space-y-8">
                  {/* Basic Information */}
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                    <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                      <BsPerson className="mr-3 text-blue-600" />
                      ข้อมูลพื้นฐาน
                    </h4>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          ชื่อทันตแพทย์ *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={newDentistData.name}
                          onChange={handleNewDentistChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                          placeholder="กรอกชื่อ-นามสกุล"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          รูปภาพโปรไฟล์
                        </label>
                        <input
                          type="file"
                          name="photo"
                          onChange={handleNewDentistChange}
                          accept="image/*"
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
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
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          เบอร์โทรศัพท์ *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={newDentistData.contact.phone}
                          onChange={handleNewDentistChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500"
                          placeholder="เช่น 0812345678"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          อีเมล *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={newDentistData.contact.email}
                          onChange={handleNewDentistChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500"
                          placeholder="dentist@email.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 2: Treatments */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                    <BsHeart className="mr-3 text-orange-600" />
                    รายการรักษาที่ทำได้
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-2">
                    {treatments.map((treatment) => (
                      <label
                        key={treatment._id}
                        className="flex items-center p-3 bg-white rounded-xl shadow-sm hover:bg-orange-50 transition-colors cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          name="treatment"
                          value={treatment._id}
                          checked={newDentistData.treatmentID.includes(
                            treatment._id
                          )}
                          onChange={handleNewDentistChange}
                          className="mr-3 h-4 w-4 accent-orange-500"
                        />
                        <span className="font-semibold text-gray-800 font-body">
                          {treatment.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-8 py-4 flex justify-end gap-4 border-t">
              <button
                onClick={handleAddModalToggle}
                className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-200 transition font-semibold"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleAddDentist}
                disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 flex items-center gap-2 font-semibold"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>กำลังเพิ่ม...</span>
                  </>
                ) : (
                  <>
                    <BsPlus size={22} />
                    <span>เพิ่มทันตแพทย์</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Toast Container */}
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
    </>
  );
};

export default Dentist;
