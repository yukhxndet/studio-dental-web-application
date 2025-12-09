import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import useAuth from "../hooks/useAuth";✅ 1. Import useAuth hook

import apiService from "../api";
import {
  BsFillPersonFill,
  BsClock,
  BsExclamationCircleFill,
  BsCheckCircle,
  BsStopwatch,
  BsActivity,
  BsExclamationTriangle,
  BsCheckLg,
  BsClockHistory,
  BsPhone,
  BsHospital,
  BsCalendar,
  BsX,
  BsPerson,
  BsHeart,
  BsFileText,
  BsArchive,
  BsArrowDown,
  BsArrowUp,
} from "react-icons/bs";
import AnimatedStatCard from "../components/AnimatedStatCard";
import { toast, ToastContainer } from "react-toastify";
import { CSSTransition, TransitionGroup } from "react-transition-group";
// เพิ่มในส่วนต้นของไฟล์ Queue.js (หลัง imports)

// ใน Queue.js (วางไว้นอก Queue component)

const ClearedQueueCard = ({
  appointment,
  userDetail,
  treatmentName,
  onCardClick,
}) => {
  if (!userDetail) return null;

  return (
    <div
      className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-all duration-200 cursor-pointer"
      onClick={() => onCardClick(appointment, userDetail, treatmentName, "")}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className="text-lg font-bold text-gray-500 font-body min-w-[80px]">
            {new Date(appointment.actualEndTime).toLocaleTimeString("th-TH", {
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            น.
          </div>
          <img
            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
            src={userDetail.profilePic}
            alt={userDetail.name}
          />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-800 font-body truncate">
              {userDetail.name}
            </div>
            <div className="text-sm text-gray-600 flex items-center gap-3 flex-wrap">
              <span>{treatmentName}</span>
              <span>•</span>
              <span>ห้อง {appointment.room}</span>
            </div>
          </div>
        </div>
        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium flex items-center ml-4">
          เคลียร์แล้ว
        </div>
      </div>
    </div>
  );
};

const ClearedQueue = ({
  appointments,
  userDetails,
  getTreatmentName,
  onCardClick,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-inner p-6 mt-4 border border-gray-200">
      <TransitionGroup className="space-y-3">
        {appointments.map((appointment) => (
          <CSSTransition
            key={appointment._id}
            timeout={500}
            classNames="queue-item-waiting"
          >
            <ClearedQueueCard
              appointment={appointment}
              userDetail={userDetails[appointment.userID]}
              treatmentName={getTreatmentName(appointment.treatmentID)}
              onCardClick={onCardClick}
            />
          </CSSTransition>
        ))}
      </TransitionGroup>
    </div>
  );
};

// ✅ เพิ่ม Component สำหรับ Modal ใส่ราคาขั้นสุดท้าย
const FinalPriceModal = ({
  isOpen,
  onClose,
  appointment,
  treatmentName,
  userName,
  onSubmit,
}) => {
  const [finalPrice, setFinalPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [treatment, setTreatment] = useState(null);

  useEffect(() => {
    if (isOpen && appointment) {
     ✅ แก้ไข: ตรวจสอบ treatmentID ก่อนเรียก API
      const fetchTreatment = async () => {
        try {
         ✅ ตรวจสอบว่า treatmentID เป็น string หรือ object
          let treatmentId = appointment.treatmentID;

          if (typeof treatmentId === "object" && treatmentId._id) {
            treatmentId = treatmentId._id;
          }

          if (!treatmentId || typeof treatmentId !== "string") {
            console.error("Invalid treatmentID:", treatmentId);
            return;
          }

          const response = await apiService.get(
            `/api/treatment/${treatmentId}`
          );
          setTreatment(response.data);
        } catch (error) {
          console.error("Error fetching treatment:", error);
        }
      };

      fetchTreatment();

     ✅ แก้ไข: ตั้งค่าเริ่มต้นจาก totalPrice แทน estimatedPrice
      setFinalPrice(appointment.totalPrice?.toString() || "");
      setNotes("");
    }
  }, [isOpen, appointment]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!finalPrice || isNaN(finalPrice)) {
      toast.error("กรุณาใส่ราคาที่ถูกต้อง");
      return;
    }

    const price = parseFloat(finalPrice);

   ตรวจสอบช่วงราคาถ้าเป็น range price
    if (treatment && treatment.priceType === "range") {
      if (price < treatment.price || price > treatment.maxPrice) {
        toast.error(
          `ราคาต้องอยู่ระหว่าง ${treatment.price.toLocaleString()} - ${treatment.maxPrice.toLocaleString()} บาท`
        );
        return;
      }
    }

    setLoading(true);
    try {
      await onSubmit({
        appointmentId: appointment._id,
        finalPrice: price,
        notes: notes.trim(),
      });
      onClose();
    } catch (error) {
      console.error("Error submitting final price:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
        {/* ✅ Header เปลี่ยนเป็นสีฟ้า */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold font-body">
                ใส่ราคาขั้นสุดท้าย
              </h3>
              <p className="text-blue-200 text-sm font-body mt-1">
                {treatmentName} - {userName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all"
            >
              <BsX className="text-xl" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Price Range Info */}
            {treatment && treatment.priceType === "range" && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center text-blue-700 mb-2">
                  <BsHeart className="mr-2" />
                  <span className="font-semibold font-body">ช่วงราคา</span>
                </div>
                <p className="text-blue-600 font-body text-sm">
                  {treatment.price.toLocaleString()} -{" "}
                  {treatment.maxPrice.toLocaleString()} บาท
                </p>
              </div>
            )}

            {/* Current Price Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div className="flex items-center text-gray-700 mb-2">
                <BsFileText className="mr-2" />
                <span className="font-semibold font-body">ราคาปัจจุบัน</span>
              </div>
              <p className="text-gray-600 font-body">
                {appointment.totalPrice?.toLocaleString()} บาท
              </p>
            </div>

            {/* Final Price Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                ราคาขั้นสุดท้าย *
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(e.target.value)}
                  placeholder="ใส่ราคาขั้นสุดท้าย"
                  className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body text-lg"
                  required
                  min="0"
                  step="0.01"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-body">
                  บาท
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                หมายเหตุ (ถ้ามี)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เหตุผลในการกำหนดราคา หรือหมายเหตุเพิ่มเติม"
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body resize-none"
              />
            </div>

            {/* ✅ Buttons เปลี่ยนเป็นสีฟ้า */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-body font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={loading || !finalPrice}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    กำลังบันทึก...
                  </>
                ) : (
                  <>เคลียร์</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// ✅ เพิ่ม Component สำหรับแสดงประวัติดีเลย์
const DelayHistoryModal = ({ isOpen, onClose }) => {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],7 วันย้อนหลัง
    endDate: new Date().toISOString().split("T")[0],
  });
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [stats, setStats] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchHistoryData();
    }
  }, [isOpen, selectedDateRange, selectedRoom]);

  const fetchHistoryData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: selectedDateRange.startDate,
        endDate: selectedDateRange.endDate,
        limit: "50",
      });

      if (selectedRoom !== "all") {
        params.append("room", selectedRoom);
      }

      const response = await apiService.get(`/api/delay/history?${params}`);
      setHistoryData(response.data.data);
      setStats(response.data.stats);

     สร้างรายการห้องที่มีข้อมูล
      const rooms = [
        ...new Set(response.data.data.map((record) => record.room)),
      ].sort();
      setAvailableRooms(rooms);
    } catch (error) {
      console.error("Error fetching delay history:", error);
      toast.error("ไม่สามารถดึงข้อมูลประวัติดีเลย์ได้");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (minutes) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} นาที`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours} ชม. ${remainingMinutes} นาที`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-6 flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold font-body">ประวัติการดีเลย์</h3>
            <p className="text-blue-200 text-sm font-body mt-1">
              ข้อมูลย้อนหลัง{" "}
              {Math.round(
                (new Date(selectedDateRange.endDate) -
                  new Date(selectedDateRange.startDate)) /
                  (1000 * 60 * 60 * 24)
              )}{" "}
              วัน
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all"
          >
            <BsX className="text-2xl" />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 bg-gray-50 border-b">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                วันที่เริ่มต้น
              </label>
              <input
                type="date"
                value={selectedDateRange.startDate}
                onChange={(e) =>
                  setSelectedDateRange((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-body"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                วันที่สิ้นสุด
              </label>
              <input
                type="date"
                value={selectedDateRange.endDate}
                onChange={(e) =>
                  setSelectedDateRange((prev) => ({
                    ...prev,
                    endDate: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-body"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-body">
                ห้อง
              </label>
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-body"
              >
                <option value="all">ทุกห้อง</option>
                {availableRooms.map((room) => (
                  <option key={room} value={room}>
                    ห้อง {room}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        {stats && (
          <div className="p-6 bg-gradient-to-r from-gray-50 to-blue-50">
            <h4 className="text-lg font-bold text-gray-800 mb-4 font-body">
              สถิติรวม
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.totalDays}
                </div>
                <div className="text-sm text-gray-600 font-body">
                  วันที่มีข้อมูล
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-green-600">
                  {stats.totalAppointments}
                </div>
                <div className="text-sm text-gray-600 font-body">
                  การนัดหมายทั้งหมด
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-red-600">
                  {formatTime(stats.totalDelayMinutes)}
                </div>
                <div className="text-sm text-gray-600 font-body">ดีเลย์รวม</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {formatTime(stats.averageDelayPerDay)}
                </div>
                <div className="text-sm text-gray-600 font-body">
                  เฉลี่ยต่อวัน
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History Data */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-500 font-body">
                กำลังโหลดข้อมูล...
              </span>
            </div>
          ) : historyData.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2 font-body">
                ไม่มีข้อมูลดีเลย์
              </h3>
              <p className="text-gray-500 font-body">
                ไม่พบข้อมูลดีเลย์ในช่วงวันที่ที่เลือก
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {historyData.map((record, index) => (
                <div
                  key={`${record.date}-${record.room}`}
                  className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h5 className="text-lg font-bold text-gray-800 font-body">
                        {formatDate(record.date)} - ห้อง {record.room}
                      </h5>
                      <p className="text-sm text-gray-600 font-body">
                        {record.roomSummary?.totalAppointments || 0} การนัดหมาย
                      </p>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-2xl font-bold ${
                          (record.roomSummary?.totalDelay || 0) > 10
                            ? "text-red-600"
                            : (record.roomSummary?.totalDelay || 0) > 5
                            ? "text-orange-600"
                            : "text-green-600"
                        }`}
                      >
                        {(record.roomSummary?.totalDelay || 0) > 0
                          ? `+${Math.round(
                              record.roomSummary?.totalDelay || 0
                            )}`
                          : "0"}{" "}
                        นาที
                      </div>
                      <div className="text-xs text-gray-500 font-body">
                        เฉลี่ย{" "}
                        {Math.round(record.roomSummary?.averageDelay || 0)}{" "}
                        นาที/ราย
                      </div>
                    </div>
                  </div>

                  {/* รายละเอียดแต่ละการนัดหมาย */}

                  {record.appointments && record.appointments.length > 0 && (
                    <div className="border-t pt-4">
                      <h6 className="text-sm font-semibold text-gray-700 mb-3 font-body">
                        รายละเอียดการนัดหมาย
                      </h6>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {record.appointments
                          .slice(0, 4)
                          .map((apt, aptIndex) => (
                            <div
                              key={aptIndex}
                              className="bg-gray-50 p-3 rounded-lg"
                            >
                              <div className="flex justify-between items-center">
                                <div className="text-sm">
                                  <div className="font-medium text-gray-800 font-body">
                                    {apt.appointmentId?.userID?.name ||
                                      "ไม่ระบุชื่อ"}
                                  </div>
                                  <div className="text-gray-600 font-body">
                                    {apt.appointmentId?.treatmentID?.name ||
                                      "ไม่ระบุการรักษา"}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div
                                    className={`text-sm font-bold ${
                                     ✅ แก้ไข: เช็คจาก totalDelay และแสดงสีที่ถูกต้อง
                                      (apt.totalDelay || 0) > 0
                                        ? "text-red-600"
                                        : (apt.totalDelay || 0) < 0
                                        ? "text-green-600"
                                        : "text-green-600"
                                    }`}
                                  >
                                    {/* ✅ แก้ไข: แสดงค่าลบด้วย */}
                                    {Math.round(apt.totalDelay || 0)} นาที
                                  </div>
                                  <div className="text-xs text-gray-500 font-body">
                                    {apt.scheduledTime
                                      ? new Date(
                                          apt.scheduledTime
                                        ).toLocaleTimeString("th-TH", {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })
                                      : ""}{" "}
                                    น.
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        {record.appointments.length > 4 && (
                          <div className="bg-gray-100 p-3 rounded-lg flex items-center justify-center">
                            <span className="text-gray-600 font-body text-sm">
                              และอีก {record.appointments.length - 4} รายการ
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 flex justify-end border-t">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-body"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
const statusConfig = {
  ถึงคิวแล้ว: {
    bg: "#fee2e2",
    color: "#dc2626",
    icon: BsExclamationCircleFill,
    label: "ถึงคิวแล้ว",
    blinking: true,
    actions: (id, fn) => (
      <>
        <button
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-body mr-2"
          onClick={() => fn(id, "ยกเลิก")}
        >
          ยกเลิก
        </button>
        <button
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-body"
          onClick={() => fn(id, "ผู้ป่วยมาถึงแล้ว")}
        >
          มาถึงแล้ว
        </button>
      </>
    ),
  },

  ผู้ป่วยมาถึงแล้ว: {
    bg: "#fef3c7",
    color: "#d97706",
    icon: BsStopwatch,
    label: "รอเริ่มรักษา",
    actions: (id, fn) => (
      <div className="text-center">
        <div className="text-sm text-amber-600 font-body mb-2">
          รอการรักษาก่อนหน้าเสร็จสิ้น
        </div>
        <button
          className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors font-body text-sm"
          onClick={() => fn(id, "กำลังรักษา")}
        >
          เริ่มรักษาด่วน
        </button>
      </div>
    ),
  },

  กำลังรักษา: {
    bg: "#dbeafe",
    color: "#2563eb",
    icon: BsClock,
    label: "กำลังรักษา",
    actions: (id, fn) => (
      <button
        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors font-body"
        onClick={() => fn(id, "รักษาเสร็จแล้ว")}
      >
        เสร็จสิ้น
      </button>
    ),
  },

  รักษาเสร็จแล้ว: {
    bg: "#dcfce7",
    color: "#16a34a",
    icon: BsCheckCircle,
    label: "รักษาเสร็จแล้ว",
    actions: (id, fn, appointment, treatmentName, userName) => (
      <button
        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-body"
        onClick={() => fn(id, appointment, treatmentName, userName)}
      >
        เคลียร์
      </button>
    ),
  },
};

// ✅ AppointmentDetailModal Component
const AppointmentDetailModal = ({
  appointment,
  userDetail,
  isOpen,
  onClose,
  treatmentName,
  dentists,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const dentistName = useMemo(() => {
    if (!appointment || !dentists || dentists.length === 0) {
      return "ไม่ระบุ";
    }

    let dentistId = appointment.dentistID;
   กรณี dentistID เป็น object (populated)
    if (typeof dentistId === "object" && dentistId?._id) {
      dentistId = dentistId._id;
    }

    const dentist = dentists.find((d) => d._id === dentistId);
    return dentist?.name || "ไม่ระบุ";
  }, [appointment, dentists]);จะคำนวณใหม่เมื่อ appointment หรือ dentists เปลี่ยน

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setIsModalVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsModalVisible(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!isOpen) {
    return null;
  }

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
        className={`bg-white scrollbar-hide rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transition-all duration-300 ease-out
              ${
                isModalVisible
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0 pointer-events-none"
              }`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-6 flex justify-between items-center rounded-t-3xl">
          <div className="flex items-center">
            <div className="bg-white bg-opacity-20 p-3 rounded-xl mr-4">
              <BsCalendar className="text-2xl" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-body">
                รายละเอียดการนัดหมาย
              </h3>
              <p className="text-blue-200 text-sm font-body">
                ID: {appointment._id}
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
        <div className="p-6 space-y-6">
          {/* Patient Info */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
            <div className="flex items-center mb-4">
              <div className="bg-blue-500 p-3 rounded-xl mr-4">
                <BsPerson className="text-white text-xl" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 font-body">
                ข้อมูลผู้ป่วย
              </h4>
            </div>

            <div className="flex items-center space-x-4">
              <img
                src={userDetail?.profilePic || "/images/defaultProfilePic.png"}
                alt={userDetail?.name}
                className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
              />
              <div className="flex-1">
                <h5 className="text-xl font-bold text-gray-800 font-body">
                  {userDetail?.name || "ไม่ระบุ"}
                </h5>
                <div className="flex items-center text-gray-600 mt-1">
                  <BsPhone className="mr-2" />
                  <span className="font-body">
                    {userDetail?.tel || "ไม่ระบุ"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
            <div className="flex items-center mb-4">
              <div className="bg-green-500 p-3 rounded-xl mr-4">
                <BsHeart className="text-white text-xl" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 font-body">
                รายละเอียดการรักษา
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">
                  รายการรักษา
                </p>
                <p className="text-lg font-semibold text-gray-800 font-body">
                  {treatmentName || "ไม่ระบุ"}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">
                  ทันตแพทย์
                </p>
                <p className="text-lg font-semibold text-gray-800 font-body">
                  {dentistName || "ไม่ระบุ"}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">ห้อง</p>
                <p className="text-lg font-semibold text-gray-800 font-body">
                  {appointment.room}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">
                  ระยะเวลารักษา
                </p>
                <p className="text-lg font-semibold text-gray-800 font-body">
                  {appointment.duration} นาที
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">ราคา</p>
                <p className="text-lg font-semibold text-green-600 font-body">
                  ฿{appointment.totalPrice?.toLocaleString()}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">สถานะ</p>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium font-body ${
                    appointment.status === "ถึงคิวแล้ว"
                      ? "bg-red-100 text-red-800"
                      : appointment.status === "ผู้ป่วยมาถึงแล้ว"
                      ? "bg-yellow-100 text-yellow-800"
                      : appointment.status === "เคลียร์แล้ว"
                      ? "bg-blue-100 text-blue-800"
                      : appointment.status === "กำลังรักษา"
                      ? "bg-blue-100 text-blue-800"
                      : appointment.status === "รักษาเสร็จแล้ว"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {appointment.status}
                </span>
              </div>
            </div>
          </div>

          {/* Time Information */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200">
            <div className="flex items-center mb-4">
              <div className="bg-purple-500 p-3 rounded-xl mr-4">
                <BsClock className="text-white text-xl" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 font-body">
                ข้อมูลเวลา
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              {appointment.patientArrivalTime && (
                <div className="bg-white p-4 rounded-xl shadow-sm">
                  <p className="text-sm text-gray-500 font-body mb-1">
                    เวลามาถึง
                  </p>
                  <p className="text-lg font-semibold text-blue-600 font-body">
                    {formatTime(appointment.patientArrivalTime)} น.
                  </p>
                </div>
              )}

              {appointment.actualStartTime && (
                <div className="bg-white p-4 rounded-xl shadow-sm">
                  <p className="text-sm text-gray-500 font-body mb-1">
                    เวลาเริ่มรักษา
                  </p>
                  <p className="text-lg font-semibold text-green-600 font-body">
                    {formatTime(appointment.actualStartTime)} น.
                  </p>
                </div>
              )}

              {appointment.actualEndTime && (
                <div className="bg-white p-4 rounded-xl shadow-sm">
                  <p className="text-sm text-gray-500 font-body mb-1">
                    เวลาเสร็จสิ้น
                  </p>
                  <p className="text-lg font-semibold text-purple-600 font-body">
                    {formatTime(appointment.actualEndTime)} น.
                  </p>
                </div>
              )}

              {appointment.arrivalDelayMinutes !== null &&
                appointment.arrivalDelayMinutes !== undefined && (
                  <div className="bg-white p-4 rounded-xl shadow-sm">
                    <p className="text-sm text-gray-500 font-body mb-1">
                      ความล่าช้า
                    </p>
                    <p
                      className={`text-lg font-semibold font-body ${
                        appointment.arrivalDelayMinutes <= 5
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {appointment.arrivalDelayMinutes > 0 ? "+" : ""}
                      {appointment.arrivalDelayMinutes} นาที
                    </p>
                  </div>
                )}
            </div>
          </div>

          {/* System Info */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
            <div className="flex items-center mb-4">
              <div className="bg-gray-500 p-3 rounded-xl mr-4">
                <BsFileText className="text-white text-xl" />
              </div>
              <h4 className="text-xl font-bold text-gray-800 font-body">
                ข้อมูลระบบ
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">
                  วันที่สร้าง
                </p>
                <p className="text-sm font-semibold text-gray-800 font-body">
                  {formatDate(appointment.createdAt)}
                </p>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm">
                <p className="text-sm text-gray-500 font-body mb-1">
                  อัปเดตล่าสุด
                </p>
                <p className="text-sm font-semibold text-gray-800 font-body">
                  {formatDate(appointment.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 flex justify-end rounded-b-3xl border-t border-gray-200">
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

const ActiveQueueSkeleton = () => (
  <div className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden p-6 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="w-16 h-16 rounded-full bg-gray-200"></div>
        <div className="flex-1 space-y-3">
          <div className="h-5 w-48 bg-gray-300 rounded"></div>
          <div className="h-4 w-64 bg-gray-200 rounded"></div>
          <div className="h-4 w-56 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="h-10 w-24 bg-gray-200 rounded-lg"></div>
    </div>
  </div>
);

const WaitingQueueSkeleton = () => (
  <div className="bg-gray-100 rounded-xl p-4 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="w-[80px] h-8 bg-gray-300 rounded-md"></div>
        <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
        <div>
          <div className="h-5 w-32 bg-gray-300 rounded"></div>
          <div className="h-4 w-48 bg-gray-200 rounded mt-2"></div>
        </div>
      </div>
      <div className="h-7 w-24 bg-gray-300 rounded-full"></div>
    </div>
  </div>
);

const renderQueueCard = (
  appointment,
  userDetail,
  handleUpdateStatus,
  onCardClick,
  treatmentName,
  dentistName,
  handleFinalPriceClick✅ เพิ่มพารามิเตอร์นี้
) => {
  if (!userDetail || !statusConfig[appointment.status]) return null;

  const config = statusConfig[appointment.status];
  const IconComponent = config.icon;

  const getArrivalTime = () => {
    if (
      appointment.actualStartTime &&
      ["ผู้ป่วยมาถึงแล้ว", "กำลังรักษา", "รักษาเสร็จแล้ว"].includes(
        appointment.status
      )
    ) {
      return `เริ่มรักษา: ${new Date(
        appointment.actualStartTime
      ).toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      })} น.`;
    }
    if (
      appointment.patientArrivalTime &&
      ["ผู้ป่วยมาถึงแล้ว", "กำลังรักษา", "รักษาเสร็จแล้ว"].includes(
        appointment.status
      )
    ) {
      return `มาถึง: ${new Date(
        appointment.patientArrivalTime
      ).toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      })} น.`;
    }
    return null;
  };

  return (
    <div
      key={appointment._id}
      className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border border-gray-100 overflow-hidden cursor-pointer"
      onClick={() => onCardClick(appointment, userDetail, treatmentName)}
    >
      <div className="h-1" style={{ backgroundColor: config.color }}></div>

      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative">
              <img
                className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-lg"
                src={userDetail.profilePic}
                alt={userDetail.name}
              />
              <div
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center"
                style={{ backgroundColor: config.bg }}
              >
                <IconComponent size={10} color={config.color} />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h3 className="font-bold text-gray-900 font-body text-lg truncate">
                  {userDetail.name}
                </h3>
                <div
                  style={{ backgroundColor: config.bg, color: config.color }}
                  className={`flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    config.blinking ? "animate-pulse" : ""
                  }`}
                >
                  <IconComponent size={12} className="mr-1" />
                  {config.label}
                </div>
              </div>

              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center">
                    <BsHeart className="mr-1 text-red-500" size={14} />
                    <span>{treatmentName || "ไม่ระบุ"}</span>
                  </div>
                  <div className="flex items-center">
                    <BsHospital className="mr-1 text-blue-500" size={14} />
                    <span>ห้อง {appointment.room}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center">
                    <BsPhone className="mr-1 text-green-500" size={14} />
                    <span>{userDetail.tel}</span>
                  </div>
                  <div className="flex items-center">
                    <BsClock className="mr-1 text-orange-500" size={14} />
                    <span>
                      นัด:{" "}
                      {new Date(appointment.dateTime).toLocaleTimeString(
                        "th-TH",
                        { hour: "2-digit", minute: "2-digit" }
                      )}{" "}
                      น.
                    </span>
                  </div>
                  <div className="flex items-center">
                    <BsStopwatch className="mr-1 text-purple-500" size={14} />
                    <span>{appointment.duration} นาที</span>
                  </div>
                </div>
                {getArrivalTime() && (
                  <div className="flex items-center">
                    <BsCheckCircle className="mr-1 text-blue-500" size={14} />
                    <span className="text-blue-600 font-semibold">
                      {getArrivalTime()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            className="flex space-x-2 ml-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* ✅ แก้ไขการเรียก actions */}
            {appointment.status === "รักษาเสร็จแล้ว"
              ? config.actions(
                  appointment._id,
                  handleFinalPriceClick,
                  appointment,
                  treatmentName,
                  userDetail.name
                )
              : config.actions(appointment._id, handleUpdateStatus)}
          </div>
        </div>
      </div>
    </div>
  );
};

const WaitingQueueCard = ({
  appointment,
  userDetail,
  onCardClick,
  treatmentName,
  dentistName,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (userDetail) {
      const img = new Image();
      img.src = userDetail.profilePic;
      img.onload = () => {
        setIsLoaded(true);
        setTimeout(() => setIsVisible(true), 50);
      };
      img.onerror = () => {
        setIsLoaded(true);
        setTimeout(() => setIsVisible(true), 50);
      };
    }
  }, [userDetail]);

  return (
    <div
      className={`transition-all duration-500 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      {!isLoaded || !userDetail ? (
        <WaitingQueueSkeleton />
      ) : (
        <div
          className="bg-amber-50 rounded-xl p-4 border border-amber-200 hover:bg-amber-100 transition-all duration-200 cursor-pointer"
          onClick={() => onCardClick(appointment, userDetail, treatmentName)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="text-2xl font-bold text-amber-600 font-body min-w-[80px]">
                {new Date(appointment.dateTime).toLocaleTimeString("th-TH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                น.
              </div>
              <img
                className="w-12 h-12 rounded-full object-cover border-2 border-amber-200"
                src={userDetail.profilePic}
                alt={userDetail.name}
              />
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-800 font-body truncate">
                  {userDetail.name}
                </div>
                <div className="text-sm text-gray-600 flex items-center gap-3 flex-wrap">
                  <div className="flex items-center">
                    <BsHeart className="mr-1 text-red-500" size={12} />
                    <span>{treatmentName}</span>
                  </div>
                  <div className="flex items-center">
                    <BsHospital className="mr-1 text-blue-500" size={12} />
                    <span>ห้อง {appointment.room}</span>
                  </div>
                  <div className="flex items-center">
                    <BsPhone className="mr-1 text-green-500" size={12} />
                    <span>{userDetail.tel}</span>
                  </div>
                  <div className="flex items-center">
                    <BsStopwatch className="mr-1 text-purple-500" size={12} />
                    <span>{appointment.duration} นาที</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-sm font-medium flex items-center ml-4">
              <BsStopwatch className="mr-1" size={12} />
              กำลังรอคิว
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ✅ Component สำหรับ Delay Status ที่มี Animation
// ✅ แก้ไข DelayStatusIndicator Component ใน Queue.js
const DelayStatusIndicator = ({ isDelayTrackingActive, totalDelay }) => {
  const [previousTotalDelay, setPreviousTotalDelay] = useState(totalDelay);
  const [isAnimating, setIsAnimating] = useState(false);

  const delayRef = useRef(null);
  const onTimeRef = useRef(null);

  useEffect(() => {
    if (previousTotalDelay !== totalDelay) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setIsAnimating(false);
        setPreviousTotalDelay(totalDelay);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [totalDelay, previousTotalDelay]);

  if (!isDelayTrackingActive) {
    return (
      <div className="flex items-center px-4 py-2 rounded-xl border-2 border-gray-200 bg-gray-50">
        <div className="w-3 h-3 rounded-full mr-2 bg-gray-400"></div>
        <span className="text-sm font-medium font-body text-gray-600">
          การนับดีเลย์: ปิดอยู่
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center px-4 py-2 rounded-xl border-2 border-green-200 bg-green-50">
        <div className="w-3 h-3 rounded-full mr-2 bg-green-500 animate-pulse"></div>
        <span className="text-sm font-medium font-body text-green-700">
          การนับดีเลย์: เปิดอยู่
        </span>
      </div>

      {/* ✅ แก้ไข: แสดงเฉพาะเมื่อ totalDelay > 0 */}
      <CSSTransition
        nodeRef={delayRef}1. ส่ง ref ผ่าน nodeRef
        in={totalDelay > 0}
        timeout={600}
        classNames="delay-status"
        unmountOnExit
      >
        <div
          ref={delayRef}
          className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-xl px-6 py-3"
        >
          <div className="flex items-center text-red-600">
            <BsExclamationTriangle className="mr-2 animate-pulse" size={20} />
            <div>
              <div className="font-bold text-lg font-body">
                ดีเลย์รวม {Math.floor(totalDelay)} นาที
              </div>
              <div className="text-xs text-red-500">คลินิกล่าช้าจากกำหนด</div>
            </div>
          </div>
        </div>
      </CSSTransition>

      {/* ✅ แก้ไข: แสดงเฉพาะเมื่อ totalDelay === 0 และ isDelayTrackingActive */}
      <CSSTransition
        nodeRef={onTimeRef}2. ส่ง ref ผ่าน nodeRef
        in={totalDelay === 0 && isDelayTrackingActive}
        timeout={600}
        classNames="delay-status"
        unmountOnExit
      >
        <div
          ref={onTimeRef}
          className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl px-6 py-3"
        >
          <div className="flex items-center text-green-600">
            <BsCheckLg className="mr-2" size={20} />
            <div>
              <div className="font-bold text-lg font-body">ตรงเวลา</div>
              <div className="text-xs text-green-500">ไม่มีดีเลย์</div>
            </div>
          </div>
        </div>
      </CSSTransition>
    </div>
  );
};

// ✅ แก้ไข DelaySummary Component ใน Queue.js
const DelaySummary = ({ delayData }) => {
  const [isVisible, setIsVisible] = useState(false);
  const summaryRef = useRef(null);Ref สำหรับ container หลัก
  const roomRefs = useRef(new Map());Ref เพื่อเก็บ ref ของแต่ละ room card

  useEffect(() => {
   กำหนดให้ component แสดงผลเมื่อมีข้อมูลใน delayData
    if (delayData.length > 0) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [delayData.length]);

  return (
    <CSSTransition
      nodeRef={summaryRef}1. ส่ง ref ให้ CSSTransition หลัก
      in={isVisible}
      timeout={600}
      classNames="delay-summary"
      unmountOnExit
    >
      <div
        ref={summaryRef}
        className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 mb-8 border border-gray-200"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800 font-body flex items-center">
            <BsClockHistory className="mr-3 text-red-600" />
            สรุปดีเลย์แต่ละห้อง
          </h3>
          <div className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">
            อัปเดตล่าสุด:{" "}
            {new Date().toLocaleTimeString("th-TH", {
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            น.
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <TransitionGroup component={null}>
            {delayData.map((room, index) => {
             สร้าง ref สำหรับแต่ละ card ถ้ายังไม่มี และเก็บไว้ใน Map
              if (!roomRefs.current.has(room.room)) {
                roomRefs.current.set(room.room, React.createRef());
              }
              const nodeRef = roomRefs.current.get(room.room);

              return (
                <CSSTransition
                  key={room.room}
                  nodeRef={nodeRef}2. ส่ง ref ที่ถูกต้องให้ CSSTransition ของ card
                  timeout={400}
                  classNames="room-card"
                >
                  <div
                    ref={nodeRef}3. ผูก ref เข้ากับ DOM element ที่จะ animate
                    style={{ animationDelay: `${index * 100}ms` }}
                    className={`p-4 rounded-xl border-2 text-center transition-all duration-300 hover:shadow-lg ${
                      (room.totalNetDelay || 0) > 0
                        ? "border-red-300 bg-gradient-to-br from-red-50 to-red-100 hover:from-red-100 hover:to-red-200"
                        : "border-green-300 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200"
                    }`}
                  >
                    <div className="font-bold text-lg text-gray-800 font-body mb-2">
                      ห้อง {room.room}
                    </div>
                    <div
                      className={`text-3xl font-bold mb-1 ${
                        (room.totalNetDelay || 0) > 0
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      {(room.totalNetDelay || 0) !== 0
                        ? (room.totalNetDelay || 0) > 0
                          ? `+${Math.round(room.totalNetDelay)}`
                          : `${Math.round(room.totalNetDelay)}`
                        : "0"}
                    </div>
                    <div className="text-sm font-medium">นาที</div>
                    <div className="text-xs text-gray-500 mt-2">
                      {room.appointmentCount || 0} การนัดหมาย
                    </div>
                    {(room.totalNetDelay || 0) > 5 && (
                      <div className="mt-2 text-xs bg-red-200 text-red-700 px-2 py-1 rounded-full">
                        ⚠️ ล่าช้ามาก
                      </div>
                    )}
                  </div>
                </CSSTransition>
              );
            })}
          </TransitionGroup>
        </div>
      </div>
    </CSSTransition>
  );
};

const NoQueueMessage = ({ show }) => {
  const nodeRef = useRef(null);
  return (
    <CSSTransition
      nodeRef={nodeRef}
      in={show}
      timeout={500}
      classNames="no-queue"
      unmountOnExit
    >
      <div ref={nodeRef} className="text-center py-12">
        <div className="text-gray-400 text-6xl mb-4">📋</div>
        <h3 className="text-xl font-semibold text-gray-600 mb-2 font-body">
          ไม่มีคิวในขณะนี้
        </h3>
        <p className="text-gray-500 font-body">
          คิวจะแสดงเมื่อมีการนัดหมายที่ถึงเวลาแล้ว
        </p>
      </div>
    </CSSTransition>
  );
};

const Queue = () => {
  const { user, loading: authLoading } = useAuth();✅ 2. เรียกใช้ useAuth เพื่อเอา user ออกมา

  const [delayData, setDelayData] = useState([]);
  const [totalDelay, setTotalDelay] = useState(0);
  const [currentQueue, setCurrentQueue] = useState([]);
  const [currentQueueUserDetails, setCurrentQueueUserDetails] = useState({});
  const [currentDate, setCurrentDate] = useState("");
  const [nextTimeSlot, setNextTimeSlot] = useState("");
  const [isDelayTrackingActive, setIsDelayTrackingActive] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);
  const [selectedTreatmentName, setSelectedTreatmentName] = useState("");
  const [selectedDentistName, setSelectedDentistName] = useState("");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [treatments, setTreatments] = useState([]);
  const [dentists, setDentists] = useState([]);

 Stats
  const [todayPatients, setTodayPatients] = useState(0);
  const [totalPatients, setTotalPatients] = useState(0);
  const [activeQueues, setActiveQueues] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);

  const [selectedRoom, setSelectedRoom] = useState("all");
  const [availableRooms, setAvailableRooms] = useState([]);
  const [showDelayHistory, setShowDelayHistory] = useState(false);

 ✅ เพิ่ม states สำหรับ Final Price Modal
  const [showFinalPriceModal, setShowFinalPriceModal] = useState(false);
  const [selectedFinalPriceAppointment, setSelectedFinalPriceAppointment] =
    useState(null);
  const [finalPriceTreatmentName, setFinalPriceTreatmentName] = useState("");
  const [finalPriceUserName, setFinalPriceUserName] = useState("");

  const [showClearedQueue, setShowClearedQueue] = useState(false);
  const [clearedQueue, setClearedQueue] = useState([]);
  const activeQueueRefs = useRef(new Map());
  const waitingQueueRefs = useRef(new Map());

  const timersRef = useRef({});

  useEffect(() => {
    const rooms = [
      ...new Set(currentQueue.map((appointment) => appointment.room)),
    ].sort();
    setAvailableRooms(rooms);

   ถ้าห้องที่เลือกไว้ไม่มีในรายการใหม่ ให้รีเซ็ตเป็น "all"
    if (selectedRoom !== "all" && !rooms.includes(selectedRoom)) {
      setSelectedRoom("all");
    }
  }, [currentQueue, selectedRoom]);

 ฟังก์ชันกรองคิวตามห้อง
  const filterQueueByRoom = (appointments) => {
    if (selectedRoom === "all") {
      return appointments;
    }
    return appointments.filter(
      (appointment) => appointment.room === selectedRoom
    );
  };

 ✅ เพิ่ม function สำหรับจัดการการเปิด Modal ใส่ราคา
 ✅ เพิ่ม console.log เพื่อ debug
  const handleFinalPriceClick = (
    appointmentId,
    appointment,
    treatmentName,
    userName
  ) => {
    console.log("Final Price Click:", {
      appointmentId,
      appointment,
      treatmentID: appointment.treatmentID,
      treatmentName,
      userName,
    });

    setSelectedFinalPriceAppointment(appointment);
    setFinalPriceTreatmentName(treatmentName);
    setFinalPriceUserName(userName);
    setShowFinalPriceModal(true);
  };

 ✅ แก้ไข handleFinalPriceSubmit ใน Queue.js
  const handleFinalPriceSubmit = async ({
    appointmentId,
    finalPrice,
    notes,
  }) => {
    try {
     ✅ ตรวจสอบ appointmentId
      if (!appointmentId) {
        toast.error("ไม่พบ ID การนัดหมาย");
        return;
      }

     🌟🌟🌟 จุดแก้ไขสำคัญ 🌟🌟🌟
     ตรวจสอบว่ามีข้อมูล user และ user._id ก่อนใช้งาน
      if (!user || !user._id) {
        toast.error(
          "ไม่สามารถระบุตัวตนเจ้าหน้าที่ได้ กรุณาล็อกอินใหม่อีกครั้ง"
        );
        return;
      }

     ดึง ID ของ staff ที่ login อยู่จาก useAuth hook
      const loggedInStaffID = user._id;

      await apiService.put(
        `/api/appointments/${appointmentId}/update-final-price`,
        {
          finalPrice,
          notes,
          staffID: loggedInStaffID,<-- ใช้ ID จริงจาก user ที่ login
        }
      );

     อัปเดตสถานะเป็น "เคลียร์แล้ว"
      await apiService.post(
        `/api/appointments/update-status/${appointmentId}`,
        {
          status: "เคลียร์แล้ว",
        }
      );

     ลบจาก queue
      setCurrentQueue((current) =>
        current.filter((appt) => appt._id !== appointmentId)
      );

     รีเฟรช delay data
      await fetchDelayData();

      toast.success("บันทึกราคาและเคลียร์การนัดหมายเรียบร้อย");
      setShowFinalPriceModal(false);
    } catch (error) {
      console.error("Error updating final price:", error);

     ✅ แสดง error message ที่ชัดเจนขึ้น
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("ไม่สามารถบันทึกราคาได้");
      }
    }
  };

  const fetchDelayData = async () => {
    try {
      const delayResponse = await apiService.get("/api/delay/today");
      setIsDelayTrackingActive(delayResponse.data.isTrackingActive);
     ✅ FIX: รับค่าจาก totalNetDelay ที่ส่งมาจาก Backend
      setTotalDelay(delayResponse.data.totalNetDelay || 0);
      setDelayData(delayResponse.data.roomDelays || []);
    } catch (error) {
      console.error("Error fetching delay data:", error);
    }
  };

  const scheduleQueueUpdate = useCallback((appointment) => {
    const appointmentTime = new Date(appointment.dateTime).getTime();
    const now = Date.now();
    const delay = appointmentTime - now;

    if (delay > 0) {
      if (timersRef.current[appointment._id]) {
        clearTimeout(timersRef.current[appointment._id]);
      }

      timersRef.current[appointment._id] = setTimeout(() => {
        console.log(
          `⏰ Time for appointment ${appointment._id}! Moving to active queue.`
        );
        setCurrentQueue((prevQueue) =>
          prevQueue.map((appt) =>
            appt._id === appointment._id
              ? { ...appt, status: "ถึงคิวแล้ว" }
              : appt
          )
        );
      }, delay);
    }
  }, []);

  const handleCardClick = (appointment, userDetail, treatmentName) => {
    setSelectedAppointment(appointment);
    setSelectedUserDetail(userDetail);
    setSelectedTreatmentName(treatmentName);
    setShowDetailModal(true);
  };

 ✅ แก้ไข fetchData function ใน Queue.js

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [
          delayResponse,
          queueResponse,
          clearedQueueResponse,👈 ตำแหน่งที่ 3
          treatmentsResponse,👈 ตำแหน่งที่ 4
          dentistsResponse,👈 ตำแหน่งที่ 5
        ] = await Promise.all([
          apiService.get("/api/delay/today"),
          apiService.get("/api/appointments/current-queue"),
          apiService.get("/api/appointments/completed-today"),ผลลัพธ์ที่ 3
          apiService.get("/api/treatment"),ผลลัพธ์ที่ 4
          apiService.get("/api/dentist"),ผลลัพธ์ที่ 5
        ]);

       ✅ แก้ไข: ใช้ totalNetDelay แทน totalDelay
        setIsDelayTrackingActive(delayResponse.data.isTrackingActive);
        setTotalDelay(delayResponse.data.totalNetDelay || 0);
        setDelayData(delayResponse.data.roomDelays || []);

        setTreatments(treatmentsResponse.data || []);
        setDentists(dentistsResponse.data || []);

        const queueData = queueResponse.data || [];
        const clearedData = clearedQueueResponse.data.appointments || [];

        setCurrentQueue(queueData);
        setClearedQueue(clearedData);✅ ตั้งค่า state

        queueData.forEach((appointment) => {
          if (appointment.status === "กำลังรอคิว") {
            scheduleQueueUpdate(appointment);
          }
        });

        const allAppointments = [...queueData, ...clearedData];
        const userIDs = [
          ...new Set(allAppointments.map((appt) => appt.userID)),
        ];
        if (userIDs.length > 0) {
          const userDetails = await Promise.all(
            userIDs.map((id) => apiService.get(`/api/user/${id}`))
          );
          setCurrentQueueUserDetails(
            userDetails.reduce((map, { data }) => {
              if (data) {
                map[data._id] = {
                  name: data.name,
                  profilePic:
                    data.profilePic || "/images/defaultProfilePic.png",
                  tel: data.tel,
                };
              }
              return map;
            }, {})
          );
        } else {
          setCurrentQueueUserDetails({});
        }
      } catch (error) {
        console.error("Error fetching page data:", error);
        toast.error("ไม่สามารถโหลดข้อมูลล่าสุดได้");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    const intervalId = setInterval(fetchData, 30000);

    const timers = timersRef.current;
    return () => {
      clearInterval(intervalId);
      Object.values(timers).forEach(clearTimeout);
    };
  }, [scheduleQueueUpdate]);

 ✅ แก้ไข fetchStats function ใน Queue.js
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [todayRes, totalRes, completedRes] = await Promise.all([
          apiService.get("/api/appointments/today"),
          apiService.get("/api/users/status/0"),
          apiService.get("/api/appointments/completed-today"),
        ]);

        setTodayPatients(todayRes.data.length);
        setTotalPatients(totalRes.data.length);

       นับตามห้องที่เลือก
        const roomFilteredQueue = filterQueueByRoom(currentQueue);

       2. นับคิวที่กำลังดำเนินการจากคิวที่กรองแล้ว
        const roomActiveQueues = roomFilteredQueue.filter((q) =>
          ["ถึงคิวแล้ว", "กำลังรักษา", "ผู้ป่วยมาถึงแล้ว"].includes(q.status)
        );
        setActiveQueues(roomActiveQueues.length);

       ✅ 3. นับคิวที่ "เสร็จสิ้นแล้ว" ทั้งหมด (ไม่กรองตามห้อง)
        const completedTodayAll = currentQueue.filter(
          (q) => q.status === "เคลียร์แล้ว"
        );
        setCompletedToday(completedRes.data.count);
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchStats();
  }, [currentQueue, selectedRoom]);

  useEffect(() => {
    const now = new Date();
    setCurrentDate(
      now.toLocaleDateString("th-TH", { day: "numeric", month: "long" })
    );
    let minutes = now.getMinutes() < 30 ? 0 : 30;
    setNextTimeSlot(
      `${now.getHours().toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")} น.`
    );
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const now = new Date();
      let body = { status: newStatus };

      if (newStatus === "ผู้ป่วยมาถึงแล้ว") {
        body.patientArrivalTime = now;
      } else if (newStatus === "กำลังรักษา") {
        body.actualStartTime = now;
      } else if (newStatus === "รักษาเสร็จแล้ว") {
        body.actualEndTime = now;
      }

      const response = await apiService.post(
        `/api/appointments/update-status/${id}`,
        body
      );
      const updatedAppointment = response.data.appointment;

     🔥 ส่วนที่แก้ไข:
     ถ้าเป็นการ "เคลียร์" ให้ลบการ์ดออกไปเลย ไม่ต้องรอ interval
      if (newStatus === "เคลียร์แล้ว") {
        setCurrentQueue((current) => current.filter((appt) => appt._id !== id));
       และเรียกข้อมูล Delay ใหม่ทันที
        await fetchDelayData();
      } else {
       ถ้าเป็นสถานะอื่น ให้อัปเดตการ์ดตามปกติ
        setCurrentQueue((current) =>
          current.map((appt) =>
            appt._id === updatedAppointment._id ? updatedAppointment : appt
          )
        );
      }

      toast.success(`อัปเดตสถานะเป็น "${updatedAppointment.status}" เรียบร้อย`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("ไม่สามารถอัปเดตสถานะได้");
    }
  };

  const getTreatmentName = (treatmentId) => {
    if (typeof treatmentId === "object" && treatmentId?.name) {
      return treatmentId.name;
    }
    const t = treatments.find((t) => t._id === treatmentId);
    return t?.name || "ไม่ระบุ";
  };

  const getDentistName = (dentistId) => {
    if (typeof dentistId === "object" && dentistId?.name) {
      return dentistId.name;
    }
    const d = dentists.find((d) => d._id === dentistId);
    return d?.name || "ไม่ระบุ";
  };

  const allActiveAppointments = currentQueue.filter((q) =>
    ["ถึงคิวแล้ว", "ผู้ป่วยมาถึงแล้ว", "กำลังรักษา", "รักษาเสร็จแล้ว"].includes(
      q.status
    )
  );

  const allWaitingAppointments = currentQueue
    .filter((a) => a.status === "กำลังรอคิว")
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

  const activeAppointments = filterQueueByRoom(allActiveAppointments);
  const waitingAppointments = filterQueueByRoom(allWaitingAppointments);

  const RoomSelector = ({ selectedRoom, onRoomChange, availableRooms }) => {
    return (
      <div className="flex items-center space-x-3 mb-6">
        <div className="flex items-center space-x-2">
          <BsHospital className="text-blue-600" size={20} />
          <span className="text-lg font-semibold text-gray-700 font-body">
            เลือกห้อง
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onRoomChange("all")}
            className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 font-body ${
              selectedRoom === "all"
                ? "bg-blue-500 text-white shadow-lg transform scale-105"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <div className="flex items-center space-x-2">
              <BsHospital size={16} />
              <span>ทุกห้อง</span>
              <span className="bg-white bg-opacity-20 px-2 py-1 rounded-full text-xs">
                {currentQueue.length}
              </span>
            </div>
          </button>

          {availableRooms.map((room) => {
            const roomQueue = currentQueue.filter((q) => q.room === room);
            const roomActiveCount = roomQueue.filter((q) =>
              [
                "ถึงคิวแล้ว",
                "ผู้ป่วยมาถึงแล้ว",
                "กำลังรักษา",
                "รักษาเสร็จแล้ว",
              ].includes(q.status)
            ).length;
            const roomWaitingCount = roomQueue.filter(
              (q) => q.status === "กำลังรอคิว"
            ).length;

            return (
              <button
                key={room}
                onClick={() => onRoomChange(room)}
                className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 font-body relative ${
                  selectedRoom === room
                    ? "bg-blue-500 text-white shadow-lg transform scale-105"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <BsHospital size={16} />
                  <span>ห้อง {room}</span>
                  <div className="flex items-center space-x-1">
                    {roomActiveCount > 0 && (
                      <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        {roomActiveCount}
                      </span>
                    )}
                    {roomWaitingCount > 0 && (
                      <span className="bg-amber-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        {roomWaitingCount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Indicator สำหรับห้องที่มีคิวด่วน */}
                {roomQueue.some((q) => q.status === "ถึงคิวแล้ว") && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const getHeaderSubtitle = () => {
    if (selectedRoom === "all") {
      return `วันนี้, ${currentDate} | คิว ${nextTimeSlot}`;
    }

    const roomQueue = currentQueue.filter((q) => q.room === selectedRoom);
    const activeInRoom = roomQueue.filter((q) =>
      ["ถึงคิวแล้ว", "ผู้ป่วยมาถึงแล้ว", "กำลังรักษา"].includes(q.status)
    ).length;

    return `ห้อง ${selectedRoom} | ${activeInRoom} คิวดำเนินการ | ${roomQueue.length} คิวทั้งหมด`;
  };

  if (authLoading) {
    return console.log("user auth loading...");
  }

  return (
    <>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r z-1 from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                ระบบจัดการคิว
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                {getHeaderSubtitle()}
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>

            {/* ✅ แก้ไข Layout ให้ปุ่มอยู่ชิดกัน */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDelayHistory(true)}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg font-body"
              >
                <BsClockHistory className="text-lg" />
                <span>ดูประวัติดีเลย์</span>
              </button>

              <DelayStatusIndicator
                isDelayTrackingActive={isDelayTrackingActive}
                totalDelay={totalDelay}
              />
            </div>
          </div>

          {/* ✅ ย้าย DelayHistoryModal ออกมาไว้ก่อน closing div */}
          {/* Delay History Modal */}

          {/* Enhanced Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="ผู้ป่วยวันนี้"
              value={todayPatients}
              subtitle="การนัดหมายทั้งหมด"
              icon={<BsFillPersonFill />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="คิวที่กำลังดำเนินการ"
              value={activeQueues}
              subtitle="ถึงคิว + กำลังรักษา"
              icon={<BsActivity />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="เสร็จสิ้นแล้ว"
              value={completedToday}
              subtitle="รักษาเสร็จแล้ววันนี้"
              icon={<BsCheckCircle />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="รอเข้าคิว"
              value={waitingAppointments.length}
              subtitle="กำลังรอเข้าคิว"
              icon={<BsStopwatch />}
              colorTheme="purple"
            />
          </div>

          {/* ✅ ใช้ DelaySummary Component ที่มี Animation */}
          <DelaySummary delayData={delayData} />

          <RoomSelector
            selectedRoom={selectedRoom}
            onRoomChange={setSelectedRoom}
            availableRooms={availableRooms}
          />

          {/* Active Queue */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
              <BsActivity className="mr-3 text-blue-600" />
              {selectedRoom === "all"
                ? "คิวปัจจุบัน"
                : `คิวปัจจุบัน - ห้อง ${selectedRoom}`}
              {activeAppointments.length > 0 && (
                <span className="ml-3 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                  {activeAppointments.length} คิว
                </span>
              )}
              {selectedRoom !== "all" && (
                <button
                  onClick={() => setSelectedRoom("all")}
                  className="ml-4 text-sm text-blue-600 hover:text-blue-800 "
                >
                  ดูทุกห้อง
                </button>
              )}
            </h3>

            {loading ? (
              <div className="space-y-4">
                <ActiveQueueSkeleton />
                <ActiveQueueSkeleton />
              </div>
            ) : activeAppointments.length > 0 ? (
              <TransitionGroup className="space-y-4">
                {activeAppointments
                  .map((appointment) => {
                   สร้าง ref สำหรับแต่ละ card
                    if (!activeQueueRefs.current.has(appointment._id)) {
                      activeQueueRefs.current.set(
                        appointment._id,
                        React.createRef()
                      );
                    }
                    const nodeRef = activeQueueRefs.current.get(
                      appointment._id
                    );

                    const treatmentName = getTreatmentName(
                      appointment.treatmentID
                    );
                    const dentistName = getDentistName(appointment.dentistID);

                   renderQueueCard คือฟังก์ชันเดิมของคุณ
                    const cardElement = renderQueueCard(
                      appointment,
                      currentQueueUserDetails[appointment.userID],
                      handleUpdateStatus,
                      handleCardClick,
                      treatmentName,
                      dentistName,
                      handleFinalPriceClick✅ เพิ่มพารามิเตอร์นี้
                    );

                    if (!cardElement) return null;

                    return (
                      <CSSTransition
                        key={appointment._id}
                        nodeRef={nodeRef}✅ ส่ง ref ที่สร้าง
                        timeout={500}
                        classNames="queue-item-active"
                      >
                        {/* ✅ ผูก ref เข้ากับ cardElement โดยใช้ React.cloneElement */}
                        {React.cloneElement(cardElement, { ref: nodeRef })}
                      </CSSTransition>
                    );
                  })
                  .filter(Boolean)}
              </TransitionGroup>
            ) : (
              <NoQueueMessage
                show={!loading && activeAppointments.length === 0}
              />
            )}
          </div>

          {/* Waiting Queue */}
          {waitingAppointments.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                <BsStopwatch className="mr-3 text-amber-600" />
                {selectedRoom === "all"
                  ? "คิวที่รอ"
                  : `คิวที่รอ - ห้อง ${selectedRoom}`}
                <span className="ml-3 bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                  {waitingAppointments.length} คิว
                </span>
                {selectedRoom !== "all" && (
                  <button
                    onClick={() => setSelectedRoom("all")}
                    className="ml-4 text-sm text-amber-600 hover:text-amber-800 underline"
                  >
                    ดูทุกห้อง
                  </button>
                )}
              </h3>

              <TransitionGroup className="space-y-3">
                {waitingAppointments.map((appointment) => {
                 สร้าง ref สำหรับแต่ละ card
                  if (!waitingQueueRefs.current.has(appointment._id)) {
                    waitingQueueRefs.current.set(
                      appointment._id,
                      React.createRef()
                    );
                  }
                  const nodeRef = waitingQueueRefs.current.get(appointment._id);

                  const treatmentName = getTreatmentName(
                    appointment.treatmentID
                  );
                  const dentistName = getDentistName(appointment.dentistID);

                  return (
                    <CSSTransition
                      key={appointment._id}
                      nodeRef={nodeRef}✅ ส่ง ref ที่สร้าง
                      timeout={500}
                      classNames="queue-item-waiting"
                    >
                      <WaitingQueueCard
                        ref={nodeRef}✅ ผูก ref โดยตรง เพราะ WaitingQueueCard เป็น Component แล้ว
                        appointment={appointment}
                        userDetail={currentQueueUserDetails[appointment.userID]}
                        onCardClick={handleCardClick}
                        treatmentName={treatmentName}
                        dentistName={dentistName}
                      />
                    </CSSTransition>
                  );
                })}
              </TransitionGroup>
            </div>
          )}

          <div className="mt-8">
            <button
              onClick={() => setShowClearedQueue(!showClearedQueue)}
              className="w-full flex justify-between items-center px-6 py-4 bg-gray-50 hover:bg-gray-100 rounded-2xl border border-gray-200 transition-all duration-300"
            >
              <div className="flex items-center text-gray-700">
                <BsArchive className="mr-3 text-lg" />
                <span className="font-bold font-body text-lg">
                  คิวที่เคลียร์แล้ววันนี้ ({(clearedQueue || []).length} รายการ)
                </span>
              </div>
              {showClearedQueue ? (
                <BsArrowUp className="text-xl text-gray-600" />
              ) : (
                <BsArrowDown className="text-xl text-gray-600" />
              )}
            </button>

            <CSSTransition
              in={showClearedQueue && clearedQueue.length > 0}
              timeout={400}
              classNames="cleared-queue-section"
              unmountOnExit
            >
              <ClearedQueue
                appointments={clearedQueue}
                userDetails={currentQueueUserDetails}
                getTreatmentName={getTreatmentName}
                onCardClick={handleCardClick}
              />
            </CSSTransition>
          </div>
        </div>
      </div>

      {/* Appointment Detail Modal */}
      <AppointmentDetailModal
        appointment={selectedAppointment}
        userDetail={selectedUserDetail}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        treatmentName={selectedTreatmentName}
        dentists={dentists}✅ เพิ่มบรรทัดนี้ ส่ง array dentists ทั้งหมดเข้าไป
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

      {showDelayHistory && (
        <DelayHistoryModal
          isOpen={showDelayHistory}
          onClose={() => setShowDelayHistory(false)}
        />
      )}

      <FinalPriceModal
        isOpen={showFinalPriceModal}
        onClose={() => setShowFinalPriceModal(false)}
        appointment={selectedFinalPriceAppointment}
        treatmentName={finalPriceTreatmentName}
        userName={finalPriceUserName}
        onSubmit={handleFinalPriceSubmit}
      />

      <style>{`

      .room-selector-enter {
    opacity: 0;
    transform: translateY(-10px);
  }
  .room-selector-enter-active {
    opacity: 1;
    transform: translateY(0);
    transition: all 300ms ease-out;
  }

  /* Animation สำหรับ room buttons */
  .room-button-hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  /* Empty state สำหรับ room ที่ไม่มีคิว */
  .empty-room-state {
    opacity: 0;
    animation: fadeInEmpty 500ms ease-out forwards;
  }

  @keyframes fadeInEmpty {
    to {
      opacity: 1;
    }
  }

  .cleared-queue-section-enter {
          opacity: 0;
          transform: translateY(-20px);
          max-height: 0;
        }
        .cleared-queue-section-enter-active {
          opacity: 1;
          transform: translateY(0);
          max-height: 1000px; /* หรือค่าที่สูงพอ */
          transition: all 400ms ease-out;
        }
        .cleared-queue-section-exit {
          opacity: 1;
          transform: translateY(0);
          max-height: 1000px;
        }
        .cleared-queue-section-exit-active {
          opacity: 0;
          transform: translateY(-20px);
          max-height: 0;
          transition: all 300ms ease-in;
        }

  /* Pulse animation สำหรับห้องที่มีคิวด่วน */
  .urgent-room-indicator {
    animation: urgentPulse 1.5s ease-in-out infinite;
  }

  @keyframes urgentPulse {
    0% { 
      transform: scale(1);
      opacity: 1;
    }
    50% { 
      transform: scale(1.2);
      opacity: 0.7;
    }
    100% { 
      transform: scale(1);
      opacity: 1;
    }
  }
        /* ✅ 1. Animation สำหรับ Fade Out การ์ดเมื่อกด "เคลียร์" */
        .queue-item-active-exit {
          opacity: 1;
          transform: scale(1);
        }
        .queue-item-active-exit-active {
          opacity: 0;
          transform: scale(0.95);
          transition: all 500ms ease-in;
        }

        /* ✅ 2. Animation สำหรับ Fade In ข้อความ "ไม่มีคิว" */
        .no-queue-enter {
          opacity: 0;
          transform: translateY(20px);
        }
        .no-queue-enter-active {
          opacity: 1;
          transform: translateY(0);
          transition: all 500ms ease-out;
        }
        .no-queue-exit {
          opacity: 1;
        }
        .no-queue-exit-active {
          opacity: 0;
          transition: all 300ms ease-in;
        }

        /* ✅ 3. Animation สำหรับ Delay Status (ตรงเวลา <-> ดีเลย์) */
        .delay-status-enter {
          opacity: 0;
          transform: translateX(20px) scale(0.95);
        }
        .delay-status-enter-active {
          opacity: 1;
          transform: translateX(0) scale(1);
          transition: all 600ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .delay-status-exit {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
        .delay-status-exit-active {
          opacity: 0;
          transform: translateX(-20px) scale(0.95);
          transition: all 600ms cubic-bezier(0.55, 0.055, 0.675, 0.19);
        }

        /* ✅ 4. Animation สำหรับ Delay Summary Section */
        .delay-summary-enter {
          opacity: 0;
          transform: translateY(-30px);
          max-height: 0;
          padding-top: 0;
          padding-bottom: 0;
          margin-bottom: 0;
        }
        .delay-summary-enter-active {
          opacity: 1;
          transform: translateY(0);
          max-height: 500px;
          padding-top: 1.5rem;
          padding-bottom: 1.5rem;
          margin-bottom: 2rem;
          transition: all 600ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .delay-summary-exit {
          opacity: 1;
          transform: translateY(0);
          max-height: 500px;
        }
        .delay-summary-exit-active {
          opacity: 0;
          transform: translateY(-30px);
          max-height: 0;
          padding-top: 0;
          padding-bottom: 0;
          margin-bottom: 0;
          transition: all 400ms ease-in;
        }

        /* ✅ 5. Animation สำหรับ Room Cards */
        .room-card-enter {
          opacity: 0;
          transform: translateY(20px) scale(0.9);
        }
        .room-card-enter-active {
          opacity: 1;
          transform: translateY(0) scale(1);
          transition: all 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .room-card-exit {
          opacity: 1;
          transform: scale(1);
        }
        .room-card-exit-active {
          opacity: 0;
          transform: scale(0.8);
          transition: all 300ms ease-in;
        }

        /* Existing animations */
        .queue-item-waiting-enter {
          opacity: 0;
          transform: translateY(20px);
        }
        .queue-item-waiting-enter-active {
          opacity: 1;
          transform: translateY(0);
          transition: all 500ms ease-out;
        }
        .queue-item-waiting-exit {
          opacity: 1;
          transform: translateY(0);
        }
        .queue-item-waiting-exit-active {
          opacity: 0;
          transform: translateY(-20px);
          transition: all 500ms ease-in;
        }

        .queue-item-active-enter {
          opacity: 0;
          transform: translateY(20px);
        }
        .queue-item-active-enter-active {
          opacity: 1;
          transform: translateY(0);
          transition: all 500ms ease-out;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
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
          opacity: 0;
          animation: fadeInUp 0.5s ease-out forwards;
        }

        /* ✅ Blinking animation สำหรับ badge "ถึงคิวแล้ว" */
        @keyframes blink {
          0% { opacity: 1; }
          25% { opacity: 0.6; }
          50% { opacity: 0.3; }
          75% { opacity: 0.6; }
          100% { opacity: 1; }
        }

        .animate-pulse {
          animation: blink 2s ease-in-out infinite;
        }

        /* Hover effects */
        .group:hover .transform {
          transform: translateY(-2px);
        }

        /* Smooth transitions */
        * {
          transition: all 0.2s ease-in-out;
        }

        /* ✅ เพิ่ม staggered animation สำหรับ room cards */
        .room-card-enter {
          animation-fill-mode: both;
        }

       เพิ่มใน <style> ในหน้า Queue

/* ✅ Animation สำหรับ Delay History */
.delay-history-enter {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}
.delay-history-enter-active {
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: all 400ms cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.delay-history-exit {
  opacity: 1;
  transform: translateY(0) scale(1);
}
.delay-history-exit-active {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
  transition: all 300ms ease-in;
}

/* History record cards animation */
.history-card-enter {
  opacity: 0;
  transform: translateY(10px);
}
.history-card-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: all 300ms ease-out;
}

/* Staggered animation for history cards */
.animate-fade-in-stagger {
  opacity: 0;
  animation: fadeInStagger 0.5s ease-out forwards;
}

@keyframes fadeInStagger {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
      `}</style>
    </>
  );
};

export default Queue;
