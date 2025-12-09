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
  BsTrash,
  BsClock,
  BsCurrencyDollar,
  BsActivity,
  BsBarChart,
} from "react-icons/bs";
import { PiToothLight } from "react-icons/pi";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import AnimatedStatCard from "../components/AnimatedStatCard";
import useAuth from "../hooks/useAuth";
import ConfirmationModal from "../components/ConfirmationModal";

const Treatments = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newTreatmentData, setNewTreatmentData] = useState({
    name: "",
    price: "",
    duration: "",
    description: "",
    category: "",
  });
  const [treatments, setTreatments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dentists, setDentists] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [stats, setStats] = useState({
    totalTreatments: 0,
    activeTreatments: 0,
    totalRevenue: 0,
    averagePrice: 0,
    mostPopular: null,
    revenueThisMonth: 0,
    appointmentsThisMonth: 0,
  });
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const navigate = useNavigate();

 State สำหรับตัวกรอง
  const [filterCriteria, setFilterCriteria] = useState({
    priceRange: { min: "", max: "" },
    durationRange: { min: "", max: "" },
    category: "",
    sortBy: "name",name, price, duration, popularity
  });

  const [isFilterOpen, setIsFilterOpen] = useState(false);

 Categories for treatments
  const treatmentCategories = [
    "การรักษาทั่วไป",
    "การรักษารากฟัน",
    "ทันตกรรมจัดฟัน",
    "ศัลยกรรมช่องปาก",
    "ทันตกรรมเสริมสวย",
    "ทันตกรรมเด็ก",
    "อื่นๆ",
  ];

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [treatmentRes, appointmentRes, dentistRes] = await Promise.all([
        apiService.get("/api/treatment"),
        apiService.get("/api/appointments/all"),
        apiService.get("/api/dentist"),
      ]);

      const treatmentList = treatmentRes.data;
      const appointmentList = appointmentRes.data;
      const dentistList = dentistRes.data;

     Enhanced treatments with statistics
      const enhancedTreatments = treatmentList.map((treatment) => {
        const treatmentAppointments = appointmentList.filter(
          (appointment) => appointment.treatmentID === treatment._id
        );

        const completedAppointments = treatmentAppointments.filter(
          (appointment) => appointment.status === "เคลียร์แล้ว"
        );

        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();

        const appointmentsThisMonth = treatmentAppointments.filter(
          (appointment) => {
            const appointmentDate = new Date(appointment.dateTime);
            return (
              appointmentDate.getMonth() === thisMonth &&
              appointmentDate.getFullYear() === thisYear
            );
          }
        ).length;

        const revenueThisMonth = completedAppointments
          .filter((appointment) => {
            const appointmentDate = new Date(appointment.dateTime);
            return (
              appointmentDate.getMonth() === thisMonth &&
              appointmentDate.getFullYear() === thisYear
            );
          })
          .reduce((sum, appointment) => sum + (appointment.totalPrice || 0), 0);

        const totalRevenue = completedAppointments.reduce(
          (sum, appointment) => sum + (appointment.totalPrice || 0),
          0
        );

       ✅ หาทันตแพทย์ที่ทำการรักษานี้ได้ (กรองเฉพาะที่ไม่ถูกลบ)
        const availableDentists = dentistList.filter(
          (dentist) =>
            dentist.treatmentID?.includes(treatment._id) &&
            !dentist.deletedAt &&
            !dentist.isDeleted
        );

       ✅ นับความนิยมจากสถานะ "เคลียร์แล้ว" และ "อนุมัติแล้ว" เท่านั้น
        const popularityAppointments = treatmentAppointments.filter(
          (appointment) =>
            appointment.status === "เคลียร์แล้ว" ||
            appointment.status === "อนุมัติแล้ว"
        );

        return {
          ...treatment,
          totalAppointments: treatmentAppointments.length,
          completedAppointments: completedAppointments.length,
          appointmentsThisMonth,
          revenueThisMonth,
          totalRevenue,
          availableDentists,
          popularityScore: popularityAppointments.length,✅ ใช้เฉพาะสถานะที่กำหนด
        };
      });

      setTreatments(enhancedTreatments);
      setAppointments(appointmentList);
      setDentists(dentistList);

     Calculate overall statistics
      const totalRevenue = enhancedTreatments.reduce(
        (sum, treatment) => sum + treatment.totalRevenue,
        0
      );
      const revenueThisMonth = enhancedTreatments.reduce(
        (sum, treatment) => sum + treatment.revenueThisMonth,
        0
      );
      const appointmentsThisMonth = enhancedTreatments.reduce(
        (sum, treatment) => sum + treatment.appointmentsThisMonth,
        0
      );
      const averagePrice =
        treatmentList.length > 0
          ? treatmentList.reduce((sum, t) => sum + t.price, 0) /
            treatmentList.length
          : 0;

     ✅ หารายการยอดนิยมจาก popularityScore ที่แก้ไขแล้ว
      const mostPopular = enhancedTreatments.reduce(
        (prev, current) =>
          prev.popularityScore > current.popularityScore ? prev : current,
        enhancedTreatments[0] || null
      );

      const activeTreatments = enhancedTreatments.filter(
        (treatment) => treatment.appointmentsThisMonth > 0
      ).length;

      setStats({
        totalTreatments: treatmentList.length,
        activeTreatments,
        totalRevenue,
        averagePrice,
        mostPopular,
        revenueThisMonth,
        appointmentsThisMonth,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAddModalToggle = () => {
    if (!isAddModalOpen) {
      setNewTreatmentData({
        name: "",
        price: "",
        duration: "",
        description: "",
        category: "",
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

  const handleNewTreatmentChange = (e) => {
    const { name, value } = e.target;
    setNewTreatmentData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddTreatment = async () => {
    if (
      !newTreatmentData.name ||
      !newTreatmentData.price ||
      !newTreatmentData.duration
    ) {
      toast.error("กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน");
      return;
    }

    try {
      setLoading(true);

      const treatmentData = {
        name: newTreatmentData.name,
        price: parseInt(newTreatmentData.price),
        duration: parseInt(newTreatmentData.duration),
        description: newTreatmentData.description,
        category: newTreatmentData.category,
      };

      await apiService.post("/api/treatment", treatmentData);

      handleAddModalToggle();
      setTimeout(() => {
        toast.success("เพิ่มรายการรักษาใหม่สำเร็จ!");
      }, 300);

      fetchData();
    } catch (error) {
      console.error("Error adding treatment:", error);
      const errorMessage =
        error.response?.data?.message || "เกิดข้อผิดพลาดในการเพิ่มรายการรักษา";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModal = async (treatmentId) => {
    try {
      setLoading(true);
      const treatment = treatments.find((t) => t._id === treatmentId);

      if (!treatment) {
        toast.error("ไม่พบข้อมูลรายการรักษา");
        return;
      }

      setSelectedTreatment(treatment);
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching treatment details:", error);
      toast.error("ไม่สามารถโหลดข้อมูลรายการรักษาได้");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      setIsModalOpen(false);
      setSelectedTreatment(null);
      setIsEditMode(false);
    }, 300);
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleSaveTreatment = async () => {
    try {
      setLoading(true);

      const updatedData = {
        name: selectedTreatment.name,
        price: parseInt(selectedTreatment.price),
        duration: parseInt(selectedTreatment.duration),
        description: selectedTreatment.description,
        category: selectedTreatment.category,
      };

      await apiService.put(
        `/api/treatment/${selectedTreatment._id}`,
        updatedData
      );

      setIsEditMode(false);
      toast.success("บันทึกข้อมูลรายการรักษาสำเร็จ");

      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error("Error saving treatment:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTreatment = async () => {
    try {
      setLoading(true);
      await apiService.delete(`/api/treatment/${selectedTreatment._id}`);

      handleCloseModal();
      setIsConfirmModalOpen(false);

      setTimeout(() => {
        toast.success(`ลบรายการรักษา "${selectedTreatment.name}" สำเร็จ`);
        fetchData();
      }, 300);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "ไม่สามารถลบรายการรักษาได้";
      toast.error(errorMessage);
      setIsConfirmModalOpen(false);
    } finally {
      setLoading(false);
    }
  };

 Filter and sort treatments
  const filteredTreatments = treatments
    .filter((treatment) => {
      const matchesSearch = treatment.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const matchesPrice =
        (!filterCriteria.priceRange.min ||
          treatment.price >= parseInt(filterCriteria.priceRange.min)) &&
        (!filterCriteria.priceRange.max ||
          treatment.price <= parseInt(filterCriteria.priceRange.max));

      const matchesDuration =
        (!filterCriteria.durationRange.min ||
          treatment.duration >= parseInt(filterCriteria.durationRange.min)) &&
        (!filterCriteria.durationRange.max ||
          treatment.duration <= parseInt(filterCriteria.durationRange.max));

      const matchesCategory =
        !filterCriteria.category ||
        treatment.category === filterCriteria.category;

      return (
        matchesSearch && matchesPrice && matchesDuration && matchesCategory
      );
    })
    .sort((a, b) => {
      switch (filterCriteria.sortBy) {
        case "price":
          return a.price - b.price;
        case "duration":
          return a.duration - b.duration;
        case "popularity":
          return b.popularityScore - a.popularityScore;
        default:
          return a.name.localeCompare(b.name, "th");
      }
    });

  const handleFilterToggle = () => setIsFilterOpen((prev) => !prev);

  const formatThaiDate = (dateString) => {
    if (!dateString) return "ไม่ระบุ";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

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
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                รายการรักษา
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการรายการรักษาทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="รายการรักษาทั้งหมด"
              value={stats.totalTreatments}
              subtitle={`ใช้งานเดือนนี้ ${stats.activeTreatments} รายการ`}
              icon={<PiToothLight />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="รายได้รวม"
              value={stats.totalRevenue}
              subtitle={`เดือนนี้ ฿${stats.revenueThisMonth.toLocaleString()}`}
              icon={<BsCurrencyDollar />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="ราคาเฉลี่ย"
              value={Math.round(stats.averagePrice)}
              subtitle="ของรายการรักษาทั้งหมด"
              icon={<BsBarChart />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="รายการยอดนิยม"
              value={stats.mostPopular?.popularityScore || 0}
              subtitle={`รายการรักษา: ${stats.mostPopular?.name || "-"}`}
              icon={<BsActivity />}
              colorTheme="purple"
            />
          </div>

          {/* Search and Filter Section */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหารายการรักษา..."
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
                    absolute right-0 top-full mt-2 w-96 bg-white border border-gray-200 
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
                        หมวดหมู่
                      </label>
                      <select
                        value={filterCriteria.category}
                        onChange={(e) =>
                          setFilterCriteria({
                            ...filterCriteria,
                            category: e.target.value,
                          })
                        }
                        className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">ทั้งหมด</option>
                        {treatmentCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                        ช่วงราคา (บาท)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="ต่ำสุด"
                          value={filterCriteria.priceRange.min}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              priceRange: {
                                ...filterCriteria.priceRange,
                                min: e.target.value,
                              },
                            })
                          }
                          className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          placeholder="สูงสุด"
                          value={filterCriteria.priceRange.max}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              priceRange: {
                                ...filterCriteria.priceRange,
                                max: e.target.value,
                              },
                            })
                          }
                          className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                        ระยะเวลา (นาที)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="ต่ำสุด"
                          value={filterCriteria.durationRange.min}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              durationRange: {
                                ...filterCriteria.durationRange,
                                min: e.target.value,
                              },
                            })
                          }
                          className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                          type="number"
                          placeholder="สูงสุด"
                          value={filterCriteria.durationRange.max}
                          onChange={(e) =>
                            setFilterCriteria({
                              ...filterCriteria,
                              durationRange: {
                                ...filterCriteria.durationRange,
                                max: e.target.value,
                              },
                            })
                          }
                          className="w-full p-2 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                        เรียงตาม
                      </label>
                      <select
                        value={filterCriteria.sortBy}
                        onChange={(e) =>
                          setFilterCriteria({
                            ...filterCriteria,
                            sortBy: e.target.value,
                          })
                        }
                        className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="name">ชื่อ (ก-ฮ)</option>
                        <option value="price">ราคา (น้อย-มาก)</option>
                        <option value="duration">ระยะเวลา (น้อย-มาก)</option>
                        <option value="popularity">ความนิยม (มาก-น้อย)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={() =>
                        setFilterCriteria({
                          priceRange: { min: "", max: "" },
                          durationRange: { min: "", max: "" },
                          category: "",
                          sortBy: "name",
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

              {/* Add Treatment Button */}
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
                    <span>เพิ่มรายการรักษา</span>
                  </div>
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </button>
              )}
            </div>
          </div>

          {/* Treatments Table */}
          <div className="bg-gray-50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      รายการรักษา
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ราคา
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ระยะเวลา
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      หมวดหมู่
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ทันตแพทย์ที่ทำได้
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      การนัดหมาย
                    </th>
                    <th className="px-6 py-4 text-center font-body text-sm font-semibold text-gray-700">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                          <span className="ml-3 font-body text-gray-500">
                            กำลังโหลดข้อมูล...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredTreatments.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-6 py-12 font-body text-center text-gray-500"
                      >
                        ไม่พบข้อมูลรายการรักษา
                      </td>
                    </tr>
                  ) : (
                    filteredTreatments.map((treatment, index) => (
                      <tr
                        key={treatment._id}
                        className="animate-fade-in-up hover:bg-gray-50 transition-colors duration-200"
                        style={{ animationDelay: `${index * 80}ms` }}
                      >
                        <td className="px-6 py-4">
                          <div
                            className="cursor-pointer"
                            onClick={() => handleOpenModal(treatment._id)}
                          >
                            <div className="text-base font-body font-semibold text-gray-900">
                              {treatment.name}
                            </div>
                            {treatment.description && (
                              <div className="text-sm font-body text-gray-500 mt-1">
                                {treatment.description.substring(0, 50)}
                                {treatment.description.length > 50 && "..."}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-lg font-semibold text-green-600">
                            ฿{treatment.price.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="flex items-center text-sm text-gray-900">
                            <BsClock className="mr-1 text-gray-400" />
                            {treatment.duration} นาที
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {treatment.category || "ไม่ระบุ"}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-sm text-gray-900">
                            {treatment.availableDentists?.length || 0} คน
                          </div>
                        </td>
                        <td className="px-6 py-4 font-body">
                          <div className="text-sm text-gray-900">
                            <div>ทั้งหมด: {treatment.totalAppointments}</div>
                            <div className="text-xs text-gray-500">
                              เดือนนี้: {treatment.appointmentsThisMonth}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleOpenModal(treatment._id)}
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

      {/* Treatment Detail Modal */}
      {isModalOpen && selectedTreatment && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
          <div
            className={`
              bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden
              transition-all duration-300 ease-in-out
              ${isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"}
            `}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-8 flex justify-between items-center rounded-t-3xl">
              <div className="flex items-center">
                <div className="bg-white bg-opacity-20 p-4 rounded-full mr-6">
                  <PiToothLight className="text-3xl" />
                </div>
                <div>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-body">
                      ID: {selectedTreatment._id || "N/A"}
                    </span>
                    <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-body">
                      รายการรักษา
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold font-body mb-1">
                    {selectedTreatment.name}
                  </h3>
                  <p className="text-blue-100 font-body text-lg">
                    ฿{selectedTreatment.price.toLocaleString()} •{" "}
                    {selectedTreatment.duration} นาที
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
              className="overflow-y-auto max-h-[calc(87vh-200px)]"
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
                    {/* Main Treatment Information */}
                    <div className="xl:col-span-2 space-y-8">
                      {/* Basic Information */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-blue-500 p-3 rounded-xl mr-4">
                            <BsFileText className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            ข้อมูลการรักษา
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              ราคา
                            </p>
                            <p className="text-lg font-semibold text-green-600 font-body">
                              ฿{selectedTreatment.price.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              ระยะเวลา
                            </p>
                            <p className="text-lg font-semibold text-blue-600 font-body">
                              {selectedTreatment.duration} นาที
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              หมวดหมู่
                            </p>
                            <p className="text-lg font-semibold text-gray-800 font-body">
                              {selectedTreatment.category || "ไม่ระบุ"}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              ทันตแพทย์ที่ทำได้
                            </p>
                            <p className="text-lg font-semibold text-purple-600 font-body">
                              {selectedTreatment.availableDentists?.length || 0}{" "}
                              คน
                            </p>
                          </div>
                        </div>

                        {selectedTreatment.description && (
                          <div className="mt-6 bg-white p-4 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-500 font-body mb-2">
                              รายละเอียด
                            </p>
                            <p className="text-gray-800 font-body">
                              {selectedTreatment.description}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Available Dentists */}
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-purple-500 p-3 rounded-xl mr-4">
                            <BsPerson className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            ทันตแพทย์ที่ทำการรักษานี้ได้
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedTreatment.availableDentists &&
                          selectedTreatment.availableDentists.length > 0 ? (
                            selectedTreatment.availableDentists.map(
                              (dentist, index) => (
                                <div
                                  key={index}
                                  className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                                >
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={
                                        dentist.photo ||
                                        "/images/default-profile.png"
                                      }
                                      alt={dentist.name}
                                      className="w-12 h-12 rounded-full object-cover border-2 border-purple-200"
                                    />
                                    <div className="flex-1">
                                      <h5 className="font-semibold text-gray-800 font-body">
                                        {dentist.name}
                                      </h5>
                                      <div className="text-sm text-gray-600 font-body">
                                        <p>{dentist.contact?.phone}</p>
                                        <p className="text-xs text-purple-600">
                                          {dentist.contact?.email}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            )
                          ) : (
                            <div className="col-span-2 text-center py-8 text-gray-500 font-body">
                              ยังไม่มีทันตแพทย์ที่สามารถทำการรักษานี้ได้
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Revenue Statistics */}
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-green-500 p-3 rounded-xl mr-4">
                            <BsCurrencyDollar className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            สถิติรายได้
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              รายได้รวมทั้งหมด
                            </p>
                            <p className="text-xl font-bold text-green-600 font-body">
                              ฿{selectedTreatment.totalRevenue.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              รายได้เดือนนี้
                            </p>
                            <p className="text-xl font-bold text-blue-600 font-body">
                              ฿
                              {selectedTreatment.revenueThisMonth.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                            <p className="text-sm text-gray-500 font-body mb-1">
                              รายได้เฉลี่ยต่อการรักษา
                            </p>
                            <p className="text-xl font-bold text-purple-600 font-body">
                              ฿
                              {selectedTreatment.completedAppointments > 0
                                ? Math.round(
                                    selectedTreatment.totalRevenue /
                                      selectedTreatment.completedAppointments
                                  ).toLocaleString()
                                : 0}
                            </p>
                          </div>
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
                            onClick={() => {
                             Navigate to appointments filtered by this treatment
                              navigate("/dashboard/appointment", {
                                state: {
                                  selectedTreatmentId: selectedTreatment._id,
                                  selectedTreatmentName: selectedTreatment.name,
                                },
                              });
                            }}
                            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                          >
                            <BsCalendar className="text-lg" />
                            <span className="font-semibold">ดูการนัดหมาย</span>
                          </button>
                          {user?.status == 5 && (
                            <button
                              onClick={() => setIsConfirmModalOpen(true)}
                              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
                            >
                              <BsTrash className="text-lg" />
                              <span className="font-semibold">
                                ลบรายการรักษา
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Stats Card */}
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
                              {selectedTreatment.totalAppointments || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              การรักษาเสร็จสิ้น
                            </span>
                            <span className="text-2xl font-bold text-green-600 font-body">
                              {selectedTreatment.completedAppointments || 0}
                            </span>
                          </div>
                          <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                            <span className="text-sm text-gray-600 font-body">
                              เดือนนี้
                            </span>
                            <span className="text-2xl font-bold text-orange-600 font-body">
                              {selectedTreatment.appointmentsThisMonth || 0}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Performance Metrics */}
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsBarChart className="mr-3 text-gray-600" />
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
                                      selectedTreatment.totalAppointments > 0
                                        ? (selectedTreatment.completedAppointments /
                                            selectedTreatment.totalAppointments) *
                                          100
                                        : 0
                                    }%`,
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-semibold text-gray-800 font-body">
                                {selectedTreatment.totalAppointments > 0
                                  ? Math.round(
                                      (selectedTreatment.completedAppointments /
                                        selectedTreatment.totalAppointments) *
                                        100
                                    )
                                  : 0}
                                %
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 font-body">
                              คะแนนความนิยม
                            </span>
                            <span className="text-lg font-bold text-purple-600 font-body">
                              {selectedTreatment.popularityScore >= 50
                                ? "⭐⭐⭐⭐⭐"
                                : selectedTreatment.popularityScore >= 30
                                ? "⭐⭐⭐⭐"
                                : selectedTreatment.popularityScore >= 15
                                ? "⭐⭐⭐"
                                : selectedTreatment.popularityScore >= 5
                                ? "⭐⭐"
                                : "⭐"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                 Edit Mode
                  <div className="space-y-8">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 rounded-xl p-6 mb-8">
                      <div className="flex items-center">
                        <BsPencil className="text-yellow-600 mr-3 text-xl" />
                        <div>
                          <h3 className="text-xl font-bold text-yellow-800 font-body">
                            โหมดแก้ไขข้อมูล
                          </h3>
                          <p className="text-yellow-700 font-body mt-1">
                            กรุณาแก้ไขข้อมูลรายการรักษาที่ต้องการเปลี่ยนแปลง
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Basic Information */}
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsFileText className="mr-3 text-blue-600" />
                          ข้อมูลพื้นฐาน
                        </h4>

                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              ชื่อรายการรักษา *
                            </label>
                            <input
                              type="text"
                              name="name"
                              value={selectedTreatment.name}
                              onChange={(e) =>
                                setSelectedTreatment({
                                  ...selectedTreatment,
                                  name: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                              placeholder="กรอกชื่อรายการรักษา"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                                ราคา (บาท) *
                              </label>
                              <input
                                type="number"
                                name="price"
                                value={selectedTreatment.price}
                                onChange={(e) =>
                                  setSelectedTreatment({
                                    ...selectedTreatment,
                                    price: e.target.value,
                                  })
                                }
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                                placeholder="0"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                                ระยะเวลา (นาที) *
                              </label>
                              <input
                                type="number"
                                name="duration"
                                value={selectedTreatment.duration}
                                onChange={(e) =>
                                  setSelectedTreatment({
                                    ...selectedTreatment,
                                    duration: e.target.value,
                                  })
                                }
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                                placeholder="30"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              หมวดหมู่
                            </label>
                            <select
                              name="category"
                              value={selectedTreatment.category || ""}
                              onChange={(e) =>
                                setSelectedTreatment({
                                  ...selectedTreatment,
                                  category: e.target.value,
                                })
                              }
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                            >
                              <option value="">เลือกหมวดหมู่</option>
                              {treatmentCategories.map((category) => (
                                <option key={category} value={category}>
                                  {category}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                        <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                          <BsClipboardData className="mr-3 text-green-600" />
                          รายละเอียดเพิ่มเติม
                        </h4>

                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-3 font-body">
                              รายละเอียดการรักษา
                            </label>
                            <textarea
                              name="description"
                              value={selectedTreatment.description || ""}
                              onChange={(e) =>
                                setSelectedTreatment({
                                  ...selectedTreatment,
                                  description: e.target.value,
                                })
                              }
                              rows={6}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body resize-none"
                              placeholder="อธิบายรายละเอียดของการรักษา..."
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
                    onClick={handleSaveTreatment}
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
        onConfirm={handleDeleteTreatment}
        isLoading={loading}
        title="ยืนยันการลบข้อมูล"
        message={`คุณแน่ใจหรือไม่ว่าต้องการลบรายการรักษา "${selectedTreatment?.name}" ออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้`}
        confirmText="ยืนยันการลบ"
        confirmColor="red"
      />

      {/* Add Treatment Modal */}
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
                เพิ่มรายการรักษาใหม่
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Basic Information */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                    <BsFileText className="mr-3 text-blue-600" />
                    ข้อมูลพื้นฐาน
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        ชื่อรายการรักษา *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={newTreatmentData.name}
                        onChange={handleNewTreatmentChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                        placeholder="เช่น ขูดหินปูน"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          ราคา (บาท) *
                        </label>
                        <input
                          type="number"
                          name="price"
                          value={newTreatmentData.price}
                          onChange={handleNewTreatmentChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                          placeholder="800"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                          ระยะเวลา (นาที) *
                        </label>
                        <input
                          type="number"
                          name="duration"
                          value={newTreatmentData.duration}
                          onChange={handleNewTreatmentChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                          placeholder="30"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        หมวดหมู่
                      </label>
                      <select
                        name="category"
                        value={newTreatmentData.category}
                        onChange={handleNewTreatmentChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">เลือกหมวดหมู่</option>
                        {treatmentCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                    <BsClipboardData className="mr-3 text-green-600" />
                    รายละเอียดเพิ่มเติม
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        รายละเอียดการรักษา
                      </label>
                      <textarea
                        name="description"
                        value={newTreatmentData.description}
                        onChange={handleNewTreatmentChange}
                        rows={8}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 resize-none"
                        placeholder="อธิบายรายละเอียดของการรักษา เช่น ขั้นตอนการทำ ข้อควรระวัง ประโยชน์ ฯลฯ"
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
                onClick={handleAddTreatment}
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
                    <span>เพิ่มรายการรักษา</span>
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

export default Treatments;
