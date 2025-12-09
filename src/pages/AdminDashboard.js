import React, { useState, useEffect } from "react";
import apiService from "../api";
import AnimatedStatCard from "../components/AnimatedStatCard";
import {
  BsFillPersonFill,
  BsClipboardData,
  BsGraphUp,
  BsCalendarCheck,
  BsCashStack,
  BsPeopleFill,
  BsHospital,
  BsCheckCircleFill,
  BsExclamationTriangleFill,
  BsClockFill,
  BsXCircleFill,
} from "react-icons/bs";
import { PiToothBold } from "react-icons/pi";
import { FaUserDoctor } from "react-icons/fa6";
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

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDentists: 0,
    totalStaff: 0,
    totalTreatments: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    appointmentsByStatus: {},
    recentAppointments: [],
    topTreatments: [],
    monthlyStats: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);

      const [
        patientsRes,
        dentistsRes,
        staffRes,
        treatmentsRes,
        appointmentsRes,
        treatmentStatsRes,
      ] = await Promise.all([
        apiService.get("/api/users/status/0"),ผู้ป่วย
        apiService.get("/api/dentist"),ทันตแพทย์
        apiService.get("/api/staff"),เจ้าหน้าที่
        apiService.get("/api/treatment"),รายการรักษา
        apiService.get("/api/appointments/all"),การนัดหมายทั้งหมด
        apiService.get("/api/treatment/stats/overview"),สถิติรายการรักษา
      ]);

      const appointments = appointmentsRes.data;

     คำนวณสถิติการนัดหมายตามสถานะ
      const appointmentsByStatus = appointments.reduce((acc, apt) => {
        acc[apt.status] = (acc[apt.status] || 0) + 1;
        return acc;
      }, {});

     คำนวณรายได้รวม
      const totalRevenue = appointments
        .filter((apt) => apt.status === "เคลียร์แล้ว")
        .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

     คำนวณรายได้เดือนนี้
      const thisMonth = new Date().getMonth();
      const thisYear = new Date().getFullYear();
      const monthlyRevenue = appointments
        .filter((apt) => {
          const aptDate = new Date(apt.dateTime);
          return (
            apt.status === "เคลียร์แล้ว" &&
            aptDate.getMonth() === thisMonth &&
            aptDate.getFullYear() === thisYear
          );
        })
        .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

     การนัดหมายล่าสุด 5 รายการ
      const recentAppointments = appointments
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

     สถิติรายเดือน (6 เดือนย้อนหลัง)
      const monthlyStats = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.getMonth();
        const year = date.getFullYear();

        const monthAppointments = appointments.filter((apt) => {
          const aptDate = new Date(apt.dateTime);
          return aptDate.getMonth() === month && aptDate.getFullYear() === year;
        });

        const monthRevenue = monthAppointments
          .filter((apt) => apt.status === "เคลียร์แล้ว")
          .reduce((sum, apt) => sum + (apt.totalPrice || 0), 0);

        monthlyStats.push({
          month: date.toLocaleDateString("th-TH", { month: "short" }),
          appointments: monthAppointments.length,
          revenue: monthRevenue,
          completed: monthAppointments.filter(
            (apt) => apt.status === "เคลียร์แล้ว"
          ).length,
        });
      }

      setStats({
        totalPatients: patientsRes.data.length,
        totalDentists: dentistsRes.data.length,
        totalStaff: staffRes.data.length,
        totalTreatments: treatmentsRes.data.length,
        totalAppointments: appointments.length,
        totalRevenue,
        monthlyRevenue,
        appointmentsByStatus,
        recentAppointments,
        monthlyStats,
        treatmentStats: treatmentStatsRes.data,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
    } finally {
      setLoading(false);
    }
  };

 Chart data และ options
  const monthlyRevenueData = {
    labels: stats.monthlyStats.map((stat) => stat.month),
    datasets: [
      {
        label: "รายได้ (บาท)",
        data: stats.monthlyStats.map((stat) => stat.revenue),
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const appointmentStatusData = {
    labels: ["อนุมัติแล้ว", "เคลียร์แล้ว", "กำลังพิจารณา", "ยกเลิก", "หมดอายุ"],
    datasets: [
      {
        data: [
          stats.appointmentsByStatus["อนุมัติแล้ว"] || 0,
          stats.appointmentsByStatus["เคลียร์แล้ว"] || 0,
          stats.appointmentsByStatus["กำลังพิจารณา"] || 0,
          stats.appointmentsByStatus["ยกเลิก"] || 0,
          stats.appointmentsByStatus["หมดอายุ"] || 0,
        ],
        backgroundColor: [
          "#10B981",
          "#3B82F6",
          "#F59E0B",
          "#EF4444",
          "#6B7280",
        ],
      },
    ],
  };

  const monthlyAppointmentsData = {
    labels: stats.monthlyStats.map((stat) => stat.month),
    datasets: [
      {
        label: "การนัดหมายทั้งหมด",
        data: stats.monthlyStats.map((stat) => stat.appointments),
        backgroundColor: "rgba(139, 92, 246, 0.8)",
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
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold font-body mb-2">
          ภาพรวมระบบ - ผู้ดูแลระบบ
        </h1>
        <p className="text-blue-200 font-body">
          สรุปข้อมูลทั้งหมดของระบบจัดการคลินิกทันตกรรม
        </p>
      </div>
      <div className="mt-2 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white space-y-8 px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Header */}

          {/* Main Stats Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <AnimatedStatCard
              title="ผู้ป่วยทั้งหมด"
              value={stats.totalPatients}
              subtitle="ผู้ป่วยในระบบ"
              icon={<BsFillPersonFill />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="ทันตแพทย์"
              value={stats.totalDentists}
              subtitle="ทันตแพทย์ทั้งหมด"
              icon={<FaUserDoctor />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="เจ้าหน้าที่"
              value={stats.totalStaff}
              subtitle="เจ้าหน้าที่ทั้งหมด"
              icon={<BsPeopleFill />}
              colorTheme="purple"
            />
            <AnimatedStatCard
              title="รายการรักษา"
              value={stats.totalTreatments}
              subtitle="รายการรักษาทั้งหมด"
              icon={<PiToothBold />}
              colorTheme="orange"
            />
          </div>

          {/* Revenue & Appointments Stats */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <AnimatedStatCard
              title="รายได้รวม"
              value={stats.totalRevenue}
              subtitle="รายได้ทั้งหมด"
              icon={<BsCashStack />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="รายได้เดือนนี้"
              value={stats.monthlyRevenue}
              subtitle="รายได้เดือนปัจจุบัน"
              icon={<BsGraphUp />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="การนัดหมายทั้งหมด"
              value={stats.totalAppointments}
              subtitle="การนัดหมายทั้งหมด"
              icon={<BsCalendarCheck />}
              colorTheme="purple"
            />
            <AnimatedStatCard
              title="เสร็จสิ้นแล้ว"
              value={stats.appointmentsByStatus["เคลียร์แล้ว"] || 0}
              subtitle="การนัดหมายที่เสร็จสิ้น"
              icon={<BsCheckCircleFill />}
              colorTheme="green"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Monthly Revenue Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body">
                📈 รายได้รายเดือน (6 เดือนย้อนหลัง)
              </h3>
              <Line
                data={monthlyRevenueData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: "top",
                    },
                    title: {
                      display: false,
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

            {/* Appointment Status Pie Chart */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body">
                📊 สถานะการนัดหมาย
              </h3>
              <div className="h-80 flex items-center justify-center">
                <Doughnut
                  data={appointmentStatusData}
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

          {/* Monthly Appointments Bar Chart */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6 font-body">
              📅 การนัดหมายรายเดือน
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

          {/* Recent Appointments */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6 font-body">
              🕒 การนัดหมายล่าสุด
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                      วันที่สร้าง
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                      วันที่นัด
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                      สถานะ
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 font-body">
                      ราคา
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentAppointments.map((appointment, index) => (
                    <tr
                      key={appointment._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="py-3 px-4 font-body">
                        {new Date(appointment.createdAt).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </td>
                      <td className="py-3 px-4 font-body">
                        {new Date(appointment.dateTime).toLocaleDateString(
                          "th-TH",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            appointment.status === "เคลียร์แล้ว"
                              ? "bg-green-100 text-green-800"
                              : appointment.status === "อนุมัติแล้ว"
                              ? "bg-blue-100 text-blue-800"
                              : appointment.status === "กำลังพิจารณา"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-green-600 font-body">
                        ฿{appointment.totalPrice?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>✅ 2. เพิ่ม Fragment ปิดที่นี่
  );
};

export default AdminDashboard;
