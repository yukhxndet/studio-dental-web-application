// utils/patientUtils.js
import apiService from "../api";

// ✅ ฟังก์ชันคำนวณอายุ
export const calculateAge = (birthDay) => {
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

// ✅ ฟังก์ชัน format วันที่เป็นภาษาไทย
export const formatThaiDate = (dateString) => {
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

// ✅ ฟังก์ชัน status badge
export const getStatusBadge = (status) => {
  const statusConfig = {
    อนุมัติแล้ว: "bg-green-100 text-green-800",
    กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
    ยกเลิก: "bg-red-100 text-red-800",
    เคลียร์แล้ว: "bg-blue-100 text-blue-800",
    หมดอายุ: "bg-gray-100 text-gray-800",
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

// ✅ ฟังก์ชันดึงข้อมูลผู้ป่วยพร้อมสถิติ
export const fetchPatientDetail = async (patientId, appointments) => {
  try {
    const response = await apiService.get(`/api/user/${patientId}`);
    const patientDetail = response.data;

   ดึงเฉพาะการนัดหมายของผู้ป่วยนี้ (exclude 'ยกเลิก')
    const allPatientAppointments = appointments.filter(
      (app) => app.userID === patientId && app.status !== "ยกเลิก"
    );

   คำนวณสถิติ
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

    return {
      ...patientDetail,
      appointments: allPatientAppointments,
      totalAppointments,
      upcomingAppointments,
      latestAppointmentDate,
    };
  } catch (error) {
    console.error("Error fetching patient detail:", error);
    throw error;
  }
};
