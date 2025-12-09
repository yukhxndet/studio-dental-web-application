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
  BsShield,
  BsActivity,
} from "react-icons/bs";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import AnimatedStatCard from "../components/AnimatedStatCard";
import useAuth from "../hooks/useAuth";
import ConfirmationModal from "../components/ConfirmationModal";

const Staff = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newStaffData, setNewStaffData] = useState({
    name: "",
    birthDay: "",
    gender: "เพศชาย",
    tel: "",
    email: "",
    password: "",
    profilePic: "",
  });
  const [staffs, setStaffs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [stats, setStats] = useState({
    totalStaffs: 0,
    activeStaffs: 0,
    appointmentsHandledThisMonth: 0,
    appointmentsHandledLastMonth: 0,
    appointmentsPercentChange: 0,
    topStaff: null,
    topStaffCount: 0,
  });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const navigate = useNavigate();

 ✅ เพิ่ม state สำหรับตัวกรอง
  const [filterCriteria, setFilterCriteria] = useState({
    gender: "",
    status: "",
    dateRange: {
      start: "",
      end: "",
    },
  });

  const handleViewActivityLog = async (staffId, staffName) => {
    try {
      setLoadingActivity(true);
      setShowActivityModal(true);

     ดึงข้อมูลกิจกรรมทั้งหมดของเจ้าหน้าที่
      const response = await apiService.get(
        `/api/staff/${staffId}/activity-log`
      );
      setActivityLogs(response.data);
    } catch (error) {
      console.error("Error fetching activity log:", error);
      toast.error("ไม่สามารถโหลดบันทึกกิจกรรมได้");
     ใช้ข้อมูล mock หากไม่มี API
    } finally {
      setLoadingActivity(false);
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const staffRes = await apiService.get("/api/staff");
      const appointmentRes = await apiService.get("/api/appointments/all");

      const staffList = staffRes.data;
      const allAppointments = appointmentRes.data;

      if (!Array.isArray(staffList) || !Array.isArray(allAppointments)) {
        throw new Error("Data received is not in expected format (array)");
      }
     --- ส่วนการคำนวณสถิติทั้งหมด ย้ายมาทำที่นี่ที่เดียว ---

      const now = new Date();
      const thisMonth = now.getMonth();
      const thisYear = now.getFullYear();
      const lastMonth = (thisMonth - 1 + 12) % 12;
      const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;

     2. ✅ คำนวณสถิติรายบุคคล (enhancedStaffs)
      const enhancedStaffs = staffList.map((staff) => {
       จากข้อมูลตัวอย่าง field คือ staffID (ตัวพิมพ์ใหญ่ i เล็ก D ใหญ่)
       ตรวจสอบให้แน่ใจว่า field ตรงกับใน MongoDB
        const staffAppointments = allAppointments.filter(
          (app) => app.staffID === staff._id
        );

        const appointmentsThisMonth = staffAppointments.filter((app) => {
          const appDate = new Date(app.updatedAt);
          return (
            appDate.getMonth() === thisMonth &&
            appDate.getFullYear() === thisYear
          );
        }).length;

        const latestActivity =
          staffAppointments.length > 0
            ? staffAppointments.sort(
                (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
              )[0].updatedAt
            : null;

        return {
          ...staff,
          totalAppointments: staffAppointments.length,
          appointmentsThisMonth: appointmentsThisMonth,
          latestActivity: latestActivity,
        };
      });

     2. คำนวณสถิติรวมสำหรับ Dashboard
      const appointmentsHandledThisMonth = allAppointments.filter((a) => {
        const date = new Date(a.updatedAt);
        return (
          date.getMonth() === thisMonth &&
          date.getFullYear() === thisYear &&
          a.staffIDต้องมี staffID ถึงจะนับ
        );
      }).length;

      const appointmentsHandledLastMonth = allAppointments.filter((a) => {
        const date = new Date(a.updatedAt);
        return (
          date.getMonth() === lastMonth &&
          date.getFullYear() === lastMonthYear &&
          a.staffID
        );
      }).length;

      const appointmentsPercentChange =
        appointmentsHandledLastMonth === 0
          ? appointmentsHandledThisMonth > 0
            ? 100
            : 0
          : Math.round(
              ((appointmentsHandledThisMonth - appointmentsHandledLastMonth) /
                Math.max(1, appointmentsHandledLastMonth)) *
                100
            );

      const activeStaffsCount = enhancedStaffs.filter(
        (s) => s.appointmentsThisMonth > 0
      ).length;

      const topStaff = enhancedStaffs.reduce(
        (prev, current) =>
          (prev.appointmentsThisMonth || 0) >
          (current.appointmentsThisMonth || 0)
            ? prev
            : current,
        enhancedStaffs[0] || null
      );

      const averagePerformance =
        staffList.length > 0
          ? (appointmentsHandledThisMonth / staffList.length).toFixed(1)ใช้ toFixed(1) เพื่อให้มีทศนิยม 1 ตำแหน่ง
          : 0;

     4. ✅ อัปเดต State ทั้งหมดในครั้งเดียว
      setStaffs(enhancedStaffs);set ข้อมูลสำหรับตาราง
      setAppointments(allAppointments);set ข้อมูล appointments (เผื่อต้องใช้ที่อื่น)
      setStats({
       set ข้อมูลสำหรับ Cards
        totalStaffs: staffList.length,
        activeStaffs: activeStaffsCount,
        appointmentsHandledThisMonth,
        appointmentsHandledLastMonth,
        appointmentsPercentChange,
        topStaff,
        topStaffCount: topStaff?.appointmentsThisMonth || 0,
        averagePerformance,✅ เพิ่มค่าใหม่
      });
    } catch (error) {
      console.error("Error fetching or processing data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้: " + error.message);
      setStaffs([]);เคลียร์ข้อมูลถ้าเกิดข้อผิดพลาด
      setStats({
        totalStaffs: 0,
        activeStaffs: 0,
        appointmentsHandledThisMonth: 0,
        appointmentsHandledLastMonth: 0,
        appointmentsPercentChange: 0,
        topStaff: null,
        topStaffCount: 0,
        averagePerformance: 0,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAddModalToggle = () => {
    if (!isAddModalOpen) {
      setNewStaffData({
        name: "",
        birthDay: "",
        gender: "เพศชาย",
        tel: "",
        email: "",
        password: "",
        profilePic: "",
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

 ✅ Handle การเปลี่ยนแปลงในฟอร์มเพิ่ม
  const handleNewStaffChange = (e) => {
    const { name, value, type, files } = e.target;

    if (name === "profilePic" && files.length > 0) {
      setNewStaffData((prev) => ({ ...prev, profilePic: files[0] }));
    } else {
      setNewStaffData((prev) => ({ ...prev, [name]: value }));
    }
  };

 ✅ บันทึกเจ้าหน้าที่ใหม่ (แก้ไขแล้ว)
  const handleAddStaff = async () => {
    if (
      !newStaffData.name ||
      !newStaffData.tel ||
      !newStaffData.email ||
      !newStaffData.password ||
      !newStaffData.birthDay
    ) {
      toast.error("กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", newStaffData.name);
      formData.append("birthDay", newStaffData.birthDay);
      formData.append("gender", newStaffData.gender);
      formData.append("tel", newStaffData.tel);
      formData.append("email", newStaffData.email);
      formData.append("password", newStaffData.password);
     ❌ ไม่ต้องส่ง status หรือ signupMethod จาก frontend แล้ว

      if (newStaffData.profilePic && newStaffData.profilePic instanceof File) {
        formData.append("profilePic", newStaffData.profilePic);
      }

     ✅✅✅ เปลี่ยนไปเรียกใช้ Endpoint ใหม่สำหรับสร้างเจ้าหน้าที่โดยเฉพาะ ✅✅✅
      await apiService.post("/api/staff/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      handleAddModalToggle();
      setTimeout(() => {
        toast.success("เพิ่มเจ้าหน้าที่ใหม่สำเร็จ!");
      }, 300);

      fetchData();โหลดข้อมูลใหม่
    } catch (error) {
      console.error("Error adding staff:", error);
      const errorMessage =
        error.response?.data?.message || "เกิดข้อผิดพลาดในการเพิ่มเจ้าหน้าที่";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

 ✅ ฟังก์ชัน format วันที่เป็นภาษาไทย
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

 ✅ คำนวณอายุ
  const calculateAge = (birthDay) => {
    if (!birthDay) return "ไม่ระบุ";
    const birthDate = new Date(birthDay);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

 ✅ ฟังก์ชันเปิด modal รายละเอียดเจ้าหน้าที่
  const handleOpenModal = async (staffId) => {
    try {
      setLoading(true);
      let staff = staffs.find((s) => s._id === staffId);

      if (!staff) {
        toast.error("ไม่พบข้อมูลเจ้าหน้าที่");
        return;
      }

     ✅ ดึงประวัติการทำงานล่าสุดเมื่อเปิด Modal
      const historyRes = await apiService.get(`/api/staff/${staffId}/history`);
      staff = { ...staff, appointmentHistory: historyRes.data };

      setSelectedStaff(staff);
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching staff details:", error);
      toast.error("ไม่สามารถโหลดข้อมูลเจ้าหน้าที่ได้");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      setIsModalOpen(false);
      setSelectedStaff(null);
      setIsEditMode(false);
    }, 300);
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

 ✅ กรองเจ้าหน้าที่
  const filteredStaffs = staffs.filter((staff) => {
    const matchesSearch =
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.tel?.includes(searchQuery);

    const matchesGender = filterCriteria.gender
      ? staff.gender === filterCriteria.gender
      : true;

    return matchesSearch && matchesGender;
  });

  const handleSaveStaff = async () => {
    try {
      setLoading(true);

      const updatedData = {
        name: selectedStaff.name,
        email: selectedStaff.email,
        tel: selectedStaff.tel,
        gender: selectedStaff.gender,
        birthDay: selectedStaff.birthDay,
      };

      await apiService.put(`/api/staff/${selectedStaff._id}`, updatedData);👈✅ เปลี่ยนจาก /api/user/:id

      setIsEditMode(false);
      toast.success("บันทึกข้อมูลเจ้าหน้าที่สำเร็จ");

      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error("Error saving staff:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = async () => {
    try {
      setLoading(true);
      await apiService.delete(`/api/staff/${selectedStaff._id}`);👈✅ เปลี่ยนจาก /api/user/:id

      handleCloseModal();
      setIsConfirmModalOpen(false);

      setTimeout(() => {
        toast.success(`ลบเจ้าหน้าที่ "${selectedStaff.name}" สำเร็จ`);
        fetchData();
      }, 300);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "ไม่สามารถลบเจ้าหน้าที่ได้";
      toast.error(errorMessage);
      setIsConfirmModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      อนุมัติแล้ว: "bg-green-100 text-green-800",
      กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
      ยกเลิก: "bg-red-100 text-red-800",
      เคลียร์แล้ว: "bg-blue-100 text-blue-800",
      ไม่มีการดำเนินการ: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium font-body ${
          statusConfig[status] || statusConfig["ไม่มีการดำเนินการ"]
        }`}
      >
        {status}
      </span>
    );
  };

  const [isFilterOpen, setIsFilterOpen] = useState(false);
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
          opacity: 0;
          animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* ✅ Enhanced Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                ข้อมูลเจ้าหน้าที่
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการและติดตามข้อมูลเจ้าหน้าที่ทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* ✅ Enhanced Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="เจ้าหน้าที่ทั้งหมด"
              value={stats.totalStaffs}
              subtitle={`Active เดือนนี้ ${stats.activeStaffs}`}
              icon={<BsPerson />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="การดำเนินการเดือนนี้"
              value={stats.appointmentsHandledThisMonth}
              subtitle={
                stats.appointmentsPercentChange !== 0
                  ? `${stats.appointmentsPercentChange > 0 ? "+" : ""}${
                      stats.appointmentsPercentChange
                    }% จากเดือนที่แล้ว`
                  : "เดือนนี้"
              }
              icon={<BsClipboardData />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="ผลงานสูงสุด (เดือนนี้)"
              value={stats.topStaffCount || 0}
              subtitle={`โดย: ${stats.topStaff?.name || "-"}`}
              icon={<BsActivity />}
              colorTheme="purple"
            />
            <AnimatedStatCard
              title="เฉลี่ยผลงานต่อคน"
              value={stats.averagePerformance || 0}👈✅ ใช้ค่าใหม่
              subtitle="การดำเนินการ / เดือนนี้"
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
                placeholder="ค้นหาเจ้าหน้าที่ (ชื่อ, เบอร์โทร, อีเมล)..."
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
                        เพศ
                      </label>
                      <select
                        name="gender"
                        value={filterCriteria.gender}
                        onChange={(e) =>
                          setFilterCriteria({
                            ...filterCriteria,
                            gender: e.target.value,
                          })
                        }
                        className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">ทั้งหมด</option>
                        <option value="เพศชาย">เพศชาย</option>
                        <option value="เพศหญิง">เพศหญิง</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={() =>
                        setFilterCriteria({
                          gender: "",
                          status: "",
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

              {/* ✅ Add Staff Button */}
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
                    <span>เพิ่มเจ้าหน้าที่</span>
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
                      เจ้าหน้าที่
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      อายุ
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การดำเนินการเดือนนี้
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การดำเนินการทั้งหมด
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      กิจกรรมล่าสุด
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
                  ) : filteredStaffs.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 font-body text-center text-gray-500"
                      >
                        ไม่พบข้อมูลเจ้าหน้าที่
                      </td>
                    </tr>
                  ) : (
                    filteredStaffs.map((staff, index) => (
                      <tr
                        key={staff._id}
                        className="animate-fade-in-up hover:bg-gray-50 transition-colors duration-200"
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        <td className="px-6 py-4">
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={() => handleOpenModal(staff._id)}
                          >
                            <img
                              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                              src={
                                staff.profilePic ||
                                "/images/default-profile.png"
                              }
                              alt={staff.name}
                            />
                            <div className="ml-4">
                              <div className="text-base font-body font-semibold text-gray-900">
                                {staff.name}
                              </div>
                              <div className="text-sm font-body text-gray-500 flex items-center">
                                <BsPhone className="mr-1" />
                                {staff.tel || "ไม่ระบุ"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-sm text-gray-900">
                            {calculateAge(staff.birthDay)} ปี
                          </div>
                          <div className="text-xs text-gray-500">
                            {staff.gender}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-lg font-semibold text-blue-600">
                            {staff.appointmentsThisMonth || 0}
                          </div>
                          <div className="text-xs text-gray-500">
                            การดำเนินการ
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-lg font-semibold text-green-600">
                            {staff.totalAppointments || 0}
                          </div>
                          <div className="text-xs text-gray-500">ทั้งหมด</div>
                        </td>
                        <td className="px-6 py-4 text-sm font-body text-gray-900">
                          {staff.latestActivity
                            ? formatThaiDate(staff.latestActivity)
                            : "ไม่มีข้อมูล"}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleOpenModal(staff._id)}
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
      {/* ✅ Staff Detail Modal */}
      {isModalOpen && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
          <div
            className={`
              bg-white  rounded-3xl shadow-2xl w-full max-w-5xl max-h-[101vh] overflow-hidden
              transition-all duration-300 ease-in-out
              ${isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}
            `}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-8 flex justify-between items-center rounded-t-3xl">
              <div className="flex items-center">
                <div className="relative">
                  <img
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl mr-6"
                    src={
                      selectedStaff.profilePic || "/images/default-profile.png"
                    }
                    alt={selectedStaff.name}
                  />
                </div>
                <div>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-body">
                      ID: {selectedStaff._id || "N/A"}
                    </span>
                    <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-body">
                      เจ้าหน้าที่
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold font-body mb-1">
                    {selectedStaff.name}
                  </h3>
                  <p className="text-blue-100 font-body text-lg">
                    อายุ {calculateAge(selectedStaff.birthDay)} ปี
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

            {/* Modal Content */}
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
                    {/* Main Staff Information */}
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
                              {formatThaiDate(selectedStaff.birthDay)}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              อายุ
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {calculateAge(selectedStaff.birthDay)} ปี
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              เพศ
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {selectedStaff.gender}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              วันที่เข้าทำงาน
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {formatThaiDate(selectedStaff.createdAt)}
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
                                {selectedStaff.tel}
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
                                {selectedStaff.email || "ไม่ระบุ"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Recent Activities */}
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-orange-500 p-3 rounded-xl mr-4">
                            <BsClipboardData className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            กิจกรรมล่าสุด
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
                          {selectedStaff.appointmentHistory &&
                          selectedStaff.appointmentHistory.length > 0 ? (
                            selectedStaff.appointmentHistory
                              .slice(0, 5)
                              .map((appointment, index) => (
                                <div
                                  key={index}
                                  className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                                >
                                  <div className="flex justify-between items-start mb-2">
                                    <div className="flex-1">
                                      <p className="text-sm font-semibold text-gray-800 font-body">
                                        อัปเดตสถานะการนัดหมาย
                                      </p>
                                      <p className="text-xs text-gray-500 font-body mt-1">
                                        {formatThaiDate(appointment.updatedAt)}
                                      </p>
                                    </div>
                                    {getStatusBadge(appointment.status)}
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <p className="text-sm font-semibold text-green-600 font-body">
                                      ID: {appointment._id}
                                    </p>
                                    <p className="text-xs text-gray-500 font-body">
                                      ห้อง {appointment.room || "ไม่ระบุ"}
                                    </p>
                                  </div>
                                </div>
                              ))
                          ) : (
                            <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                              <BsActivity className="mx-auto text-4xl text-gray-300 mb-3" />
                              <p className="text-gray-500 font-body">
                                ไม่มีประวัติการดำเนินการ
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Sidebar */}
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
                              handleViewActivityLog(
                                selectedStaff._id,
                                selectedStaff.name
                              )
                            }
                            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                          >
                            <BsActivity className="text-lg" />
                            <span className="font-semibold">
                              ดูบันทึกกิจกรรม
                            </span>
                          </button>
                          {user?.status == 5 && (
                            <button
                              onClick={() => setIsConfirmModalOpen(true)}
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsTrash className="text-lg" />
                              <span className="font-semibold">
                                ลบเจ้าหน้าที่
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                      {/* Stats Card */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsClipboardData className="mr-3 text-blue-600" />
                          สถิติการทำงาน
                        </h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              การดำเนินการทั้งหมด
                            </span>
                            <span className="text-2xl font-bold text-blue-600 font-body">
                              {selectedStaff.totalAppointments || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              เดือนนี้
                            </span>
                            <span className="text-2xl font-bold text-green-600 font-body">
                              {selectedStaff.appointmentsThisMonth || 0}
                            </span>
                          </div>
                          <div className="p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              กิจกรรมล่าสุด
                            </span>
                            <p className="text-sm font-semibold text-gray-800 font-body mt-1">
                              {selectedStaff.latestActivity
                                ? formatThaiDate(selectedStaff.latestActivity)
                                : "ไม่มีข้อมูล"}
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* Performance Metrics */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsFileText className="mr-3 text-gray-600" />
                          ประสิทธิภาพการทำงาน
                        </h4>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-sm text-gray-600 font-body">
                                อัตราการทำงาน
                              </span>
                              <p className="text-xs text-gray-500 font-body">
                                เป้าหมาย: 10 รายการ/เดือน
                              </p>
                            </div>
                            <div className="flex items-center">
                              <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{
                                    width: `${Math.min(
                                      (selectedStaff.appointmentsThisMonth /
                                        10) *
                                        100,
                                      100
                                    )}%`,
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-semibold text-gray-800 font-body">
                                {Math.min(
                                  Math.round(
                                    (selectedStaff.appointmentsThisMonth / 10) *
                                      100
                                  ),
                                  100
                                )}
                                %
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-sm text-gray-600 font-body">
                                ระยะเวลาทำงาน
                              </span>
                              <p className="text-xs text-gray-500 font-body">
                                นับจากวันที่เริ่มงาน
                              </p>
                            </div>
                            <span className="text-lg font-bold text-purple-600 font-body">
                              {Math.floor(
                                (new Date() -
                                  new Date(selectedStaff.createdAt)) /
                                  (1000 * 60 * 60 * 24 * 30)
                              )}{" "}
                              เดือน
                            </span>
                          </div>

                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-sm text-gray-600 font-body">
                                คะแนนประสิทธิภาพ
                              </span>
                              <p className="text-xs text-gray-500 font-body">
                                ตามจำนวนงานที่ทำ
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-lg font-bold text-blue-600 font-body">
                                {selectedStaff.appointmentsThisMonth >= 15
                                  ? "A"
                                  : selectedStaff.appointmentsThisMonth >= 10
                                  ? "B"
                                  : selectedStaff.appointmentsThisMonth >= 5
                                  ? "C"
                                  : "D"}
                              </span>
                              <p className="text-xs text-gray-500 font-body">
                                {selectedStaff.appointmentsThisMonth >= 15
                                  ? "ดีเยี่ยม"
                                  : selectedStaff.appointmentsThisMonth >= 10
                                  ? "ดี"
                                  : selectedStaff.appointmentsThisMonth >= 5
                                  ? "พอใช้"
                                  : "ควรปรับปรุง"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                 Edit Mode
                  <div className="space-y-8 mb-17">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-xl p-6 mb-8">
                      <div className="flex items-center">
                        <BsPencil className="text-yellow-600 mr-3 text-xl" />
                        <div>
                          <h3 className="text-xl font-bold text-yellow-800 font-body">
                            โหมดแก้ไขข้อมูล
                          </h3>
                          <p className="text-yellow-700 font-body mt-1">
                            กรุณาแก้ไขข้อมูลเจ้าหน้าที่ที่ต้องการเปลี่ยนแปลง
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
                              ชื่อเจ้าหน้าที่ *
                            </label>
                            <input
                              type="text"
                              name="name"
                              value={selectedStaff.name}
                              onChange={(e) =>
                                setSelectedStaff({
                                  ...selectedStaff,
                                  name: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="กรอกชื่อเจ้าหน้าที่"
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
                                selectedStaff.birthDay
                                  ? selectedStaff.birthDay.split("T")[0]
                                  : ""
                              }
                              onChange={(e) =>
                                setSelectedStaff({
                                  ...selectedStaff,
                                  birthDay: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              เพศ *
                            </label>
                            <select
                              name="gender"
                              value={selectedStaff.gender}
                              onChange={(e) =>
                                setSelectedStaff({
                                  ...selectedStaff,
                                  gender: e.target.value,
                                })
                              }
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
                              value={selectedStaff.tel}
                              onChange={(e) =>
                                setSelectedStaff({
                                  ...selectedStaff,
                                  tel: e.target.value,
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
                              value={selectedStaff.email}
                              onChange={(e) =>
                                setSelectedStaff({
                                  ...selectedStaff,
                                  email: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="staff@email.com"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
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
                    onClick={handleSaveStaff}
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
      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleDeleteStaff}
        isLoading={loading}
        title="ยืนยันการลบข้อมูล"
        message={`คุณแน่ใจหรือไม่ว่าต้องการลบเจ้าหน้าที่ "${selectedStaff?.name}" ออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmText="ยืนยันการลบ"
        confirmColor="red"
      />
      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div
          className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-opacity duration-300 ease-in-out ${
            isAddModalVisible
              ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isAddModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold font-body">
                เพิ่มเจ้าหน้าที่ใหม่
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
                {/* Basic Information */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                    <BsPerson className="mr-3 text-blue-600" />
                    ข้อมูลพื้นฐาน
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        ชื่อเจ้าหน้าที่ *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={newStaffData.name}
                        onChange={handleNewStaffChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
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
                        value={newStaffData.birthDay}
                        onChange={handleNewStaffChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        เพศ *
                      </label>
                      <select
                        name="gender"
                        value={newStaffData.gender}
                        onChange={handleNewStaffChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                      >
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
                        onChange={handleNewStaffChange}
                        accept="image/*"
                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact & Login Information */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                    <BsPhone className="mr-3 text-green-600" />
                    ข้อมูลติดต่อและเข้าสู่ระบบ
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        เบอร์โทรศัพท์ *
                      </label>
                      <input
                        type="tel"
                        name="tel"
                        value={newStaffData.tel}
                        onChange={handleNewStaffChange}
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
                        value={newStaffData.email}
                        onChange={handleNewStaffChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500"
                        placeholder="staff@email.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        รหัสผ่าน *
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={newStaffData.password}
                        onChange={handleNewStaffChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500"
                        placeholder="กำหนดรหัสผ่าน"
                      />
                    </div>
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
                onClick={handleAddStaff}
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
                    <span>เพิ่มเจ้าหน้าที่</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Activity Log Modal */}
      {showActivityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-99999 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[103vh] overflow-hidden">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-green-600 via-green-700 to-teal-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
              <div>
                <h3 className="text-2xl font-bold font-body">บันทึกกิจกรรม</h3>
                <p className="text-green-100 font-body text-sm mt-1">
                  {selectedStaff?.name}
                </p>
              </div>
              <button
                onClick={() => setShowActivityModal(false)}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-2xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-8">
              {loadingActivity ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                  <span className="ml-3 font-body text-gray-500">
                    กำลังโหลดข้อมูล...
                  </span>
                </div>
              ) : activityLogs.length === 0 ? (
                <div className="text-center py-12">
                  <BsActivity className="mx-auto text-6xl text-gray-300 mb-4" />
                  <p className="text-gray-500 font-body text-lg">
                    ไม่พบบันทึกกิจกรรม
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activityLogs.map((log, index) => (
                    <div
                      key={log._id}
                      className="bg-gray-50 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-800 font-body mb-1">
                            {log.action}
                          </h4>
                          <p className="text-sm text-gray-600 font-body mb-2">
                            {log.details}
                          </p>

                          {/* รายละเอียดเพิ่มเติม */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                            {log.appointmentId && (
                              <div className="bg-white p-3 rounded-lg border">
                                <p className="text-xs text-gray-500 font-body">
                                  รหัสการนัดหมาย
                                </p>
                                <p className="text-sm font-semibold text-blue-600 font-body">
                                  {log.appointmentId}
                                </p>
                              </div>
                            )}

                            {log.patientName && (
                              <div className="bg-white p-3 rounded-lg border">
                                <p className="text-xs text-gray-500 font-body">
                                  ผู้ป่วย
                                </p>
                                <p className="text-sm font-semibold text-gray-800 font-body">
                                  {log.patientName}
                                </p>
                              </div>
                            )}

                            <div className="bg-white p-3 rounded-lg border">
                              <p className="text-xs text-gray-500 font-body">
                                วันที่และเวลา
                              </p>
                              <p className="text-sm font-semibold text-gray-800 font-body">
                                {formatThaiDate(log.timestamp)}
                              </p>
                            </div>

                            {log.ipAddress && (
                              <div className="bg-white p-3 rounded-lg border">
                                <p className="text-xs text-gray-500 font-body">
                                  IP Address
                                </p>
                                <p className="text-sm font-semibold text-gray-800 font-body">
                                  {log.ipAddress}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Timeline indicator */}
                        <div className="flex flex-col items-center ml-4">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          {index < activityLogs.length - 1 && (
                            <div className="w-px h-16 bg-gray-300 mt-2"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-8 py-4 flex justify-end border-t">
              <button
                onClick={() => setShowActivityModal(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-body"
              >
                ปิด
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

export default Staff;
