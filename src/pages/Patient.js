import React, { useState, useEffect } from "react";
import {
  BsPlus,
  BsFunnel,
  BsPencil,
  BsCalendar2Minus,
  BsSearch,
  BsGenderFemale,
  BsCalendar,
  BsX,
  BsPerson,
  BsPhone,
  BsEnvelope,
  BsGeoAlt,
  BsFileText,
  BsHeart,
  BsClipboardData,
  BsEye,
  BsFilter,
  BsChevronDown,
  BsChevronUp,
} from "react-icons/bs";
import apiService from "../api";
import useAuth from "../hooks/useAuth";👈 อย่าลืม import
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AddAppointmentModal from "../components/AddAppointmentModal";
import PatientDetailModal from "../components/PatientDetailModal";
import AnimatedStatCard from "../components/AnimatedStatCard";ปรับ path ให้ถูกต้อง
const Patient = () => {
  const { user } = useAuth();✅ 1. เรียกใช้ useAuth เพื่อเอาข้อมูลผู้ใช้
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [activePatients, setActivePatients] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);👈 เพิ่ม state นี้
  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] =
    useState(false);
  const [appointmentTargetPatient, setAppointmentTargetPatient] =
    useState(null);
  const [stats, setStats] = useState({
    newPatientsThisMonth: 0,
    newPatientsLastMonth: 0,
    newPatientsPercentChange: 0,

    activePatientsThisMonth: 0,คนที่มีนัด 'อนุมัติแล้ว/เคลียร์แล้ว' ในเดือนนี้
    activePatientsLastMonth: 0,
    activePatientsPercentChange: 0,

    appointmentsThisMonth: 0,
    appointmentsLastMonth: 0,
    appointmentsPercentChange: 0,

    topTreatment: null,
  });

  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
 ✅ เพิ่ม state สำหรับตรวจสอบความซ้ำ
  const [validationErrors, setValidationErrors] = useState({
    email: "",
    tel: "",
  });
  const [patientData, setPatientData] = useState({
    name: "",
    birthDay: "",
    gender: "เพศชาย",
    email: "",
    tel: "",
    profilePic: "",
    treatmentPlan: "",เพิ่มสำหรับแผนการรักษา
    assignedDentistId: "",เพิ่มสำหรับทันตแพทย์ที่รับผิดชอบ
    remainingBalance: 0,เพิ่มสำหรับยอดคงเหลือ
    notes: "",เพิ่มสำหรับหมายเหตุ
  });
  const [generatedPassword, setGeneratedPassword] = useState("");

  const [filterCriteria, setFilterCriteria] = useState({
    gender: "",
    appointmentStatus: "",
    ageRange: "",
    createdDate: "",
  });

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [patientsRes, appointmentsRes, treatmentsRes] = await Promise.all([
        apiService.get("/api/users/status/0"),
        apiService.get("/api/appointments"),
        apiService.get("/api/treatment"),
      ]);

      const activePatientsData = patientsRes.data.filter(
        (p) => p.isDeleted !== true
      );

      const appointmentsData = appointmentsRes.data;
      const treatmentsData = treatmentsRes.data;

     Create treatment name mapping
      const treatmentMap = {};
      treatmentsData.forEach((treatment) => {
        treatmentMap[treatment._id] = treatment.name;
      });

     Enhanced patient data with appointment info
      const enhancedPatients = activePatientsData.map((patient) => {
        const patientAppointments = appointmentsData.filter(
          (appointment) => appointment.userID === patient._id
        );

        const latestAppointment = patientAppointments.sort(
          (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
        )[0];

        return {
          ...patient,
          totalAppointments: patientAppointments.length,
          latestAppointment: latestAppointment
            ? treatmentMap[latestAppointment.treatmentID] || "ไม่ระบุ"
            : "ไม่มีการนัดหมาย",
          latestAppointmentDate: latestAppointment
            ? latestAppointment.dateTime
            : null,
          appointmentStatus: latestAppointment
            ? latestAppointment.status
            : "ไม่มีการนัดหมาย",
          upcomingAppointments: patientAppointments.filter(
            (appointment) =>
              new Date(appointment.dateTime) > new Date() &&
              appointment.status === "อนุมัติแล้ว"
          ).length,
        };
      });

      setPatients(enhancedPatients);
      setAppointments(appointmentsData);
      setTreatments(treatmentsData);
      setTotalPatients(enhancedPatients.length);
      setTotalAppointments(appointmentsData.length);
      setActivePatients(
        enhancedPatients.filter((p) => p.upcomingAppointments > 0).length
      );
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  function getMonth(date) {
    return new Date(date).getMonth();
  }
  function getYear(date) {
    return new Date(date).getFullYear();
  }
  function isSameMonth(date, m, y) {
    const d = new Date(date);
    return d.getMonth() === m && d.getFullYear() === y;
  }

  useEffect(() => {
    if (patients.length === 0 || appointments.length === 0) return;

    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const lastMonth = (thisMonth - 1 + 12) % 12;
    const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

   ผู้ป่วยใหม่เดือนนี้/เดือนที่แล้ว
    const newPatientsThisMonth = patients.filter((p) =>
      isSameMonth(p.createdAt, thisMonth, thisYear)
    ).length;
    const newPatientsLastMonth = patients.filter((p) =>
      isSameMonth(p.createdAt, lastMonth, lastMonthYear)
    ).length;
    const newPatientsPercentChange =
      newPatientsLastMonth === 0
        ? 100
        : Math.round(
            ((newPatientsThisMonth - newPatientsLastMonth) /
              Math.max(newPatientsLastMonth, 1)) *
              100
          );

   ผู้ป่วย Active (มีนัดเดือนนี้)
    const patientsWithAppointmentsThisMonth = new Set(
      appointments
        .filter(
          (a) =>
            isSameMonth(a.dateTime, thisMonth, thisYear) &&
            ["อนุมัติแล้ว", "เคลียร์แล้ว"].includes(a.status)
        )
        .map((a) => a.userID)
    );
    const patientsWithAppointmentsLastMonth = new Set(
      appointments
        .filter(
          (a) =>
            isSameMonth(a.dateTime, lastMonth, lastMonthYear) &&
            ["อนุมัติแล้ว", "เคลียร์แล้ว"].includes(a.status)
        )
        .map((a) => a.userID)
    );
    const activePatientsThisMonth = patientsWithAppointmentsThisMonth.size;
    const activePatientsLastMonth = patientsWithAppointmentsLastMonth.size;
    const activePatientsPercentChange =
      activePatientsLastMonth === 0
        ? 100
        : Math.round(
            ((activePatientsThisMonth - activePatientsLastMonth) /
              Math.max(activePatientsLastMonth, 1)) *
              100
          );

   นัดหมายเดือนนี้/เดือนที่แล้ว
    const appointmentsThisMonth = appointments.filter((a) =>
      isSameMonth(a.dateTime, thisMonth, thisYear)
    ).length;
    const appointmentsLastMonth = appointments.filter((a) =>
      isSameMonth(a.dateTime, lastMonth, lastMonthYear)
    ).length;
    const appointmentsPercentChange =
      appointmentsLastMonth === 0
        ? 100
        : Math.round(
            ((appointmentsThisMonth - appointmentsLastMonth) /
              Math.max(appointmentsLastMonth, 1)) *
              100
          );

   TOP treatment ในเดือนนี้
    const treatmentCounts = {};
    appointments
      .filter((a) => isSameMonth(a.dateTime, thisMonth, thisYear))
      .forEach((a) => {
        const t = a.treatmentID;
        if (!treatmentCounts[t]) treatmentCounts[t] = 1;
        else treatmentCounts[t]++;
      });
    let topTreatmentId = null,
      topCount = 0;
    for (let t in treatmentCounts) {
      if (treatmentCounts[t] > topCount) {
        topTreatmentId = t;
        topCount = treatmentCounts[t];
      }
    }
    const topTreatmentObj =
      treatments.find((t) => t._id === topTreatmentId) || null;

    setStats({
      newPatientsThisMonth,
      newPatientsLastMonth,
      newPatientsPercentChange,
      activePatientsThisMonth,
      activePatientsLastMonth,
      activePatientsPercentChange,
      appointmentsThisMonth,
      appointmentsLastMonth,
      appointmentsPercentChange,
      topTreatment: topTreatmentObj,
    });
  }, [patients, appointments, treatments]);

  const [isFilterOpen, setIsFilterOpen] = useState(false);

 ✅ ฟังก์ชันตรวจสอบอีเมลซ้ำ
  const checkEmailExists = async (email) => {
    if (!email) return;

    try {
      const response = await apiService.post("/check-email", { email });
      if (response.data.exists) {
        setValidationErrors((prev) => ({
          ...prev,
          email: "อีเมลนี้มีอยู่ในระบบแล้ว",
        }));
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          email: "",
        }));
      }
    } catch (error) {
      console.error("Error checking email:", error);
    }
  };

 ✅ ฟังก์ชันตรวจสอบเบอร์โทรซ้ำ
  const checkPhoneExists = async (tel) => {
    if (!tel) return;

    try {
      const response = await apiService.post("/check-phone", { tel });
      if (response.data.exists) {
        setValidationErrors((prev) => ({
          ...prev,
          tel: "เบอร์โทรศัพท์นี้มีอยู่ในระบบแล้ว",
        }));
      } else {
        setValidationErrors((prev) => ({
          ...prev,
          tel: "",
        }));
       ✅ ถ้าเบอร์ไม่ซ้ำ ให้ใช้เป็นรหัสผ่าน default
        setGeneratedPassword(tel);
      }
    } catch (error) {
      console.error("Error checking phone:", error);
    }
  };

 ✅ Fetch all data including appointments and treatments
  useEffect(() => {
    fetchAllData();
  }, []);

  const handleModalToggle = () => {
    setIsModalOpen(!isModalOpen);
    if (!isModalOpen) {
      setSelectedPatient(null);
      setIsEditMode(false);
      setPatientData({
        name: "",
        birthDay: "",
        gender: "เพศชาย",
        email: "",
        tel: "",
        profilePic: "",
        treatmentPlan: "",
        assignedDentistId: "",
        remainingBalance: 0,
        notes: "",
      });
      setValidationErrors({ email: "", tel: "" });
      setGeneratedPassword("");
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);เริ่ม animation เข้า
    } else {
     ---> กำลังจะปิด Modal
      setIsModalVisible(false);เริ่ม animation ออก
      setTimeout(() => {
        setIsModalOpen(false);
        setSelectedPatient(null);Reset state หลังจาก Modal หายไปแล้ว
        setIsEditMode(false);
      }, 300);รอ animation 300ms
    }
  };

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
      const year = date.getFullYear() + 543;แปลงเป็น พ.ศ.

      return `วันที่ ${day} ${month} ${year}`;
    } catch (error) {
      return "ไม่ระบุ";
    }
  };

 ✅ ปรับปรุงฟังก์ชัน handleOpenModal ให้คำนวณสถิติจากข้อมูลจริง
  const handleOpenModal = async (patientId) => {
    try {
      setLoading(true);
      const response = await apiService.get(`/api/user/${patientId}`);
      const patientDetail = response.data;

     Get patient appointments (ไม่นับที่ยกเลิก)
      const patientAppointments = appointments.filter(
        (appointment) =>
          appointment.userID === patientId && appointment.status !== "ยกเลิก"
      );

     คำนวณสถิติ
      const totalAppointments = patientAppointments.length;

     นัดหมายที่กำลังจะมาถึง (อนุมัติแล้วและวันที่ยังไม่ผ่านไป)
      const upcomingAppointments = patientAppointments.filter(
        (appointment) =>
          new Date(appointment.dateTime) > new Date() &&
          appointment.status === "อนุมัติแล้ว"
      ).length;

     การนัดหมายล่าสุด
      const latestAppointment = patientAppointments.sort(
        (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
      )[0];

      const latestAppointmentDate = latestAppointment
        ? latestAppointment.dateTime
        : null;

      setSelectedPatient({
        ...patientDetail,
        appointments: patientAppointments,
        totalAppointments,
        upcomingAppointments,
        latestAppointmentDate,
      });
      setPatientData(patientDetail);
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);เริ่ม animation เข้า
      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching patient details:", error);
      toast.error("ไม่สามารถโหลดข้อมูลผู้ป่วยได้");
    } finally {
      setLoading(false);
    }
  };

 Calculate age from birthdate
  const calculateAge = (birthDay) => {
    if (!birthDay) return "ไม่ระบุ";
    const birthDate = new Date(birthDay);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const month = today.getMonth() - birthDate.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

 ✅ ปรับปรุงฟังก์ชัน handleChange
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profilePic" && files.length > 0) {
      setPatientData({ ...patientData, [name]: files[0] });
    } else {
      setPatientData({ ...patientData, [name]: value });

     ✅ ตรวจสอบความซ้ำเมื่อกรอกข้อมูล
      if (name === "email") {
        checkEmailExists(value);
      } else if (name === "tel") {
        checkPhoneExists(value);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);เริ่ม animation ออก
    setTimeout(() => {
      setIsModalOpen(false);
      setSelectedPatient(null);
      setIsEditMode(false);
    }, 300);รอ 300ms
  };

  const handleCreateAppointmentClick = (patient) => {
   ปิด Modal ดูข้อมูลก่อน
    handleCloseModal();

   ตั้งค่าข้อมูลผู้ป่วยที่จะส่งไปให้ Modal ใหม่
    setAppointmentTargetPatient({
      id: patient._id,
      name: patient.name,
    });

   เปิด Modal ใหม่ (หน่วงเวลาเล็กน้อยเพื่อให้ UI ดูลื่นไหล)
    setTimeout(() => {
      setIsAddAppointmentModalOpen(true);
    }, 300);
  };

 Handle filter change
  const handleFilterChange = (event) => {
    setFilterCriteria({
      ...filterCriteria,
      [event.target.name]: event.target.value,
    });
  };

 Toggle filter dropdown
  const handleFilterToggle = () => {
    setIsFilterOpen(!isFilterOpen);
  };

 Filter patients based on criteria
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.tel?.includes(searchQuery) ||
      patient.email?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGender = filterCriteria.gender
      ? patient.gender === filterCriteria.gender
      : true;
    const matchesStatus = filterCriteria.appointmentStatus
      ? patient.appointmentStatus === filterCriteria.appointmentStatus
      : true;

    return matchesSearch && matchesGender && matchesStatus;
  });

 Save patient changes
  const handleSave = async () => {
    try {
      setLoading(true);
      await apiService.put(`/api/user/${selectedPatient._id}`, patientData);
      setIsModalOpen(false);
      setSelectedPatient(null);
      setIsEditMode(false);
      toast.success("บันทึกข้อมูลผู้ป่วยสำเร็จ");

     Refresh data
      window.location.reload();
    } catch (error) {
      console.error("Error saving patient details:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

 ✅ ปรับปรุงฟังก์ชัน handleAddPatient
  const handleAddPatient = async () => {
   ตรวจสอบ validation errors
    if (validationErrors.email || validationErrors.tel) {
      toast.error("กรุณาแก้ไขข้อมูลที่ผิดพลาดก่อนบันทึก");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

     ✅ เพิ่มข้อมูลพื้นฐาน
      formData.append("name", patientData.name);
      formData.append("birthDay", patientData.birthDay);
      formData.append("gender", patientData.gender);
      formData.append("tel", patientData.tel);
      formData.append("email", patientData.email);
      formData.append("password", generatedPassword);ใช้เบอร์โทรเป็นรหัสผ่าน
      formData.append("signupMethod", "manual");

      if (patientData.profilePic instanceof File) {
        formData.append("profilePic", patientData.profilePic);
      }

     ✅ เพิ่มข้อมูลแผนการรักษา (ถ้ามี)
      if (
        patientData.treatmentPlan &&
        patientData.treatmentPlan !== "ยังไม่มีแผนการรักษา"
      ) {
        const treatmentPlan = {
          type: patientData.treatmentPlan,
          startDate: new Date(),
          assignedDentistId: patientData.assignedDentistId,
          remainingBalance: parseInt(patientData.remainingBalance) || 0,
          notes: patientData.notes || "",
        };
        formData.append("treatmentPlan", JSON.stringify(treatmentPlan));
      }

      const response = await axios.post(
        "http://localhost:5001/signup",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success("เพิ่มข้อมูลผู้ป่วยสำเร็จ");

     Refresh data
      window.location.reload();

      setIsModalOpen(false);
      setPatientData({
        name: "",
        birthDay: "",
        gender: "ไม่ระบุ",
        email: "",
        tel: "",
        profilePic: "",
        treatmentPlan: "",
        assignedDentistId: "",
        remainingBalance: 0,
        notes: "",
      });
      setValidationErrors({ email: "", tel: "" });
      setGeneratedPassword("");
    } catch (error) {
      console.error("Error adding patient:", error);
      if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else {
        toast.error("ไม่สามารถเพิ่มข้อมูลผู้ป่วยได้");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "ไม่ระบุ";
    try {
      return new Date(dateString).toLocaleDateString("th-TH");
    } catch (error) {
      return "ไม่ระบุ";
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      อนุมัติแล้ว: "bg-green-100 text-green-800",
      กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
      ยกเลิก: "bg-red-100 text-red-800",
      เคลียร์แล้ว: "bg-blue-100 text-blue-800",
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

  return (
    <>
      <style jsx>{`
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
                ข้อมูลผู้ป่วย
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการและติดตามข้อมูลผู้ป่วยทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* ✅ Enhanced Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            {/* ผู้ป่วยทั้งหมด */}
            <AnimatedStatCard
              title="ผู้ป่วยทั้งหมด"
              value={totalPatients}
              subtitle={
                stats.newPatientsThisMonth +
                "                   ใหม่เดือนนี้" +
                (stats.newPatientsPercentChange !== 0
                  ? ` (${stats.newPatientsPercentChange > 0 ? "+" : ""}${
                      stats.newPatientsPercentChange
                    }%) เทียบเดือนที่แล้ว`
                  : "")
              }
              icon={<BsPerson />}
              colorTheme="blue"
            />
            {/* ผู้ป่วยที่มีนัด */}
            <AnimatedStatCard
              title="ผู้ป่วยที่มีนัดเดือนนี้"
              value={stats.activePatientsThisMonth}
              subtitle={
                stats.activePatientsPercentChange !== 0
                  ? (stats.activePatientsPercentChange > 0 ? "+" : "") +
                    stats.activePatientsPercentChange +
                    "% เทียบเดือนที่แล้ว"
                  : "เดือนนี้"
              }
              icon={<BsCalendar />}
              colorTheme="orange"
            />
            {/* นัดหมายเดือนนี้ */}
            <AnimatedStatCard
              title="การนัดหมายเดือนนี้"
              value={stats.appointmentsThisMonth}
              subtitle={
                stats.appointmentsPercentChange !== 0
                  ? (stats.appointmentsPercentChange > 0 ? "+" : "") +
                    stats.appointmentsPercentChange +
                    "% เทียบเดือนที่แล้ว"
                  : "เดือนนี้"
              }
              icon={<BsFileText />}
              colorTheme="pink"
            />
            {/* ประเภทการรักษาทั้งหมด */}
            <AnimatedStatCard
              title="โปรแกรมการรักษา"
              value={treatments.length}
              subtitle={
                stats.topTreatment
                  ? `Top เดือนนี้: ${stats.topTreatment.name || "ไม่ระบุ"}`
                  : "แสดงจำนวนโปรแกรมทั้งหมด"
              }
              icon={<BsHeart />}
              colorTheme="red"
            />
          </div>

          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหาผู้ป่วย (ชื่อ, เบอร์โทร, อีเมล)..."
                className="w-full font-body pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="relative">
              <button
                onClick={handleFilterToggle}
                className="flex items-center font-body gap-2 px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
              >
                <BsFilter />
                <span>ตัวกรอง</span>
                <BsChevronDown
                  className={`transition-transform ${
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
                      เพศ
                    </label>
                    <select
                      name="gender"
                      value={filterCriteria.gender}
                      onChange={handleFilterChange}
                      className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="เพศชาย">เพศชาย</option>
                      <option value="เพศหญิง">เพศหญิง</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      สถานะการนัดหมาย
                    </label>
                    <select
                      name="appointmentStatus"
                      value={filterCriteria.appointmentStatus}
                      onChange={handleFilterChange}
                      className="w-full font-body p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="อนุมัติแล้ว">อนุมัติแล้ว</option>
                      <option value="กำลังพิจารณา">กำลังพิจารณา</option>
                      <option value="ยกเลิก">ยกเลิก</option>
                      <option value="เคลียร์แล้ว">เคลียร์แล้ว</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() =>
                      setFilterCriteria({
                        gender: "",
                        appointmentStatus: "",
                        ageRange: "",
                        createdDate: "",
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

            {user?.status !== "1" && (
              <button
                onClick={handleModalToggle}
                className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white  px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
              >
                <div className="flex items-center space-x-3">
                  <BsPlus
                    size={24}
                    className="transition-transform group-hover:rotate-90 duration-300"
                  />
                  <span>เพิ่มผู้ป่วยใหม่</span>
                </div>
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
              </button>
            )}
          </div>

          <div className="bg-gray-50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ผู้ป่วย
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การนัดหมายล่าสุด
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      สถานะ
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      วันที่นัดล่าสุด
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      วันที่สมัคร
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
                  ) : filteredPatients.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 font-body text-center text-gray-500"
                      >
                        ไม่พบข้อมูลผู้ป่วย
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((patient, index) => (
                      <tr
                        key={patient._id}ใช้ id ที่ไม่ซ้ำกันเป็น key ดีกว่า index
                        className="animate-fade-in-up hover:bg-gray-50 transition-colors duration-200"✅ เพิ่มคลาสที่นี่
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        <td className="px-6 py-4">
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={() => handleOpenModal(patient._id)}
                          >
                            <img
                              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                              src={
                                patient.profilePic ||
                                "/images/default-profile.png"
                              }
                              alt={patient.name}
                            />
                            <div className="ml-4">
                              <div className="text-base font-body font-semibold text-gray-900">
                                {patient.name}
                              </div>
                              <div className="text-sm font-body text-gray-500 flex items-center">
                                <BsPhone className="mr-1" />
                                {patient.tel}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-body text-gray-900">
                            {patient.latestAppointment}
                          </div>
                          <div className="text-xs font-body text-gray-500">
                            {patient.totalAppointments} การนัดหมาย
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          {getStatusBadge(patient.appointmentStatus)}
                        </td>
                        <td className="px-6 py-4 text-sm font-body text-gray-900">
                          {formatDate(patient.latestAppointmentDate)}
                        </td>
                        <td className="px-6 py-4 text-sm font-body text-gray-900">
                          {formatDate(patient.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleOpenModal(patient._id)}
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
      {isModalOpen && !selectedPatient && (
        <div
          className={`
    fixed inset-0 flex items-center justify-center z-9999 p-4
    transition-opacity duration-300 ease-in-out
    ${
      isModalVisible
        ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
        : "opacity-0"
    }
  `}
        >
          <div
            className={`
      bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden
      transition-all duration-300 ease-in-out
      ${isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}
    `}
          >
            {/* ✅ Enhanced Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
              <div>
                <h3 className="text-3xl font-bold font-body">
                  เพิ่มผู้ป่วยใหม่
                </h3>
                <p className="text-blue-100 font-body mt-2">
                  กรุณากรอกข้อมูลผู้ป่วยให้ครบถ้วนและถูกต้อง
                </p>
              </div>
              <button
                onClick={handleModalToggle}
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
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>

              <div className="px-8 py-6">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* ✅ Left Column - Basic Information */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-blue-500 p-3 rounded-xl mr-4">
                          <BsPerson className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ข้อมูลพื้นฐาน
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            ชื่อผู้ป่วย *
                          </label>
                          <input
                            type="text"
                            name="name"
                            value={patientData.name}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                            placeholder="กรอกชื่อ-นามสกุล"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            วันเกิด *
                          </label>
                          <input
                            type="date"
                            name="birthDay"
                            value={patientData.birthDay}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            เพศ *
                          </label>
                          <select
                            name="gender"
                            value={patientData.gender}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                          >
                            <option value="ไม่ระบุ">ไม่ระบุ</option>

                            <option value="เพศชาย">เพศชาย</option>
                            <option value="เพศหญิง">เพศหญิง</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            รูปภาพโปรไฟล์
                          </label>
                          <input
                            type="file"
                            name="profilePic"
                            onChange={handleChange}
                            accept="image/*"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                          />
                        </div>
                      </div>
                    </div>

                    {/* ✅ Contact Information */}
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
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            เบอร์โทรศัพท์ *{" "}
                            <span className="text-xs text-gray-500">
                              (จะใช้เป็นรหัสผ่านเริ่มต้น)
                            </span>
                          </label>
                          <input
                            type="tel"
                            name="tel"
                            value={patientData.tel}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 font-body ${
                              validationErrors.tel
                                ? "border-red-500 focus:ring-red-500"
                                : "border-gray-300 focus:ring-green-500"
                            }`}
                            placeholder="เช่น 0812345678"
                          />
                          {validationErrors.tel && (
                            <p className="text-red-500 text-sm mt-1 font-body">
                              {validationErrors.tel}
                            </p>
                          )}
                          {generatedPassword && !validationErrors.tel && (
                            <p className="text-green-600 text-sm mt-1 font-body">
                              รหัสผ่านเริ่มต้น: {generatedPassword}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            อีเมล *
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={patientData.email}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 font-body ${
                              validationErrors.email
                                ? "border-red-500 focus:ring-red-500"
                                : "border-gray-300 focus:ring-green-500"
                            }`}
                            placeholder="patient@email.com"
                          />
                          {validationErrors.email && (
                            <p className="text-red-500 text-sm mt-1 font-body">
                              {validationErrors.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ✅ Right Column - Treatment Information */}
                  <div className="space-y-6">
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-purple-500 p-3 rounded-xl mr-4">
                          <BsHeart className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          แผนการรักษา
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            ประเภทการรักษา
                          </label>
                          <select
                            name="treatmentPlan"
                            value={patientData.treatmentPlan}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                          >
                            <option value="">เลือกแผนการรักษา</option>
                            <option value="ยังไม่มีแผนการรักษา">
                              ยังไม่มีแผนการรักษา
                            </option>
                            <option value="จัดฟันแบบรัดยาง">
                              จัดฟันแบบรัดยาง
                            </option>
                            <option value="การจัดฟันแบบดามอน">
                              การจัดฟันแบบดามอน
                            </option>
                            <option value="การจัดฟันใส">การจัดฟันใส</option>
                          </select>
                        </div>

                        {/* ✅ แสดงฟิลด์เพิ่มเติมถ้าเลือกแผนการรักษา */}
                        {patientData.treatmentPlan &&
                          patientData.treatmentPlan !==
                            "ยังไม่มีแผนการรักษา" && (
                            <>
                              <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                                  ทันตแพทย์ผู้รับผิดชอบ
                                </label>
                                <select
                                  name="assignedDentistId"
                                  value={patientData.assignedDentistId}
                                  onChange={handleChange}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                                >
                                  <option value="">เลือกทันตแพทย์</option>
                                  {/* ✅ ดึงรายชื่อทันตแพทย์จาก state หรือ API */}
                                  <option value="66deaac2e0c83b72c6dd84e9">
                                    ทพ. วรปรัชญ์ เชิดจอหอ
                                  </option>
                                  <option value="66dead3ae0c83b72c6dd84ec">
                                    ทันตแพทย์คนที่ 2
                                  </option>
                                  {/* ในการใช้งานจริงควรดึงจาก API */}
                                </select>
                              </div>

                              <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                                  ยอดคงเหลือ (บาท)
                                </label>
                                <input
                                  type="number"
                                  name="remainingBalance"
                                  value={patientData.remainingBalance}
                                  onChange={handleChange}
                                  min="0"
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                                  placeholder="0"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                                  หมายเหตุ
                                </label>
                                <textarea
                                  name="notes"
                                  value={patientData.notes}
                                  onChange={handleChange}
                                  rows="3"
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                                  placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับการรักษา..."
                                />
                              </div>
                            </>
                          )}
                      </div>
                    </div>

                    {/* ✅ Information Card */}
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 shadow-sm">
                      <div className="flex items-center mb-4">
                        <div className="bg-orange-500 p-3 rounded-xl mr-4">
                          <BsFileText className="text-white text-xl" />
                        </div>
                        <h4 className="text-xl font-bold text-gray-800 font-body">
                          ข้อมูลสำคัญ
                        </h4>
                      </div>
                      <div className="space-y-3 text-sm font-body">
                        <div className="flex items-start gap-2">
                          <span className="text-orange-600">🔑</span>
                          <span className="text-gray-700">
                            รหัสผ่านเริ่มต้นจะเป็นเบอร์โทรศัพท์
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-orange-600">📧</span>
                          <span className="text-gray-700">
                            อีเมลต้องไม่ซ้ำกับที่มีอยู่ในระบบ
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-orange-600">🦷</span>
                          <span className="text-gray-700">
                            แผนการรักษาสามารถเพิ่มได้ภายหลัง
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-orange-600">💰</span>
                          <span className="text-gray-700">
                            ระบบจะสร้างรหัสแนะนำให้อัตโนมัติ
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ✅ Enhanced Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={handleModalToggle}
                className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 font-semibold font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleAddPatient}
                disabled={
                  loading ||
                  !patientData.name ||
                  !patientData.tel ||
                  !patientData.email ||
                  !patientData.birthDay ||
                  validationErrors.email ||
                  validationErrors.tel
                }
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg font-body"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span className="font-semibold">กำลังเพิ่มผู้ป่วย...</span>
                  </>
                ) : (
                  <>
                    <BsPlus className="text-lg" />
                    <span className="font-semibold">เพิ่มผู้ป่วย</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <PatientDetailModal
        isOpen={isModalOpen && !!selectedPatient}
        isVisible={isModalVisible}
        patient={selectedPatient}
        treatments={treatments}
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        handleEdit={handleEdit}
        handleClose={handleCloseModal}
        patientData={patientData}
        handleChange={handleChange}
        handleSave={handleSave}
        loading={loading}
        handleCreateAppointmentClick={handleCreateAppointmentClick}
        formatThaiDate={formatThaiDate}
        calculateAge={calculateAge}
        getStatusBadge={getStatusBadge}
        hideActions={user?.status === "1"}👈 ส่ง prop นี้ไป
      />

      <AddAppointmentModal
        isOpen={isAddAppointmentModalOpen}
        onClose={() => setIsAddAppointmentModalOpen(false)}
        initialPatient={appointmentTargetPatient}
        onSaveSuccess={() => {
          fetchAllData();โหลดข้อมูลใหม่หลังจากบันทึกสำเร็จ
        }}
      />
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

export default Patient;
