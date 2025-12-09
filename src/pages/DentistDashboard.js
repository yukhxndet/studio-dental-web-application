import React, { useState, useEffect } from "react";
import apiService from "../api";
import AnimatedStatCard from "../components/AnimatedStatCard";
import {
  BsCalendarCheck,
  BsClockFill,
  BsCheckCircleFill,
  BsPeopleFill,
  BsCashStack,
  BsGraphUp,
  BsCalendar2Week,
  BsTrophy,
  BsBarChart,✅ 1. เพิ่มไอคอนสำหรับ Bar Chart
} from "react-icons/bs";
import { PiToothBold } from "react-icons/pi";
import useAuth from "../hooks/useAuth";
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
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

ChartJS.defaults.font.family = "'Kanit', sans-serif";
ChartJS.defaults.font.weight = "500";
ChartJS.defaults.color = "#64748B";

const DentistDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    totalPatients: 0,
    monthlyRevenue: 0,
    todaySchedule: [],
    upcomingSchedule: [],
    monthlyStats: [],
    topTreatments: [],
  });
  const [loading, setLoading] = useState(true);
  const [dentistInfo, setDentistInfo] = useState(null);

  useEffect(() => {
    if (user) {
      fetchDentistStats();
    }
  }, [user]);

  const fetchDentistStats = async () => {
    try {
      setLoading(true);

     หาข้อมูลทันตแพทย์จาก user.email
      const dentistsRes = await apiService.get("/api/dentist");
      const currentDentist = dentistsRes.data.find(
        (dentist) => dentist.contact?.email === user.email
      );

      if (!currentDentist) {
        console.error("ไม่พบข้อมูลทันตแพทย์");
        setLoading(false);
        return;
      }

      setDentistInfo(currentDentist);

     ดึงการนัดหมายทั้งหมดของทันตแพทย์คนนี้
      const appointmentsRes = await apiService.get("/api/appointments/all");
      const myAppointments = appointmentsRes.data.filter(
        (apt) => apt.dentistID === currentDentist._id
      );

     คำนวณสถิติ
      const today = new Date();
      const todayStart = new Date(today.setHours(0, 0, 0, 0));
      const todayEnd = new Date(today.setHours(23, 59, 59, 999));

      const todayAppointments = myAppointments.filter((apt) => {
        const aptDate = new Date(apt.dateTime);
        return aptDate >= todayStart && aptDate <= todayEnd;
      });

      const upcomingAppointments = myAppointments.filter((apt) => {
        const aptDate = new Date(apt.dateTime);
        return aptDate > todayEnd && apt.status === "อนุมัติแล้ว";
      });

      const completedAppointments = myAppointments.filter(
        (apt) => apt.status === "เคลียร์แล้ว"
      );

     ผู้ป่วยที่เคยรักษา (unique)
      const uniquePatients = [
        ...new Set(completedAppointments.map((apt) => apt.userID)),
      ];

     รายได้เดือนนี้
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();
      const monthlyRevenue = completedAppointments
        .filter((apt) => {
          const aptDate = new Date(apt.dateTime);
          return (
            aptDate.getMonth() === thisMonth &&
            aptDate.getFullYear() === thisYear
          );
        })
        .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

     สถิติรายเดือน (6 เดือนย้อนหลัง)
      const monthlyStats = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.getMonth();
        const year = date.getFullYear();

        const monthAppointments = myAppointments.filter((apt) => {
          const aptDate = new Date(apt.dateTime);
          return aptDate.getMonth() === month && aptDate.getFullYear() === year;
        });

        const monthRevenue = monthAppointments
          .filter((apt) => apt.status === "เคลียร์แล้ว")
          .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

        monthlyStats.push({
          month: date.toLocaleDateString("th-TH", { month: "short" }),
          appointments: monthAppointments.length,
          completed: monthAppointments.filter(
            (apt) => apt.status === "เคลียร์แล้ว"
          ).length,
          revenue: monthRevenue,
        });
      }

     รายการรักษายอดนิยม
      const treatmentCounts = {};
      completedAppointments.forEach((apt) => {
        const treatmentId = apt.treatmentID;
        treatmentCounts[treatmentId] = (treatmentCounts[treatmentId] || 0) + 1;
      });

      const treatmentsRes = await apiService.get("/api/treatment");
      const topTreatments = Object.entries(treatmentCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([treatmentId, count]) => {
          const treatment = treatmentsRes.data.find(
            (t) => t._id === treatmentId
          );
          return {
            name: treatment?.name || "ไม่ระบุ",
            count,
            revenue: completedAppointments
              .filter((apt) => apt.treatmentID === treatmentId)
              .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0),
          };
        });

      setStats({
        todayAppointments: todayAppointments.length,
        upcomingAppointments: upcomingAppointments.length,
        completedAppointments: completedAppointments.length,
        totalPatients: uniquePatients.length,
        monthlyRevenue,
        todaySchedule: todayAppointments.slice(0, 5),
        upcomingSchedule: upcomingAppointments.slice(0, 5),
        monthlyStats,
        topTreatments,
      });
    } catch (error) {
      console.error("Error fetching dentist stats:", error);
    } finally {
      setLoading(false);
    }
  };

 Chart data
  const monthlyRevenueData = {
    labels: stats.monthlyStats.map((stat) => stat.month),
    datasets: [
      {
        label: "รายได้ (บาท)",
        data: stats.monthlyStats.map((stat) => stat.revenue),
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const monthlyAppointmentsData = {
    labels: stats.monthlyStats.map((stat) => stat.month),
    datasets: [
      {
        label: "การนัดหมายทั้งหมด",
        data: stats.monthlyStats.map((stat) => stat.appointments),
        backgroundColor: "rgba(59, 130, 246, 0.8)",
      },
      {
        label: "เสร็จสิ้นแล้ว",
        data: stats.monthlyStats.map((stat) => stat.completed),
        backgroundColor: "rgba(34, 197, 94, 0.8)",
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-4">
          {dentistInfo?.photo && (
            <img
              src={dentistInfo.photo}
              alt={dentistInfo.name}
              className="w-16 h-16 rounded-full object-cover border-4 border-white"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold font-body mb-2">
              สวัสดี ทพ. {dentistInfo?.name || user?.name}
            </h1>
            <p className="text-green-200 font-body">
              ภาพรวมการทำงานและสถิติส่วนตัว
            </p>
          </div>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white space-y-8 px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Main Stats Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <AnimatedStatCard
              title="นัดหมายวันนี้"
              value={stats.todayAppointments}
              subtitle="การนัดหมายในวันนี้"
              icon={<BsCalendarCheck />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="นัดหมายที่จะมาถึง"
              value={stats.upcomingAppointments}
              subtitle="การนัดหมายในอนาคต"
              icon={<BsClockFill />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="เสร็จสิ้นแล้ว"
              value={stats.completedAppointments}
              subtitle="การรักษาที่เสร็จสิ้น"
              icon={<BsCheckCircleFill />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="ผู้ป่วยทั้งหมด"
              value={stats.totalPatients}
              subtitle="ผู้ป่วยที่เคยรักษา"
              icon={<BsPeopleFill />}
              colorTheme="purple"
            />
          </div>

          {/* Revenue Card */}
          <div className="grid grid-cols-1 md:grid-cols-1">
            <AnimatedStatCard
              title="รายได้เดือนนี้"
              value={stats.monthlyRevenue}
              subtitle="รายได้จากการรักษาเดือนปัจจุบัน"
              icon={<BsCashStack />}
              colorTheme="green"
              className="text-center"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Monthly Revenue Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                <BsGraphUp className="mr-3 text-green-600" />
                รายได้รายเดือน
              </h3>
              <Line
                data={monthlyRevenueData}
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
                      ticks: {
                        callback: function (value) {
                          return "฿" + value.toLocaleString();
                        },
                      },
                    },
                  },
                }}
              />
            </div>

            {/* Monthly Appointments Bar Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                <BsBarChart className="mr-3 text-blue-600" />
                การนัดหมายรายเดือน
              </h3>
              <Bar
                data={monthlyAppointmentsData}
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
          </div>

          {/* Today's Schedule & Top Treatments */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Today's Schedule */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                <BsCalendar2Week className="mr-3 text-indigo-600" />
                ตารางงานวันนี้
              </h3>
              {stats.todaySchedule.length > 0 ? (
                <div className="space-y-4">
                  {stats.todaySchedule.map((appointment, index) => (
                    <div
                      key={appointment._id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <div className="font-semibold text-gray-800 font-body">
                          {new Date(appointment.dateTime).toLocaleTimeString(
                            "th-TH",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}{" "}
                          น.
                        </div>
                        <div className="text-sm text-gray-600 font-body">
                          ห้อง {appointment.room}
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            appointment.status === "เคลียร์แล้ว"
                              ? "bg-green-100 text-green-800"
                              : appointment.status === "อนุมัติแล้ว"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BsCalendar2Week className="mx-auto text-4xl mb-4" />
                  <p className="font-body">ไม่มีนัดหมายในวันนี้</p>
                </div>
              )}
            </div>

            {/* Top Treatments */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                <BsTrophy className="mr-3 text-amber-500" />
                รายการรักษายอดนิยม
              </h3>
              {stats.topTreatments.length > 0 ? (
                <div className="space-y-4">
                  {stats.topTreatments.map((treatment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 font-body">
                            {treatment.name}
                          </div>
                          <div className="text-sm text-gray-600 font-body">
                            {treatment.count} ครั้ง
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600 font-body">
                          ฿{treatment.revenue.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <PiToothBold className="mx-auto text-4xl mb-4" />
                  <p className="font-body">ยังไม่มีข้อมูลการรักษา</p>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
              <BsClockFill className="mr-3 text-orange-600" />
              การนัดหมายที่จะมาถึง
            </h3>
            {stats.upcomingSchedule.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                        วันที่
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                        เวลา
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                        ห้อง
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                        สถานะ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.upcomingSchedule.map((appointment, index) => (
                      <tr
                        key={appointment._id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-3 px-4 font-body">
                          {new Date(appointment.dateTime).toLocaleDateString(
                            "th-TH"
                          )}
                        </td>
                        <td className="py-3 px-4 font-body">
                          {new Date(appointment.dateTime).toLocaleTimeString(
                            "th-TH",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}{" "}
                          น.
                        </td>
                        <td className="py-3 px-4 font-body">
                          {appointment.room}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            {appointment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <BsClockFill className="mx-auto text-4xl mb-4" />
                <p className="font-body">ไม่มีการนัดหมายที่จะมาถึง</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DentistDashboard;
