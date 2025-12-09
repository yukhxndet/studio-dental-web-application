import React, { useState, useEffect } from "react";
import apiService from "../api";
import AnimatedStatCard from "../components/AnimatedStatCard";
import AnimatedNumber from "../components/AnimatedNumber";
import PatientDetailModal from "../components/PatientDetailModal";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import {
  BsFillPersonFill,
  BsFillPeopleFill,
  BsFileText,
  BsCalendar2X,
  BsClock,
  BsChevronDown,
  BsExclamationTriangle,
  BsCalendar2Check,
  BsActivity,
  BsClockHistory,
  BsHeart,
  BsHospital,
  BsGraphUp,
  BsBarChart,
  BsExclamationCircleFill,
  BsStopwatch,
  BsCheckCircle,
  BsArrowUpShort,
  BsArrowDownShort,
  BsCalendar,
  BsPieChartFill,
  BsBarChartLine,
  BsBarChartSteps,✅ 1. เพิ่ม Icon สำหรับ Doughnut Chart
} from "react-icons/bs";
import { PiTooth, PiToothBold } from "react-icons/pi";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);
ChartJS.defaults.font.family = "'Kanit', sans-serif";
ChartJS.defaults.font.weight = "500";ปรับความหนาตามความเหมาะสม
ChartJS.defaults.color = "#64748B";
// ✅ Queue Status Component
const QueueStatusCard = ({
  appointment,
  userDetail,
  onStatusUpdate,
  onPatientClick,
}) => {
  const statusConfig = {
    ถึงคิวแล้ว: {
      bg: "#fee2e2",
      color: "#dc2626",
      icon: BsExclamationCircleFill,
      label: "ถึงคิวแล้ว",
      blinking: true,
    },
    ผู้ป่วยมาถึงแล้ว: {
      bg: "#fef3c7",
      color: "#d97706",
      icon: BsStopwatch,
      label: "รอเริ่มรักษา",
    },
    กำลังรักษา: {
      bg: "#dbeafe",
      color: "#2563eb",
      icon: BsClock,
      label: "กำลังรักษา",
    },
    รักษาเสร็จแล้ว: {
      bg: "#dcfce7",
      color: "#16a34a",
      icon: BsCheckCircle,
      label: "รักษาเสร็จแล้ว",
    },
  };

  const config = statusConfig[appointment.status];
  if (!config || !userDetail) return null;

  const IconComponent = config.icon;

  return (
    <div
      className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 overflow-hidden cursor-pointer"
      onClick={() => onPatientClick(appointment.userID)}
    >
      <div className="h-1" style={{ backgroundColor: config.color }}></div>
      <div className="p-4">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
              src={userDetail.profilePic}
              alt={userDetail.name}
            />
            <div
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center"
              style={{ backgroundColor: config.bg }}
            >
              <IconComponent size={8} color={config.color} />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 font-body text-sm truncate">
                {userDetail.name}
              </h3>
              <div
                style={{ backgroundColor: config.bg, color: config.color }}
                className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  config.blinking ? "animate-pulse" : ""
                }`}
              >
                <IconComponent size={10} className="mr-1" />
                {config.label}
              </div>
            </div>

            <div className="text-xs text-gray-600 space-y-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center">
                  <BsHospital className="mr-1 text-blue-500" size={10} />
                  <span>ห้อง {appointment.room}</span>
                </div>
                <div className="flex items-center">
                  <BsClock className="mr-1 text-orange-500" size={10} />
                  <span>
                    {new Date(appointment.dateTime).toLocaleTimeString(
                      "th-TH",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}{" "}
                    น.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DelayStatusCard = ({ delayData, totalDelay, isActive }) => {
  if (!isActive) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 h-full">
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 hover:bg-gray-200 transition-colors">
              <BsClockHistory className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-600 font-body mb-1">
              การติดตามดีเลย์ปิดอยู่
            </h3>
            <p className="text-sm text-gray-500 font-body">
              ระบบจะเริ่มติดตามเมื่อมีการนัดหมายแรกของวัน
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 font-body flex items-center">
          <BsClockHistory className="mr-2 text-red-600" />
          สถานะดีเลย์
        </h3>
        {totalDelay > 0 ? (
          <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium animate-pulse">
            +{Math.floor(totalDelay)} นาที
          </div>
        ) : (
          <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            ตรงเวลา
          </div>
        )}
      </div>

      {delayData.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {delayData.slice(0, 4).map((room, index) => (
            <div
              key={room.room}
              className={`p-3 rounded-lg border text-center cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-md ${
                (room.totalNetDelay || 0) > 0✅ เปลี่ยนจาก room.totalDelay เป็น room.totalNetDelay
                  ? "border-red-200 bg-red-50 hover:bg-red-100"
                  : "border-green-200 bg-green-50 hover:bg-green-100"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="font-bold text-gray-800 font-body text-sm">
                ห้อง {room.room}
              </div>
              <div
                className={`text-lg font-bold transition-all duration-300 ${
                  (room.totalNetDelay || 0) > 0
                    ? "text-red-600"
                    : "text-green-600"✅ เปลี่ยนที่นี่ด้วย
                }`}
              >
                {/* ✅ แสดงค่าลบด้วย */}
                {(room.totalNetDelay || 0) !== 0
                  ? (room.totalNetDelay || 0) > 0
                    ? `+${Math.floor(room.totalNetDelay)}`
                    : `${Math.floor(room.totalNetDelay)}`
                  : "0"}
              </div>
              <div className="text-xs text-gray-500">นาที</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-gray-500 font-body text-sm">ไม่มีข้อมูลดีเลย์</p>
        </div>
      )}
    </div>
  );
};

// ✅ Treatment Statistics Component with real data
const TreatmentStatsCard = ({ treatmentStats }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 font-body flex items-center">
          <BsHeart className="mr-2 text-pink-600" />
          การรักษายอดนิยม
        </h3>
        <BsBarChart className="text-gray-400" />
      </div>

      {treatmentStats.length > 0 ? (
        <div className="space-y-3">
          {treatmentStats.slice(0, 5).map((treatment, index) => (
            <div
              key={treatment._id}
              className="flex items-center justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {index + 1}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 font-body text-sm">
                    {treatment.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    ฿{treatment.price?.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-600 font-body">
                  {treatment.count}
                </p>
                <p className="text-xs text-gray-500">ครั้ง</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <BsHeart className="text-gray-400" size={16} />
          </div>
          <p className="text-gray-500 font-body text-sm">
            ยังไม่มีข้อมูลสถิติการรักษา
          </p>
        </div>
      )}
    </div>
  );
};

// ✅ Revenue Chart Component
const RevenueCard = ({
  dailyRevenue,
  monthlyRevenue,
  growth,
  comparisonPeriod,
  isLoading,
}) => {
  const SkeletonLoader = ({ className = "" }) => (
    <div className={`bg-gray-200 rounded-lg animate-pulse ${className}`}></div>
  );

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 h-full">
        <SkeletonLoader className="h-6 w-1/3 mb-4" />
        <SkeletonLoader className="h-8 w-1/2 mb-2" />
        <SkeletonLoader className="h-4 w-3/4 mb-6" />
        <SkeletonLoader className="h-20 w-full rounded-lg" />
        <SkeletonLoader className="h-20 w-full rounded-lg mt-4" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800 font-body flex items-center">
          <BsGraphUp className="mr-2 text-green-600" />
          รายได้
        </h3>
        <div className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded-full">
          {growth >= 0 ? (
            <BsArrowUpShort className="text-green-500" />
          ) : (
            <BsArrowDownShort className="text-red-500" />
          )}
          <span
            className={`text-xs font-semibold ${
              growth >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {growth.toFixed(1)}%
          </span>
          <span className="text-xs text-gray-500">จากเดือนก่อน</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* รายได้วันนี้ */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 font-body mb-1">รายได้วันนี้</p>
          <div className="text-2xl font-bold text-green-600 font-body flex items-baseline">
            <span className="mr-1">฿</span>
            <AnimatedNumber value={dailyRevenue} />
          </div>
        </div>

        {/* รายได้เดือนนี้ */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4">
          <p className="text-sm text-gray-600 font-body mb-1">รายได้เดือนนี้</p>
          <div className="text-2xl font-bold text-blue-600 font-body flex items-baseline">
            <span className="mr-1">฿</span>
            <AnimatedNumber value={monthlyRevenue} />
          </div>
        </div>
      </div>
    </div>
  );
};

const SectionSkeleton = ({ title, lines = 3 }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
    <div className="flex items-center justify-between mb-6">
      <div className="h-6 w-1/2 bg-gray-200 rounded animate-pulse"></div>
      <div className="h-8 w-1/4 bg-gray-200 rounded animate-pulse"></div>
    </div>
    <div className="space-y-4">
      {[...Array(lines)].map((_, i) => (
        <div key={i} className="flex items-center space-x-4">
          <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const StaffDashboard = () => {
  const navigate = useNavigate();

 ✅ State จาก Dashboard component
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAppointmentID, setSelectedAppointmentID] = useState(null);
  const [currentDate, setCurrentDate] = useState("");
  const [nextTimeSlot, setNextTimeSlot] = useState("");
  const [sortOption, setSortOption] = useState("date_asc");

 Statistics
  const [todayPatients, setTodayPatients] = useState(0);
  const [totalPatients, setTotalPatients] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [cancelledAppointments, setCancelledAppointments] = useState(0);

 Queue and Delay Data
  const [currentQueue, setCurrentQueue] = useState([]);
  const [currentQueueUserDetails, setCurrentQueueUserDetails] = useState({});
  const [pendingAppointmentsUserDetails, setPendingAppointmentsUserDetails] =
    useState({});
  const [delayData, setDelayData] = useState([]);
  const [totalDelay, setTotalDelay] = useState(0);
  const [isDelayTrackingActive, setIsDelayTrackingActive] = useState(false);

 Enhanced Statistics
  const [treatmentStats, setTreatmentStats] = useState([]);
  const [dailyRevenue, setDailyRevenue] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [revenueGrowth, setRevenueGrowth] = useState(0);

  const [dialogType, setDialogType] = useState("");
  const [appointments, setAppointments] = useState([]);

  const [todayAppointments, setTodayAppointments] = useState([]);
  const [todayCompletedAppointments, setTodayCompletedAppointments] =
    useState(0);

  const [countMorning, setCountMorning] = useState(0);
  const [countAfternoon, setCountAfternoon] = useState(0);
  const [countEvening, setCountEvening] = useState(0);

  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isPatientModalVisible, setIsPatientModalVisible] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [patientData, setPatientData] = useState({
    name: "",
    birthDay: "",
    gender: "เพศชาย",
    email: "",
    tel: "",
    profilePic: "",
  });
  const [loading, setLoading] = useState(false);
  const [treatments, setTreatments] = useState([]);
  const [isQueueLoading, setIsQueueLoading] = useState(true);
  const [isPendingLoading, setIsPendingLoading] = useState(true);
  const [isTreatmentStatsLoading, setIsTreatmentStatsLoading] = useState(true);
  const [isRevenueLoading, setIsRevenueLoading] = useState(true);

  const [revenueComparisonPeriod, setRevenueComparisonPeriod] = useState("");

 ✅ Chart data states
  const [chartStats, setChartStats] = useState({
    weeklyStats: [],
    appointmentsByStatus: {},
    approvedAppointments: 0,
    completedToday: 0,
    totalDentists: 0,
    recentAppointments: [],
    todaySchedule: [],
  });

 ✅ Fetch Treatment Statistics from completed appointments
  useEffect(() => {
    const fetchTreatmentStats = async () => {
      try {
        const response = await apiService.get("/api/appointments");
        const allAppointments = response.data;

        const completedAppointments = allAppointments.filter(
          (appointment) => appointment.status === "เคลียร์แล้ว"
        );

        const treatmentResponse = await apiService.get("/api/treatment");
        const treatments = treatmentResponse.data;

        const treatmentCounts = {};
        completedAppointments.forEach((appointment) => {
          const treatmentId = appointment.treatmentID;
          treatmentCounts[treatmentId] =
            (treatmentCounts[treatmentId] || 0) + 1;
        });

        const stats = treatments
          .map((treatment) => ({
            _id: treatment._id,
            name: treatment.name,
            price: treatment.price,
            count: treatmentCounts[treatment._id] || 0,
          }))
          .filter((stat) => stat.count > 0)
          .sort((a, b) => b.count - a.count);

        setTreatmentStats(stats);
      } catch (error) {
        console.error("Error fetching treatment statistics:", error);
        setTreatmentStats([]);
      }
    };

    fetchTreatmentStats();
  }, []);

 ✅ Fetch Today Appointments
  useEffect(() => {
    const fetchTodayAppointments = async () => {
      try {
        const response = await apiService.get("/api/appointments/today");
        const todayAppts = response.data || [];

        const completedToday = todayAppts.filter(
          (appointment) => appointment.status === "เคลียร์แล้ว"
        );

        setTodayAppointments(todayAppts);
        setTodayCompletedAppointments(completedToday.length);

        let morning = 0;
        let afternoon = 0;
        let evening = 0;

        todayAppts.forEach((appt) => {
          const appointmentDate = new Date(appt.dateTime);
          const hour = appointmentDate.getHours();

          if (hour >= 9 && hour < 12) {
            morning++;
          } else if (hour >= 13 && hour < 17) {
            afternoon++;
          } else if (hour >= 18 && hour <= 20) {
            evening++;
          }
        });

        setCountMorning(morning);
        setCountAfternoon(afternoon);
        setCountEvening(evening);
      } catch (error) {
        console.error("Error fetching today's appointments:", error);
        setTodayAppointments([]);
        setTodayCompletedAppointments(0);
        setCountMorning(0);
        setCountAfternoon(0);
        setCountEvening(0);
      }
    };

    fetchTodayAppointments();
    const intervalId = setInterval(fetchTodayAppointments, 30000);
    return () => clearInterval(intervalId);
  }, []);

 ✅ Fetch Revenue Data
  useEffect(() => {
    const fetchRevenueData = async () => {
      setIsRevenueLoading(true);

      try {
        const response = await apiService.get("/api/appointments");
        const allAppointments = response.data;

        const completedAppointments = allAppointments.filter(
          (appointment) => appointment.status === "เคลียร์แล้ว"
        );

        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear =
          currentMonth === 0 ? currentYear - 1 : currentYear;

        const todayRevenue = completedAppointments
          .filter((appointment) => {
            const appointmentDate = new Date(appointment.dateTime);
            const todayThai = new Date(today.getTime() + 7 * 60 * 60 * 1000);
            return (
              appointmentDate.getDate() === todayThai.getDate() &&
              appointmentDate.getMonth() === todayThai.getMonth() &&
              appointmentDate.getFullYear() === todayThai.getFullYear()
            );
          })
          .reduce((sum, appointment) => sum + (appointment.totalPrice || 0), 0);

        const monthlyRev = completedAppointments
          .filter((appointment) => {
            const appointmentDate = new Date(appointment.dateTime);
            return (
              appointmentDate.getMonth() === currentMonth &&
              appointmentDate.getFullYear() === currentYear
            );
          })
          .reduce((sum, appointment) => sum + (appointment.totalPrice || 0), 0);

        const lastMonthRev = completedAppointments
          .filter((appointment) => {
            const appointmentDate = new Date(appointment.dateTime);
            return (
              appointmentDate.getMonth() === lastMonth &&
              appointmentDate.getFullYear() === lastMonthYear
            );
          })
          .reduce((sum, appointment) => sum + (appointment.totalPrice || 0), 0);

        const growth =
          lastMonthRev > 0
            ? ((monthlyRev - lastMonthRev) / lastMonthRev) * 100
            : 0;

        setDailyRevenue(todayRevenue);
        setMonthlyRevenue(monthlyRev);
        setRevenueGrowth(growth);
      } catch (error) {
        console.error("Error fetching revenue data:", error);
        setDailyRevenue(0);
        setMonthlyRevenue(0);
        setRevenueGrowth(0);
      } finally {
        setIsRevenueLoading(false);
      }
    };

    fetchRevenueData();
  }, []);

 ✅ Patient Click Handler
  const handlePatientClick = async (userID) => {
    try {
      setLoading(true);

      const patientResponse = await apiService.get(`/api/user/${userID}`);
      const patientDetail = patientResponse.data;

      const appointmentsResponse = await apiService.get("/api/appointments");
      const allAppointments = appointmentsResponse.data;

      const patientAppointments = allAppointments.filter(
        (appointment) =>
          appointment.userID === userID && appointment.status !== "ยกเลิก"
      );

      const totalAppointments = patientAppointments.length;
      const upcomingAppointments = patientAppointments.filter(
        (appointment) =>
          new Date(appointment.dateTime) > new Date() &&
          appointment.status === "อนุมัติแล้ว"
      ).length;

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
      setIsPatientModalOpen(true);
      setTimeout(() => setIsPatientModalVisible(true), 10);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching patient details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClosePatientModal = () => {
    setIsPatientModalVisible(false);
    setTimeout(() => {
      setIsPatientModalOpen(false);
      setSelectedPatient(null);
      setIsEditMode(false);
    }, 300);
  };

  const handleEdit = () => {
    setIsEditMode(true);
  };

 ✅ Format functions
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

 ✅ Fetch Treatments
  useEffect(() => {
    const fetchTreatments = async () => {
      try {
        const response = await apiService.get("/api/treatment");
        setTreatments(response.data);
      } catch (error) {
        console.error("Error fetching treatments:", error);
      }
    };
    fetchTreatments();
  }, []);

  useEffect(() => {
    const fetchDelayData = async () => {
      try {
        const response = await apiService.get("/api/delay/today");
        setIsDelayTrackingActive(response.data.isTrackingActive);
        setDelayData(response.data.roomDelays || []);
        setTotalDelay(response.data.totalNetDelay || 0);✅ เปลี่ยนจาก totalDelay เป็น totalNetDelay
      } catch (error) {
        console.error("Error fetching delay data:", error);
      }
    };

    fetchDelayData();
  }, []);

 ✅ Fetch Current Queue
  useEffect(() => {
    const fetchCurrentQueue = async () => {
      try {
        const response = await apiService.get(
          "/api/appointments/current-queue"
        );

        const activeAppointments = response.data.filter((appointment) =>
          [
            "ถึงคิวแล้ว",
            "ผู้ป่วยมาถึงแล้ว",
            "กำลังรักษา",
            "รักษาเสร็จแล้ว",
          ].includes(appointment.status)
        );

        setCurrentQueue(activeAppointments);

        const userIDs = [
          ...new Set(activeAppointments.map((appt) => appt.userID)),
        ];

        if (userIDs.length > 0) {
          const userDetailsPromises = userIDs.map((userID) =>
            apiService.get(`/api/user/${userID}`)
          );

          const userDetailsResponses = await Promise.all(userDetailsPromises);

          const userDetailsMap = userDetailsResponses.reduce(
            (map, userResponse) => {
              if (userResponse.data) {
                map[userResponse.data._id] = {
                  name: userResponse.data.name,
                  profilePic:
                    userResponse.data.profilePic ||
                    "/images/defaultProfilePic.png",
                  tel: userResponse.data.tel,
                };
              }
              return map;
            },
            {}
          );

          setCurrentQueueUserDetails(userDetailsMap);
        }
      } catch (error) {
        console.error("Error fetching current queue:", error);
      }
    };

    fetchCurrentQueue();
    const intervalId = setInterval(fetchCurrentQueue, 30000);
    return () => clearInterval(intervalId);
  }, []);

 ✅ Update Date and Time
  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const formattedDate = now.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "long",
      });
      setCurrentDate(formattedDate);
    };

    const updateTimeSlot = () => {
      const now = new Date();
      let minutes = now.getMinutes();

      if (minutes < 30) {
        minutes = 0;
      } else {
        minutes = 30;
      }

      const formattedTimeSlot = `${now
        .getHours()
        .toString()
        .padStart(2, "0")}:${minutes.toString().padStart(2, "0")} น.`;
      setNextTimeSlot(formattedTimeSlot);
    };

    updateDate();
    updateTimeSlot();

    const intervalId = setInterval(updateTimeSlot, 30 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

 ✅ Sort function
  const handleSortChange = (option) => {
    setSortOption(option);
  };

  const sortAppointments = (appointments) => {
    const sorted = [...appointments];
    switch (sortOption) {
      case "date_asc":
        return sorted.sort(
          (a, b) => new Date(a.dateTime) - new Date(b.dateTime)
        );
      case "date_desc":
        return sorted.sort(
          (a, b) => new Date(b.dateTime) - new Date(a.dateTime)
        );
      case "name_asc":
        return sorted.sort((a, b) => {
          const nameA = pendingAppointmentsUserDetails[a.userID]?.name || "";
          const nameB = pendingAppointmentsUserDetails[b.userID]?.name || "";
          return nameA.localeCompare(nameB, "th");
        });
      default:
        return sorted;
    }
  };

 ✅ Fetch Pending Appointments
  useEffect(() => {
    const fetchPendingAppointments = async () => {
      setIsPendingLoading(true);

      try {
        const response = await apiService.get("/api/pending-appointments");
        const appointmentsData = response.data;

        const userIDs = [
          ...new Set(appointmentsData.map((appointment) => appointment.userID)),
        ];

        if (userIDs.length > 0) {
          const userDetailsResponse = await apiService.post(
            "/api/users/batch",
            {
              userIds: userIDs,
            }
          );

          const userDetailsMap = userDetailsResponse.data.reduce(
            (map, user) => {
              map[user._id] = {
                name: user.name,
                profilePic: user.profilePic || "/images/defaultProfilePic.png",
                tel: user.tel,
              };
              return map;
            },
            {}
          );

          setPendingAppointmentsUserDetails(userDetailsMap);
        }

        setPendingAppointments(appointmentsData);
      } catch (error) {
        console.error("Error fetching pending appointments:", error);
      } finally {
        setIsPendingLoading(false);
      }
    };

    fetchPendingAppointments();
  }, []);

 ✅ Update Status Handler
  const handleUpdateStatus = async (appointmentID, newStatus) => {
    try {
      const now = new Date();
      let body = { status: newStatus };

      if (newStatus === "กำลังรักษา") {
        body.actualStartTime = now;
      }

      if (newStatus === "รักษาเสร็จแล้ว") {
        body.actualEndTime = now;
      }

      await apiService.post(
        `/api/appointments/update-status/${appointmentID}`,
        body
      );

      setCurrentQueue((prev) =>
        prev.map((appointment) =>
          appointment._id === appointmentID
            ? { ...appointment, status: newStatus }
            : appointment
        )
      );
    } catch (error) {
      console.error("Error updating appointment status:", error);
    }
  };

 ✅ Dialog handlers
  const openApproveDialog = (appointment) => {
    setSelectedAppointmentID(appointment._id);
    setDialogType("approve");
    setIsDialogOpen(true);
  };

  const openDisapproveDialog = (appointment) => {
    setSelectedAppointmentID(appointment._id);
    setDialogType("disapprove");
    setIsDialogOpen(true);
  };

  const confirmApprove = async () => {
    setPendingAppointments((prevAppointments) =>
      prevAppointments.filter((app) => app._id !== selectedAppointment._id)
    );

    try {
      await handleUpdateStatus(selectedAppointment._id, "อนุมัติแล้ว");
    } catch (error) {
      console.error("เกิดข้อผิดพลาดในการอัปเดตสถานะ", error);
    }

    setIsDialogOpen(false);
  };

  const confirmDisapprove = async () => {
    setPendingAppointments((prevAppointments) =>
      prevAppointments.filter((app) => app._id !== selectedAppointment._id)
    );

    try {
      await handleUpdateStatus(selectedAppointment._id, "ไม่อนุมัติ");
    } catch (error) {
      console.error("เกิดข้อผิดพลาดในการอัปเดตสถานะ", error);
    }

    setIsDialogOpen(false);
  };

  const selectedAppointment = pendingAppointments.find(
    (appointment) => appointment._id === selectedAppointmentID
  );

  const userName = selectedAppointment
    ? pendingAppointmentsUserDetails[selectedAppointment.userID]?.name
    : "";

  const appointmentDateTime = selectedAppointment
    ? new Date(selectedAppointment.dateTime).toLocaleString("th-TH", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

 ✅ Fetch Statistics
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const [
          todayPatientsRes,
          totalPatientsRes,
          pendingRequestsRes,
          cancelledRes,
        ] = await Promise.all([
          apiService.get("/api/appointments/today"),
          apiService.get("/api/users/status/0"),
          apiService.get("/api/appointments/pending"),
          apiService.get("/api/appointments/cancelled"),
        ]);

        setTodayPatients(todayPatientsRes.data.length);
        setTotalPatients(totalPatientsRes.data.length);
        setPendingRequests(pendingRequestsRes.data.length);
        setCancelledAppointments(cancelledRes.data.length);
      } catch (error) {
        console.error("Error fetching statistics:", error);
      }
    };

    fetchStatistics();
  }, []);

 ✅ Quick Actions Functions
  const handleQuickAction = (action) => {
    switch (action) {
      case "approve":
        navigate("/dashboard/appointment", {
          state: { activeTab: "ยังไม่อนุมัติ" },
        });
        break;
      case "queue":
        navigate("/dashboard/queue");
        break;
      case "patients":
        navigate("/dashboard/patient");
        break;
      case "schedule":
        navigate("/dashboard/calendar");
        break;
      default:
        break;
    }
  };

 ✅ Fetch Chart Data for Charts Section
  useEffect(() => {
    const fetchChartStats = async () => {
      try {
        setLoading(true);

        const [todayRes, totalRes, pendingRes, appointmentsRes, dentistsRes] =
          await Promise.all([
            apiService.get("/api/appointments/today"),
            apiService.get("/api/users/status/0"),
            apiService.get("/api/appointments/pending"),
            apiService.get("/api/appointments/all"),
            apiService.get("/api/dentist"),
          ]);

        const appointments = appointmentsRes.data;

       คำนวณสถิติ
        const approvedAppointments = appointments.filter(
          (apt) => apt.status === "อนุมัติแล้ว"
        ).length;

        const completedToday = todayRes.data.filter(
          (apt) => apt.status === "เคลียร์แล้ว"
        ).length;

       สถิติการนัดหมายตามสถานะ
        const appointmentsByStatus = appointments.reduce((acc, apt) => {
          acc[apt.status] = (acc[apt.status] || 0) + 1;
          return acc;
        }, {});

       การนัดหมายล่าสุด
        const recentAppointments = appointments
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5);

       ตารางงานวันนี้
        const todaySchedule = todayRes.data
          .filter((apt) =>
            ["อนุมัติแล้ว", "กำลังรักษา", "ถึงคิวแล้ว"].includes(apt.status)
          )
          .slice(0, 6);

       สถิติรายสัปดาห์ (7 วันย้อนหลัง)
        const weeklyStats = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dayStart = new Date(date.setHours(0, 0, 0, 0));
          const dayEnd = new Date(date.setHours(23, 59, 59, 999));

          const dayAppointments = appointments.filter((apt) => {
            const aptDate = new Date(apt.dateTime);
            return aptDate >= dayStart && aptDate <= dayEnd;
          });

          weeklyStats.push({
            day: date.toLocaleDateString("th-TH", { weekday: "short" }),
            date: date.toLocaleDateString("th-TH", {
              day: "numeric",
              month: "short",
            }),
            total: dayAppointments.length,
            completed: dayAppointments.filter(
              (apt) => apt.status === "เคลียร์แล้ว"
            ).length,
            pending: dayAppointments.filter(
              (apt) => apt.status === "กำลังพิจารณา"
            ).length,
          });
        }

        setChartStats({
          approvedAppointments,
          completedToday,
          totalDentists: dentistsRes.data.length,
          recentAppointments,
          todaySchedule,
          appointmentsByStatus,
          weeklyStats,
        });
      } catch (error) {
        console.error("Error fetching chart stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartStats();
  }, []);

 ✅ Sort appointments
  const sortedPendingAppointments = sortAppointments(pendingAppointments);

 ✅ Chart data
  const weeklyAppointmentsData = {
    labels: chartStats.weeklyStats.map((stat) => `${stat.day}\n${stat.date}`),
    datasets: [
      {
        label: "การนัดหมายทั้งหมด",
        data: chartStats.weeklyStats.map((stat) => stat.total),
        backgroundColor: "rgba(59, 130, 246, 0.8)",
      },
      {
        label: "เสร็จสิ้น",
        data: chartStats.weeklyStats.map((stat) => stat.completed),
        backgroundColor: "rgba(34, 197, 94, 0.8)",
      },
      {
        label: "รอพิจารณา",
        data: chartStats.weeklyStats.map((stat) => stat.pending),
        backgroundColor: "rgba(245, 158, 11, 0.8)",
      },
    ],
  };

  const statusData = {
    labels: ["อนุมัติแล้ว", "เคลียร์แล้ว", "กำลังพิจารณา", "ยกเลิก"],
    datasets: [
      {
        data: [
          chartStats.appointmentsByStatus["อนุมัติแล้ว"] || 0,
          chartStats.appointmentsByStatus["เคลียร์แล้ว"] || 0,
          chartStats.appointmentsByStatus["กำลังพิจารณา"] || 0,
          chartStats.appointmentsByStatus["ยกเลิก"] || 0,
        ],
        backgroundColor: ["#10B981", "#3B82F6", "#F59E0B", "#EF4444"],
      },
    ],
  };

  return (
    <>
      {/* ✅ Header with Enhanced Design */}
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* ✅ Header with Enhanced Design */}
          <div className="mb-8">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                แดชบอร์ดเจ้าหน้าที่
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                วันนี้, {currentDate} | ช่วงเวลา {nextTimeSlot}
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* ✅ Stats Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5 mb-8">
            <AnimatedStatCard
              title="ผู้ป่วยวันนี้"
              value={todayPatients}
              subtitle={`ตรวจนับล่าสุด ${new Date().toLocaleTimeString(
                "th-TH",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              )} น.`}
              icon={<BsFillPersonFill />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="ผู้ป่วยทั้งหมด"
              value={totalPatients}
              subtitle="ผู้ป่วยในระบบ"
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
              subtitle="การนัดหมายที่ยกเลิก"
              icon={<BsCalendar2X />}
              colorTheme="red"
            />
          </div>

          {/* ✅ Main Content Grid with equal heights */}
          <div className="grid grid-cols-12 gap-6">
            {/* ✅ Current Queue Status */}
            <div className="col-span-12 xl:col-span-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-3">
                      <BsActivity className="text-white" size={16} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 font-body">
                        สถานะคิวปัจจุบัน
                      </h2>
                      <p className="text-sm text-gray-500 font-body">
                        คิวที่กำลังดำเนินการอยู่
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentQueue.length > 0 && (
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {currentQueue.length} คิว
                      </span>
                    )}
                    <button
                      onClick={() => navigate("/dashboard/queue")}
                      className="text-sm text-blue-600 hover:text-blue-800 font-body "
                    >
                      ดูทั้งหมด
                    </button>
                  </div>
                </div>

                {currentQueue.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TransitionGroup component={null}>
                      {currentQueue.slice(0, 6).map((appointment) => (
                        <CSSTransition
                          key={appointment._id}
                          timeout={300}
                          classNames="queue-card"
                        >
                          <QueueStatusCard
                            appointment={appointment}
                            userDetail={
                              currentQueueUserDetails[appointment.userID]
                            }
                            onStatusUpdate={handleUpdateStatus}
                            onPatientClick={handlePatientClick}
                          />
                        </CSSTransition>
                      ))}
                    </TransitionGroup>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BsActivity className="text-gray-400" size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-600 mb-2 font-body">
                      ไม่มีคิวในขณะนี้
                    </h3>
                    <p className="text-gray-500 font-body text-sm">
                      คิวจะแสดงเมื่อมีการนัดหมายที่ถึงเวลาแล้ว
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ✅ Pending Appointments */}
            <div className="col-span-12 xl:col-span-4">
              {isPendingLoading ? (
                <SectionSkeleton title="คำขอการนัดหมาย" />
              ) : (
                <div className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100 h-full">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="textColor font-body font-semibold text-lg">
                      คำขอการนัดหมาย
                    </h4>
                    <button
                      onClick={() =>
                        navigate("/dashboard/appointment", {
                          state: { activeTab: "ยังไม่อนุมัติ" },
                        })
                      }
                      className="text-sm cursor-pointer text-gray-500 font-body  hover:text-blue-600 transition-colors"
                    >
                      ดูทั้งหมด
                    </button>
                  </div>

                  <div className="flex justify-end mb-3">
                    <div className="relative">
                      <select
                        value={sortOption}
                        onChange={(e) => handleSortChange(e.target.value)}
                        className="text-sm text-gray-500 font-body bg-transparent border-none cursor-pointer pr-6 appearance-none"
                      >
                        <option value="date_asc">วันที่เก่า-ใหม่</option>
                        <option value="date_desc">วันที่ใหม่-เก่า</option>
                        <option value="name_asc">ชื่อ ก-ฮ</option>
                      </select>
                      <BsChevronDown
                        className="text-gray-500 absolute right-0 top-1 pointer-events-none"
                        size={12}
                      />
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {sortedPendingAppointments.length > 0 ? (
                      <TransitionGroup component={null}>
                        {sortedPendingAppointments
                          .slice(0, 2)
                          .map((appointment, index) => (
                            <CSSTransition
                              key={appointment._id}
                              timeout={300}
                              classNames="appointment-card"
                            >
                              <div className="mb-4 last:mb-0">
                                <div className="border border-gray-100 rounded-xl p-3 hover:border-blue-300 transition-all duration-200">
                                  <div
                                    className="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-all duration-200"
                                    onClick={() =>
                                      handlePatientClick(appointment.userID)
                                    }
                                  >
                                    <div className="flex items-center gap-3">
                                      <img
                                        className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 shadow-sm flex-shrink-0"
                                        src={
                                          pendingAppointmentsUserDetails[
                                            appointment.userID
                                          ]?.profilePic
                                        }
                                        alt={
                                          pendingAppointmentsUserDetails[
                                            appointment.userID
                                          ]?.name
                                        }
                                      />
                                      <div className="flex-1 min-w-0">
                                        <p className="textColor font-body font-semibold text-sm mb-1">
                                          {
                                            pendingAppointmentsUserDetails[
                                              appointment.userID
                                            ]?.name
                                          }
                                        </p>
                                        <div className="flex items-center text-xs text-gray-600 mb-1">
                                          <PiTooth className="mr-1" size={12} />
                                          <span className="font-body mr-2">
                                            {appointment.treatmentID?.name}
                                          </span>
                                          <BsHospital
                                            className="mr-1"
                                            size={10}
                                          />
                                          <span className="font-body">
                                            ห้อง {appointment.room}
                                          </span>
                                        </div>
                                        <div className="flex items-center text-xs">
                                          <BsClock className="mr-1" size={10} />
                                          <span className="textColor font-body font-semibold mr-2">
                                            {new Date(
                                              appointment.dateTime
                                            ).toLocaleTimeString("th-TH", {
                                              hour: "2-digit",
                                              minute: "2-digit",
                                            })}{" "}
                                            น.
                                          </span>
                                          <span className="text-gray-500 font-body">
                                            {new Date(
                                              appointment.dateTime
                                            ).toLocaleDateString("th-TH", {
                                              day: "numeric",
                                              month: "long",
                                            })}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex gap-2 mt-3 px-2">
                                    <button
                                      className="flex-1 py-2 px-3 text-xs bg-gray-100 hover:bg-red-50 hover:text-red-600 border hover:border-red-300 rounded-lg font-body transition-all duration-200"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openDisapproveDialog(appointment);
                                      }}
                                    >
                                      ไม่อนุมัติ
                                    </button>
                                    <button
                                      className="flex-1 py-2 px-3 text-xs bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-body transition-all duration-200"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openApproveDialog(appointment);
                                      }}
                                    >
                                      อนุมัติ
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </CSSTransition>
                          ))}
                      </TransitionGroup>
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <BsFileText className="text-gray-400" size={16} />
                        </div>
                        <p className="text-gray-500 font-body text-sm">
                          ไม่มีการนัดหมายล่วงหน้าที่กำลังพิจารณา
                        </p>
                      </div>
                    )}

                    {sortedPendingAppointments.length > 2 && (
                      <div className="text-center pt-3 border-t border-gray-100">
                        <button
                          onClick={() =>
                            navigate("/dashboard/appointment", {
                              state: { activeTab: "ยังไม่อนุมัติ" },
                            })
                          }
                          className="text-sm text-blue-600 hover:text-blue-800 font-body hover:underline"
                        >
                          ดูอีก {sortedPendingAppointments.length - 2} คำขอ
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ✅ Equal height cards for bottom section */}
            <div className="col-span-12 md:col-span-6 xl:col-span-4">
              <DelayStatusCard
                delayData={delayData}
                totalDelay={totalDelay}
                isActive={isDelayTrackingActive}
              />
            </div>

            <div className="col-span-12 md:col-span-6 xl:col-span-4">
              <TreatmentStatsCard treatmentStats={treatmentStats} />
            </div>

            <div className="col-span-12 md:col-span-6 xl:col-span-4">
              <RevenueCard
                dailyRevenue={dailyRevenue}
                monthlyRevenue={monthlyRevenue}
                growth={revenueGrowth}
                comparisonPeriod={revenueComparisonPeriod}
                isLoading={isRevenueLoading}
              />
            </div>

            {/* ✅ Quick Actions Card */}
            <div className="col-span-12 md:col-span-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 h-full flex flex-col">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mr-3">
                    <BsActivity className="text-white" size={16} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 font-body">
                      การดำเนินการด่วน
                    </h3>
                    <p className="text-sm text-gray-500 font-body">
                      ฟังก์ชันที่ใช้บ่อย
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 flex-1">
                  <button
                    onClick={() => handleQuickAction("approve")}
                    className="bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border border-blue-200 rounded-xl p-4 text-left transition-all duration-200 group hover:shadow-md transform hover:scale-105 flex flex-col justify-between min-h-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <BsCalendar2Check
                        className="text-blue-600 group-hover:scale-110 transition-transform flex-shrink-0"
                        size={20}
                      />
                      <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full font-bold flex-shrink-0">
                        {pendingRequests}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 font-body text-sm mb-1">
                        อนุมัติการนัด
                      </h4>
                      <p className="text-xs text-gray-600 font-body">
                        จัดการคำขอทั้งหมด
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickAction("queue")}
                    className="bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 border border-green-200 rounded-xl p-4 text-left transition-all duration-200 group hover:shadow-md transform hover:scale-105 flex flex-col justify-between min-h-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <BsActivity
                        className="text-green-600 group-hover:scale-110 transition-transform flex-shrink-0"
                        size={20}
                      />
                      <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-bold flex-shrink-0">
                        {currentQueue.length}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 font-body text-sm mb-1">
                        จัดการคิว
                      </h4>
                      <p className="text-xs text-gray-600 font-body">
                        ดูและอัปเดตสถานะ
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickAction("patients")}
                    className="bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border border-purple-200 rounded-xl p-4 text-left transition-all duration-200 group hover:shadow-md transform hover:scale-105 flex flex-col justify-between min-h-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <BsFillPeopleFill
                        className="text-purple-600 group-hover:scale-110 transition-transform flex-shrink-0"
                        size={20}
                      />
                      <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-bold flex-shrink-0">
                        {totalPatients}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 font-body text-sm mb-1">
                        ผู้ป่วย
                      </h4>
                      <p className="text-xs text-gray-600 font-body">
                        จัดการข้อมูลผู้ป่วย
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickAction("schedule")}
                    className="bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 border border-orange-200 rounded-xl p-4 text-left transition-all duration-200 group hover:shadow-md transform hover:scale-105 flex flex-col justify-between min-h-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <BsCalendar
                        className="text-orange-600 group-hover:scale-110 transition-transform flex-shrink-0"
                        size={20}
                      />
                      <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full font-bold flex-shrink-0">
                        ตาราง
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 font-body text-sm mb-1">
                        ตารางทันตแพทย์
                      </h4>
                      <p className="text-xs text-gray-600 font-body">
                        จัดการตารางงาน
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* ✅ Today's Schedule Overview */}
            <div className="col-span-12 md:col-span-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 h-full flex flex-col">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center mr-3">
                    <BsClock className="text-white" size={16} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 font-body">
                      ตารางวันนี้
                    </h3>
                    <p className="text-sm text-gray-500 font-body">
                      ภาพรวมการนัดหมาย
                    </p>
                  </div>
                </div>

                <div className="flex-1">
                  {todayPatients > 0 ? (
                    <>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                            <div>
                              <p className="font-semibold text-gray-800 font-body text-sm">
                                09:00 - 12:00
                              </p>
                              <p className="text-xs text-gray-600 font-body">
                                ช่วงเช้า
                              </p>
                            </div>
                          </div>
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                            {countMorning} นัด
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                            <div>
                              <p className="font-semibold text-gray-800 font-body text-sm">
                                13:00 - 17:00
                              </p>
                              <p className="text-xs text-gray-600 font-body">
                                ช่วงบ่าย
                              </p>
                            </div>
                          </div>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                            {countAfternoon} นัด
                          </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                          <div className="flex items-center">
                            <div className="w-3 h-3 bg-amber-500 rounded-full mr-3"></div>
                            <div>
                              <p className="font-semibold text-gray-800 font-body text-sm">
                                18:00 - 20:00
                              </p>
                              <p className="text-xs text-gray-600 font-body">
                                ช่วงเย็น
                              </p>
                            </div>
                          </div>
                          <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full text-xs font-medium">
                            {countEvening} นัด
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-600 font-body">
                            ความคืบหน้าวันนี้
                          </span>
                          <span>
                            {todayAppointments.length > 0
                              ? Math.round(
                                  (todayCompletedAppointments /
                                    todayAppointments.length) *
                                    100
                                )
                              : 0}
                            %
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                            style={{
                              width:
                                todayAppointments.length > 0
                                  ? `${Math.round(
                                      (todayCompletedAppointments /
                                        todayAppointments.length) *
                                        100
                                    )}%`
                                  : "0%",
                            }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1 text-center">
                          เสร็จแล้ว {todayCompletedAppointments} จาก{" "}
                          {todayAppointments.length} นัด
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 flex-1 flex flex-col justify-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BsClock className="text-gray-400" size={24} />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-600 mb-2 font-body">
                        ไม่มีการนัดหมายในวันนี้
                      </h3>
                      <p className="text-gray-500 font-body text-sm">
                        วันนี้ไม่มีการนัดหมายที่ต้องดำเนินการ
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ✅ Charts Section - ย้ายมาไว้ล่างสุด */}
          <div className="mt-8">
            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-7 mb-8">
              {/* Weekly Appointments Chart */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                  <BsBarChartSteps className="mr-3 text-blue-600" />
                  การนัดหมายรายสัปดาห์
                </h3>
                <Bar
                  data={weeklyAppointmentsData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: "top",
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                      },
                    },
                  }}
                />
              </div>

              {/* Status Distribution */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                  <BsPieChartFill className="mr-3 text-purple-600" />
                  การกระจายสถานะ
                </h3>
                <div className="h-80 flex items-center justify-center">
                  <Doughnut
                    data={statusData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: "bottom",
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Today's Schedule & Recent Appointments */}
          </div>
        </div>
      </div>

      {/* ✅ PatientModal */}
      <PatientDetailModal
        isOpen={isPatientModalOpen}
        isVisible={isPatientModalVisible}
        patient={selectedPatient}
        treatments={treatments}
        isEditMode={isEditMode}
        setIsEditMode={setIsEditMode}
        handleEdit={handleEdit}
        handleClose={handleClosePatientModal}
        patientData={patientData}
        loading={loading}
        handleCreateAppointmentClick={() => {}}
        formatThaiDate={formatThaiDate}
        calculateAge={calculateAge}
        getStatusBadge={getStatusBadge}
        handleChange={() => {}}
        handleSave={() => {}}
        hideEditButton={true}
      />

      {/* ✅ Dialog Modal */}
      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        className="relative z-50"
      >
        <DialogBackdrop className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm transition-opacity" />
        <div className="fixed inset-0 z-50 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-200">
              <div className="bg-white px-6 pb-4 pt-6">
                <div className="sm:flex sm:items-start">
                  <div
                    className={`mx-auto flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl ${
                      dialogType === "approve"
                        ? "bg-gradient-to-r from-green-100 to-emerald-100"
                        : "bg-gradient-to-r from-red-100 to-pink-100"
                    } sm:mx-0`}
                  >
                    {dialogType === "approve" ? (
                      <BsCalendar2Check className="h-7 w-7 text-green-600" />
                    ) : (
                      <BsExclamationTriangle className="h-7 w-7 text-red-600" />
                    )}
                  </div>

                  <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                    <DialogTitle
                      as="h3"
                      className="text-xl font-bold leading-6 text-gray-900 font-body"
                    >
                      {dialogType === "approve"
                        ? "ยืนยันการอนุมัติ"
                        : "ยืนยันการไม่อนุมัติ"}
                    </DialogTitle>
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 font-body leading-relaxed">
                        คุณแน่ใจหรือไม่ที่จะ{" "}
                        <span
                          className={`font-semibold ${
                            dialogType === "approve"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {dialogType === "approve" ? "อนุมัติ" : "ไม่อนุมัติ"}
                        </span>{" "}
                        การนัดหมายของ
                        <br />
                        <span className="font-semibold text-gray-800">
                          {userName}
                        </span>
                        <br />
                        ในวันที่{" "}
                        <span className="font-semibold text-gray-800">
                          {appointmentDateTime}
                        </span>
                        <br />
                        <span className="text-xs text-gray-500 mt-2 block">
                          การดำเนินการนี้ไม่สามารถเปลี่ยนแปลงได้
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-6 py-4 sm:flex sm:flex-row-reverse sm:gap-3 rounded-b-2xl">
                <button
                  type="button"
                  onClick={
                    dialogType === "approve"
                      ? confirmApprove
                      : confirmDisapprove
                  }
                  className={`inline-flex w-full justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 sm:w-auto font-body ${
                    dialogType === "approve"
                      ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                      : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
                  }`}
                >
                  ยืนยัน
                </button>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-all duration-200 sm:mt-0 sm:w-auto font-body"
                >
                  ยกเลิก
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>

      <style>{`
        /* ✅ Queue Card Animations */
        .queue-card-enter {
          opacity: 0;
          transform: translateY(20px) scale(0.95);
        }
        .queue-card-enter-active {
          opacity: 1;
          transform: translateY(0) scale(1);
          transition: all 300ms ease-out;
        }
        .queue-card-exit {
          opacity: 1;
          transform: scale(1);
        }
        .queue-card-exit-active {
          opacity: 0;
          transform: scale(0.95);
          transition: all 300ms ease-in;
        }

        /* ✅ Smooth Transitions */
        * {
          transition-property: color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter;
          transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
          transition-duration: 150ms;
        }

        /* ✅ Custom Scrollbar */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        /* ✅ Enhanced Hover Effects for Delay Cards */
        .delay-card:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }

        /* ✅ Equal Height Flex */
        .equal-height {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .equal-height > * {
          flex: 1;
        }

        /* ✅ Gradient Animation */
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        .animate-gradient {
          background: linear-gradient(-45deg, #3b82f6, #8b5cf6, #06b6d4, #10b981);
          background-size: 400% 400%;
          animation: gradient-shift 3s ease infinite;
        }

        /* ✅ Fade in animation for delay cards */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }

        .appointment-card-enter {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  .appointment-card-enter-active {
    opacity: 1;
    transform: translateY(0) scale(1);
    transition: all 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  .appointment-card-exit {
    opacity: 1;
    transform: scale(1);
  }
  .appointment-card-exit-active {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
    transition: all 300ms ease-in;
  }

  /* ✅ Fix content overflow */
  .min-h-0 {
    min-height: 0;
  }
      `}</style>
    </>
  );
};

export default StaffDashboard;
