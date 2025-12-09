// UPDATED src/pages/AppointmentCalendarPage.js
import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th";
import apiService from "../api";
import Select from "react-select";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  BsPlus,
  BsX,
  BsPerson,
  BsPhone,
  BsEnvelope,
  BsClock,
  BsGeoAlt,
  BsHeart,
  BsTrash,
  BsCheck,
  BsCheckAll,
} from "react-icons/bs";

moment.locale("th");
const localizer = momentLocalizer(moment);

const slotTimes = (start, end) => {
  const result = [];
  let [h, m] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  while (h < eh || (h === eh && m < em)) {
    result.push(
      `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
    );
    m += 30;
    if (m === 60) {
      h++;
      m = 0;
    }
  }
  return result;
};

const roomOptions = [
  { value: "A1", label: "A1" },
  { value: "A2", label: "A2" },
  { value: "B1", label: "B1" },
  { value: "B2", label: "B2" },
];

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

const AppointmentCalendarPage = () => {
  const [dentists, setDentists] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [selectedDentists, setSelectedDentists] = useState([]);
  const [selectedTreatments, setSelectedTreatments] = useState([]);
  const [events, setEvents] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const location = useLocation();
  const [isAddDialogVisible, setIsAddDialogVisible] = useState(false);👈 เพิ่ม state นี้
  const [isEventPopupVisible, setIsEventPopupVisible] = useState(false);

  const [treatmentSort, setTreatmentSort] = useState("name");name, price, duration

 State สำหรับ popup แสดงรายละเอียด event
  const [showEventPopup, setShowEventPopup] = useState(false);
  const [selectedDateEvents, setSelectedDateEvents] = useState([]);
  const [popupDate, setPopupDate] = useState(null);

  const [startDate, setStartDate] = useState(null);
  const [fromTime, setFromTime] = useState("09:00");
  const [toTime, setToTime] = useState("10:00");
  const [addDentist, setAddDentist] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(roomOptions[0]);

 เพิ่ม states สำหรับ delete functionality
  const [selectedSlotsToDelete, setSelectedSlotsToDelete] = useState([]);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [showSaveConfirmModal, setShowSaveConfirmModal] = useState(false);
  const [isDeleteConfirmVisible, setIsDeleteConfirmVisible] = useState(false);
  const [isSaveConfirmVisible, setIsSaveConfirmVisible] = useState(false);
  const [pendingDeleteSlots, setPendingDeleteSlots] = useState([]);
  const [pendingSaveData, setPendingSaveData] = useState(null);

 ฟังก์ชันสำหรับจัดการการเลือก slot ที่จะลบ
  const handleSlotSelection = (eventId, isSelected) => {
    if (isSelected) {
      setSelectedSlotsToDelete([...selectedSlotsToDelete, eventId]);
    } else {
      setSelectedSlotsToDelete(
        selectedSlotsToDelete.filter((id) => id !== eventId)
      );
    }
  };

 ฟังก์ชันเลือกทั้งหมด (เฉพาะ slot ที่ว่าง)
  const handleSelectAllAvailable = () => {
    const availableSlots = selectedDateEvents
      .filter((event) => event.status === "1")
      .map((event) => event.id);

    if (selectedSlotsToDelete.length === availableSlots.length) {
     ถ้าเลือกครบแล้ว ให้ยกเลิกการเลือกทั้งหมด
      setSelectedSlotsToDelete([]);
    } else {
     เลือกทั้งหมด
      setSelectedSlotsToDelete(availableSlots);
    }
  };

 ฟังก์ชันเปิด modal ยืนยันการลบ
  const handleDeleteSelected = () => {
    if (selectedSlotsToDelete.length === 0) {
      toast.warn("กรุณาเลือก slot ที่ต้องการลบ");
      return;
    }

    setPendingDeleteSlots(selectedSlotsToDelete);
    setShowDeleteConfirmModal(true);
    setTimeout(() => setIsDeleteConfirmVisible(true), 10);
  };

 ฟังก์ชันปิด modal ยืนยันการลบ
  const handleCloseDeleteConfirm = () => {
    setIsDeleteConfirmVisible(false);
    setTimeout(() => {
      setShowDeleteConfirmModal(false);
      setPendingDeleteSlots([]);
    }, 300);
  };

 ฟังก์ชันลบ slots จริง
  const handleConfirmDelete = async () => {
    try {
     จัดกลุ่ม slots ตาม dentistId และ date
      const groupedSlots = {};

      pendingDeleteSlots.forEach((slotId) => {
        const event = selectedDateEvents.find((e) => e.id === slotId);
        if (event) {
          const dateKey = moment(event.start).format("YYYY-MM-DD");
          const key = `${event.dentistId}-${dateKey}`;

          if (!groupedSlots[key]) {
            groupedSlots[key] = {
              dentistId: event.dentistId,
              date: dateKey,
              times: [],
            };
          }

          groupedSlots[key].times.push(moment(event.start).format("HH:mm"));
        }
      });

     ส่ง request ลบไปยัง backend
      for (const key in groupedSlots) {
        const { dentistId, date, times } = groupedSlots[key];

        await apiService.delete("/api/dentist-schedule/delete-slots", {
          data: {
            dentistID: dentistId,
            date: date,
            times: times,
          },
        });
      }

      toast.success(`ลบ ${pendingDeleteSlots.length} slot สำเร็จ`);

     ปิด modal และรีเซ็ต state
      handleCloseDeleteConfirm();
      setSelectedSlotsToDelete([]);

     รีโหลดข้อมูล
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error("Error deleting slots:", error);
      toast.error("เกิดข้อผิดพลาดในการลบ slot");
    }
  };

 ฟังก์ชันเปิด modal ยืนยันการบันทึก
  const handleSaveConfirm = (formData) => {
    setPendingSaveData(formData);
    setShowSaveConfirmModal(true);
    setTimeout(() => setIsSaveConfirmVisible(true), 10);
  };

 ฟังก์ชันปิด modal ยืนยันการบันทึก
  const handleCloseSaveConfirm = () => {
    setIsSaveConfirmVisible(false);
    setTimeout(() => {
      setShowSaveConfirmModal(false);
      setPendingSaveData(null);
    }, 300);
  };

  const getDentistColor = (dentistId) => {
    const index = dentists.findIndex((d) => d._id === dentistId);
    if (index === -1) return "#E5E7EB";
    return dentistColors[index % dentistColors.length];
  };

 ฟังก์ชันจัดเรียงรายการรักษา
  const sortTreatments = (treatments, sortBy) => {
    const sorted = [...treatments];
    switch (sortBy) {
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name, "th"));
      case "price":
        return sorted.sort((a, b) => a.price - b.price);
      case "duration":
        return sorted.sort((a, b) => a.duration - b.duration);
      default:
        return sorted;
    }
  };

  useEffect(() => {
   ✅ ตรวจสอบว่ามีการส่ง dentist มาหรือไม่
    if (location.state?.selectedDentistId) {
      setSelectedDentists([location.state.selectedDentistId]);
    }
  }, [location.state]);

 ✅ ฟังก์ชันเช็คว่าทันตแพทย์ทำรายการรักษานี้ได้หรือไม่
  const canDentistProvideTreatment = (dentistId, treatmentId) => {
    const dentist = dentists.find((d) => d._id === dentistId);
    if (!dentist || !dentist.treatmentID) return false;
    return dentist.treatmentID.includes(treatmentId);
  };

 ✅ ฟังก์ชันหาทันตแพทย์ที่ทำรายการรักษาที่เลือกได้
  const getDentistsWhoCanProvideTreatments = (treatmentIds) => {
    if (treatmentIds.length === 0) return dentists.map((d) => d._id);

    return dentists
      .filter(
        (dentist) =>
          !dentist.deletedAt &&
          !dentist.isDeleted &&
          treatmentIds.some((treatmentId) =>
            canDentistProvideTreatment(dentist._id, treatmentId)
          )
      )
      .map((d) => d._id);
  };

 ✅ ฟังก์ชันได้รับรายการรักษาที่แสดงใน sidebar (แยกตามทันตแพทย์ที่เลือก)
  const getDisplayTreatments = () => {
    if (selectedDentists.length === 0) {
     ถ้าไม่ได้เลือกทันตแพทย์ ให้แสดงรายการรักษาทั้งหมด
      return sortTreatments(treatments, treatmentSort);
    }

   แสดงเฉพาะรายการรักษาที่ทันตแพทย์ที่เลือกทำได้
    const availableTreatments = treatments.filter((treatment) =>
      selectedDentists.some((dentistId) =>
        canDentistProvideTreatment(dentistId, treatment._id)
      )
    );

    return sortTreatments(availableTreatments, treatmentSort);
  };

 ฟังก์ชันได้รับรายการรักษาของทันตแพทย์
  const getDentistTreatments = (dentistId) => {
    const dentist = dentists.find((d) => d._id === dentistId);
    if (!dentist || !dentist.treatmentID) return [];

    const dentistTreatments = treatments.filter((treatment) =>
      dentist.treatmentID.includes(treatment._id)
    );

    return sortTreatments(dentistTreatments, treatmentSort);
  };

  useEffect(() => {
    const fetchData = async () => {
      const [dentistRes, treatmentRes, scheduleRes] = await Promise.all([
        apiService.get("/api/dentist"),
        apiService.get("/api/treatment"),
        apiService.get("/api/dentist-schedule"),
      ]);

      const dentistList = dentistRes.data.filter(
        (d) => !d.deletedAt && !d.isDeleted
      );
      setDentists(dentistList);
      setTreatments(treatmentRes.data);

      const mapped = [];

      scheduleRes.data.forEach((schedule) => {
        const dentist = dentistList.find((d) => d._id === schedule.dentistID);
        if (!dentist) return;

        schedule.workingDays.forEach((day) => {
          const date = new Date(day.date);
          const room = day.room;
          day.availableTimes.forEach((slot) => {
            const [hour, minute] = slot.time.split(":").map(Number);
            const start = new Date(date);
            start.setHours(hour, minute, 0, 0);

            const end = new Date(start.getTime() + 30 * 60 * 1000);

            mapped.push({
              id: `${schedule._id}-${day.date}-${slot.time}`,
              title: `${dentist.name} (${
                slot.status === "1" ? "ว่าง" : "จองแล้ว"
              })`,
              start,
              end,
              dentistId: schedule.dentistID,
              dentistName: dentist.name,
              dentistPhoto: dentist.photo || null,
              dentistContact: dentist.contact || null,
              room: room,
              status: slot.status,
            });
          });
        });
      });

      setEvents(mapped);
    };

    fetchData();
  }, []);

 ✅ ปรับปรุง filterEvents ให้ทำงานตาม logic ใหม่
  const filterEvents = events.filter((e) => {
   ถ้าเลือกทันตแพทย์ ให้แสดงเฉพาะทันตแพทย์ที่เลือก
    const dentistMatch =
      selectedDentists.length === 0 || selectedDentists.includes(e.dentistId);

   ถ้าเลือกรายการรักษา ให้แสดงเฉพาะทันตแพทย์ที่ทำรายการรักษานั้นได้
    const treatmentMatch =
      selectedTreatments.length === 0 ||
      selectedTreatments.some((treatmentId) =>
        canDentistProvideTreatment(e.dentistId, treatmentId)
      );

    return dentistMatch && treatmentMatch;
  });

 ฟังก์ชันจัดกลุ่ม events ตามวันที่
  const groupEventsByDate = (events) => {
    const grouped = {};
    events.forEach((event) => {
      const dateKey = moment(event.start).format("YYYY-MM-DD");
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(event);
    });
    return grouped;
  };

 ฟังก์ชันสำหรับคลิกที่วันใน month view
  const handleSelectSlot = ({ start }) => {
    const dateKey = moment(start).format("YYYY-MM-DD");
    const dayEvents = filterEvents.filter(
      (event) => moment(event.start).format("YYYY-MM-DD") === dateKey
    );

    if (dayEvents.length > 0) {
      setSelectedDateEvents(dayEvents);
      setPopupDate(start);
      setShowEventPopup(true);
      setTimeout(() => setIsEventPopupVisible(true), 10);
    }
  };

 ฟังก์ชันสำหรับคลิก event โดยตรง
  const handleSelectEvent = (event) => {
    const dateKey = moment(event.start).format("YYYY-MM-DD");
    const dayEvents = filterEvents.filter(
      (e) => moment(e.start).format("YYYY-MM-DD") === dateKey
    );

    setSelectedDateEvents(dayEvents);
    setPopupDate(event.start);
    setShowEventPopup(true);
    setTimeout(() => setIsEventPopupVisible(true), 10);
  };

 เพิ่มใน handleCloseEventPopup
  const handleCloseEventPopup = () => {
    setIsEventPopupVisible(false);
    setTimeout(() => {
      setShowEventPopup(false);
      setSelectedSlotsToDelete([]);← เพิ่มบรรทัดนี้
    }, 300);
  };

  const handleShowAddDialog = () => {
   รีเซ็ตค่า form ก่อนเปิด
    setStartDate(null);
    setFromTime("09:00");
    setToTime("10:00");
    setAddDentist(null);
    setSelectedRoom(roomOptions[0]);เพิ่มการรีเซ็ตห้อง

   --- Logic ที่ถูกต้องสำหรับการเปิด ---
    setShowAddDialog(true);1. Render Modal
    setTimeout(() => setIsAddDialogVisible(true), 10);2. เริ่ม Animation
  };

  const handleCloseAddDialog = () => {
    setIsAddDialogVisible(false);1. เริ่ม Animation การปิด (opacity, scale กลับไปที่ 0)
    setTimeout(() => {
      setShowAddDialog(false);2. รอ Animation จบ (300ms) แล้วค่อยนำ Modal ออกจาก DOM
    }, 300);
  };

 src/pages/AppointmentCalendarPage.js

 ...

  const handleAddSlotsSubmit = async (e) => {
    e.preventDefault();

    if (!addDentist || !startDate || !fromTime || !toTime || !selectedRoom) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    const slots = slotTimes(fromTime, toTime);
    const formData = {
      dentistID: addDentist.value,
      date: startDate,
      slots,
      room: selectedRoom.value,
    };

    handleSaveConfirm(formData);
  };

  const dentistOptions = dentists
    .filter((d) => !d.deletedAt && !d.isDeleted)
    .map((d) => ({ value: d._id, label: d.name }));
  const treatmentOptions = treatments.map((t) => ({
    value: t._id,
    label: t.name,
  }));

  const handleConfirmSave = async () => {
    try {
      await apiService.post("/api/dentist-schedule/add-slots", pendingSaveData);

      handleCloseAddDialog();
      handleCloseSaveConfirm();
      toast.success("เพิ่มตารางเวลาสำเร็จ!");

      setTimeout(() => window.location.reload(), 400);
    } catch (error) {
      toast.error("เกิดข้อผิดพลาดในการเพิ่มตารางเวลา");
      console.error("Error adding slots:", error);
    }
  };

 ✅ ใช้ฟังก์ชันใหม่สำหรับแสดงรายการรักษา
  const displayTreatments = getDisplayTreatments();

  const modifiedModalContent = (
    <div className="overflow-y-auto max-h-[calc(80vh-100px)] p-6">
      {/* Header Controls */}
      <div className="mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleSelectAllAvailable}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-body"
            >
              <BsCheckAll />
              <span>
                {selectedSlotsToDelete.length ===
                selectedDateEvents.filter((e) => e.status === "1").length
                  ? "ยกเลิกเลือกทั้งหมด"
                  : "เลือกทั้งหมด (เฉพาะช่วงว่าง)"}
              </span>
            </button>

            {selectedSlotsToDelete.length > 0 && (
              <span className="text-sm text-gray-600 font-body">
                เลือกแล้ว {selectedSlotsToDelete.length} รายการ
              </span>
            )}
          </div>

          {selectedSlotsToDelete.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-body"
            >
              <BsTrash />
              <span>ลบที่เลือก ({selectedSlotsToDelete.length})</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {selectedDateEvents
          .sort((a, b) => moment(a.start).diff(moment(b.start)))
          .map((event, index) => {
            const dentistColor = getDentistColor(event.dentistId);
            const statusColor = event.status === "1" ? "#22C55E" : "#EF4444";
            const dentistTreatments = getDentistTreatments(event.dentistId);
            const canDelete = event.status === "1";สามารถลบได้เฉพาะ slot ที่ว่าง
            const isSelected = selectedSlotsToDelete.includes(event.id);

            return (
              <div
                key={event.id}
                className={`relative bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-300 ${
                  isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""
                }`}
              >
                {/* Delete Controls */}
                {canDelete && (
                  <div className="absolute top-2 right-2 flex items-center space-x-2">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) =>
                          handleSlotSelection(event.id, e.target.checked)
                        }
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="ml-2 text-xs text-gray-600 font-body">
                        เลือก
                      </span>
                    </label>
                  </div>
                )}

                {/* Status indicator for non-deletable slots */}
                {!canDelete && (
                  <div className="absolute top-2 right-2">
                    <span className="px-2 py-1 text-xs bg-red-100 text-red-600 rounded-full font-body">
                      ไม่สามารถลบได้
                    </span>
                  </div>
                )}

                {/* Dentist Header */}
                <div className="flex items-center justify-between mb-4 pr-16">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      {event.dentistPhoto ? (
                        <img
                          src={event.dentistPhoto}
                          alt={event.dentistName}
                          className="w-12 h-12 rounded-full object-cover border-3 border-white shadow-md"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center border-3 border-white shadow-md">
                          <BsPerson className="text-white text-lg" />
                        </div>
                      )}
                      <div
                        className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center"
                        style={{ backgroundColor: statusColor }}
                      >
                        {event.status === "1" ? (
                          <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                        ) : (
                          <BsX className="text-white text-xs" />
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-bold text-gray-800 font-body">
                          {event.dentistName}
                        </h3>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full text-white ${
                            event.status === "1" ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          {event.status === "1" ? "ว่าง" : "จองแล้ว"}
                        </span>
                      </div>

                      {/* Contact Info */}
                      {event.dentistContact && (
                        <div className="flex items-center space-x-3 text-xs text-gray-600">
                          {event.dentistContact.phone && (
                            <div className="flex items-center space-x-1">
                              <BsPhone className="text-blue-500" />
                              <span className="font-body">
                                {event.dentistContact.phone}
                              </span>
                            </div>
                          )}
                          {event.dentistContact.email && (
                            <div className="flex items-center space-x-1">
                              <BsEnvelope className="text-blue-500" />
                              <span className="font-body text-blue-600 truncate max-w-[120px]">
                                {event.dentistContact.email}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Time and Room Info */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="bg-blue-100 p-1.5 rounded-md">
                        <BsClock className="text-blue-600 text-sm" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 font-body">เวลา</p>
                        <p className="font-semibold text-gray-800 font-body text-sm">
                          {moment(event.start).format("HH:mm")} -{" "}
                          {moment(event.end).format("HH:mm")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="bg-purple-100 p-1.5 rounded-md">
                        <BsGeoAlt className="text-purple-600 text-sm" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 font-body">ห้อง</p>
                        <p className="font-semibold text-gray-800 font-body text-sm">
                          {event.room}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Treatment List */}
                {dentistTreatments.length > 0 && (
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <div className="flex items-center mb-3">
                      <div className="bg-pink-100 p-1.5 rounded-md mr-2 flex items-center justify-center">
                        <BsHeart className="text-pink-500 text-base" />
                      </div>
                      <p className="text-xs text-gray-600 font-body">
                        รายการรักษาที่ทำได้
                      </p>
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-body ml-auto">
                        {dentistTreatments.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {dentistTreatments.map((treatment) => (
                        <div
                          key={treatment._id}
                          className="flex items-center bg-gray-50 rounded px-3 py-1.5 border border-gray-200 text-sm font-body font-medium text-gray-700 shadow-sm hover:bg-gray-100 transition-all duration-200 cursor-pointer"
                          title={treatment.name}
                        >
                          {treatment.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );

 เพิ่ม Delete Confirmation Modal
  const deleteConfirmModal = showDeleteConfirmModal && (
    <div
      className={`fixed z-[10000] inset-0 flex items-center justify-center p-4 transition-opacity duration-300 ease-in-out ${
        isDeleteConfirmVisible
          ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
          : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`bg-white rounded-2xl shadow-xl w-full max-w-md transition-all duration-300 ease-in-out ${
          isDeleteConfirmVisible
            ? "scale-100 opacity-100"
            : "scale-95 opacity-0"
        }`}
      >
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="bg-red-100 p-3 rounded-full mr-4">
              <BsTrash className="text-red-600 text-xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 font-body">
              ยืนยันการลบ
            </h3>
          </div>

          <p className="text-gray-600 font-body mb-6">
            คุณต้องการลบ{" "}
            <span className="font-semibold text-red-600">
              {pendingDeleteSlots.length}
            </span>{" "}
            slot ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
          </p>

          <div className="flex justify-end space-x-3">
            <button
              onClick={handleCloseDeleteConfirm}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-body"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-body"
            >
              ยืนยันการลบ
            </button>
          </div>
        </div>
      </div>
    </div>
  );

 เพิ่ม Save Confirmation Modal
  const saveConfirmModal = showSaveConfirmModal && (
    <div
      className={`fixed z-[10000] inset-0 flex items-center justify-center p-4 transition-opacity duration-300 ease-in-out ${
        isSaveConfirmVisible
          ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
          : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className={`bg-white rounded-2xl shadow-xl w-full max-w-md transition-all duration-300 ease-in-out ${
          isSaveConfirmVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className="bg-green-100 p-3 rounded-full mr-4">
              <BsCheck className="text-green-600 text-xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 font-body">
              ยืนยันการบันทึก
            </h3>
          </div>

          <div className="text-gray-600 font-body mb-6">
            <p className="mb-2">คุณต้องการบันทึกข้อมูลนี้ใช่หรือไม่?</p>
            {pendingSaveData && (
              <div className="bg-gray-50 p-3 rounded-lg text-sm">
                <p>
                  <span className="font-semibold">วันที่:</span>{" "}
                  {new Date(pendingSaveData.date).toLocaleDateString("th-TH")}
                </p>
                <p>
                  <span className="font-semibold">จำนวน slot:</span>{" "}
                  {pendingSaveData.slots?.length} ช่วงเวลา
                </p>
                {pendingSaveData.slots && pendingSaveData.slots.length > 0 && (
                  <div className="mt-2">
                    <span className="font-semibold text-gray-600">
                      ช่วงเวลา:
                    </span>
                    <ul className="ml-4 mt-1 text-gray-600 list-disc text-sm">
                      {pendingSaveData.slots.map((start, i, arr) => {
                       หาเวลาสิ้นสุด (slot ถัดไป หรือ +30 นาที)
                        let endHour, endMin;
                        if (i < arr.length - 1) {
                          [endHour, endMin] = arr[i + 1].split(":").map(Number);
                        } else {
                         ช่องสุดท้าย +30 นาที
                          let [h, m] = start.split(":").map(Number);
                          m += 30;
                          if (m === 60) {
                            h++;
                            m = 0;
                          }
                          endHour = h;
                          endMin = m;
                        }
                        const showStart = `${start}`;
                        const showEnd = `${endHour
                          .toString()
                          .padStart(2, "0")}:${endMin
                          .toString()
                          .padStart(2, "0")}`;
                        return (
                          <li key={i}>
                            {showStart} - {showEnd}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <p>
                  <span className="font-semibold">ห้อง:</span>{" "}
                  {pendingSaveData.room}
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={handleCloseSaveConfirm}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-body"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirmSave}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-body"
            >
              ยืนยันการบันทึก
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full font-body textColor">
      <div className="w-80 bg-white p-5 shadow-lg rounded-lg flex-shrink-0 overflow-y-auto">
        {" "}
        <div className="flex justify-between items-center mb-10">
          <div className="relative">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
              ปฏิทินการนัดหมาย
            </h1>
            <p className="text-gray-500 text-sm mt-2 font-body">
              จัดการข้อมูลวันและวันที่ให้ผู้ป่วยเลือกในส่วนของแอปพลิเคชัน
            </p>
            <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
          </div>
        </div>
        <label className="text-sm font-semibold mb-1 block">ทันตแพทย์</label>
        <div className="mt-2 mb-4">
          {dentists.map((dentist, index) => (
            <label
              key={dentist._id}
              className="animate-fade-in-up flex items-center mb-2 cursor-pointer"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <input
                type="checkbox"
                checked={selectedDentists.includes(dentist._id)}
                onChange={(e) => {
                  const updated = e.target.checked
                    ? [...selectedDentists, dentist._id]
                    : selectedDentists.filter((id) => id !== dentist._id);
                  setSelectedDentists(updated);
                }}
                className="mr-2 w-4 h-4 accent-blue-500"
              />
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{
                    backgroundColor:
                      dentistColors[index % dentistColors.length],
                  }}
                ></span>
                {dentist.photo && (
                  <img
                    src={dentist.photo}
                    alt={dentist.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                )}
                <span>{dentist.name}</span>
              </span>
            </label>
          ))}
        </div>
        {/* Treatment Sort Options */}
        <div className="mb-4">
          <label className="text-sm font-semibold mb-2 block">
            เรียงรายการรักษาตาม
          </label>
          <select
            value={treatmentSort}
            onChange={(e) => setTreatmentSort(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="name">ชื่อรายการ (ก-ฮ)</option>
            <option value="price">ราคา (น้อย-มาก)</option>
            <option value="duration">ระยะเวลา (น้อย-มาก)</option>
          </select>
        </div>
        <label className="text-sm font-semibold mb-1 block">
          รายการรักษา
          {selectedDentists.length > 0 && (
            <span className="text-xs text-gray-500 ml-2">
              (แสดงเฉพาะที่ทันตแพทย์ที่เลือกทำได้)
            </span>
          )}
        </label>
        <div className="mt-2 mb-4">
          {displayTreatments.map((treatment) => {
           ✅ เช็คว่ามีทันตแพทย์คนไหนที่ทำรายการรักษานี้ได้บ้าง
            const availableDentists = dentists.filter((dentist) =>
              canDentistProvideTreatment(dentist._id, treatment._id)
            );

            return (
              <label
                key={treatment._id}
                className="animate-fade-in-up flex items-center mb-2 cursor-pointer"
                style={{ animationDelay: `${treatment._id * 80}ms` }}
              >
                <input
                  type="checkbox"
                  checked={selectedTreatments.includes(treatment._id)}
                  onChange={(e) => {
                    const updated = e.target.checked
                      ? [...selectedTreatments, treatment._id]
                      : selectedTreatments.filter((id) => id !== treatment._id);
                    setSelectedTreatments(updated);
                  }}
                  className="mr-2 w-4 h-4 accent-blue-500"
                />
                <div className="flex-1">
                  <div className="font-medium">{treatment.name}</div>
                  <div className="text-xs text-gray-500">
                    ฿{treatment.price?.toLocaleString()} • {treatment.duration}{" "}
                    นาที
                    {/* ✅ แสดงจำนวนทันตแพทย์ที่ทำได้ */}
                    <span className="ml-2 text-blue-600">
                      • {availableDentists.length} ทันตแพทย์
                    </span>
                  </div>
                </div>
              </label>
            );
          })}

          {/* ✅ แสดงข้อความเมื่อไม่มีรายการรักษา */}
          {displayTreatments.length === 0 && (
            <div className="text-center text-gray-500 text-sm py-4">
              ไม่มีรายการรักษาที่ทันตแพทย์ที่เลือกสามารถทำได้
            </div>
          )}
        </div>
        <button
          onClick={handleShowAddDialog}
          className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
        >
          <div className="flex items-center space-x-3">
            <BsPlus
              size={24}
              className="transition-transform group-hover:rotate-90 duration-300"
            />
            <span>เพิ่มข้อมูลการนัดหมาย</span>
          </div>
          <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
        </button>
      </div>

      {/* Calendar without zoom */}
      <div className="flex-1 bg-gray-50 p-6 overflow-auto animate-slide-in-right">
        {" "}
        <Calendar
          localizer={localizer}
          events={filterEvents}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 900 }}
          defaultView={Views.MONTH}
          views={{ day: true, week: true, month: true, agenda: true }}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          selectable={true}
          popup={false}
          messages={{
            today: "วันนี้",
            previous: "<",
            next: ">",
            month: "เดือน",
            week: "สัปดาห์",
            day: "วัน",
            agenda: "รายการ",
            showMore: (total) => `+${total} เพิ่มเติม`,
          }}
          eventPropGetter={(event) => {
            const dentistColor = getDentistColor(event.dentistId);
            const bgColor = hexToRgba(dentistColor, 0.5);
            const statusColor = event.status === "1" ? "#22C55E" : "#EF4444";

            return {
              style: {
                backgroundColor: bgColor,
                borderLeft: `5px solid ${statusColor}`,
                color: "#111",
                borderRadius: "8px",
                padding: "4px",
                fontFamily: "var(--font-body)",
                cursor: "pointer",
              },
            };
          }}
          components={{
            event: ({ event }) => (
              <div className="cursor-pointer">
                <div className="flex items-center gap-1">
                  {event.dentistPhoto && (
                    <img
                      src={event.dentistPhoto}
                      alt={event.dentistName}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                  )}
                  <strong className="font-semibold font-body text-xs">
                    {event.dentistName}
                  </strong>
                </div>
                <div className="text-xs font-body">
                  {moment(event.start).format("HH:mm")}
                </div>
              </div>
            ),
          }}
        />
      </div>

      {/* Custom Event Details Popup with enhanced dentist info */}
      {showEventPopup && (
        <div className="fixed z-9999 inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[100vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isEventPopupVisible
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0"
            }`}
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold font-body">
                  รายละเอียดการนัดหมาย
                </h2>
                <p className="text-blue-100 font-body text-sm mt-1">
                  {moment(popupDate).format("DD MMMM YYYY")}
                </p>
              </div>
              <button
                onClick={handleCloseEventPopup}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300"
              >
                <BsX className="text-xl" />
              </button>
            </div>

            {/* Modified Content with Delete Functionality */}
            {modifiedModalContent}

            {/* Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 flex justify-end rounded-b-2xl border-t border-gray-200">
              <button
                onClick={handleCloseEventPopup}
                className="px-6 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-md font-semibold font-body text-sm"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Slot Dialog */}
      {showAddDialog && (
        <div
          className={`
            fixed z-50 inset-0 flex items-center justify-center p-4
            transition-opacity duration-300 ease-in-out
            ${
              isAddDialogVisible
                ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
                : "opacity-0 pointer-events-none"pointer-events-none เพื่อไม่ให้คลิกได้ตอนกำลังจะหายไป
            }
          `}
        >
          {" "}
          <form
            onSubmit={handleAddSlotsSubmit}
            className={`
              bg-white rounded-2xl shadow-xl px-8 py-6 w-full max-w-md border border-gray-200 font-body
              transition-all duration-300 ease-in-out
              ${
                isAddDialogVisible
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0"
              }
            `}
          >
            <h2 className="text-xl font-semibold text-teal-700 mb-5">
              เพิ่มข้อมูลการนัดหมาย
            </h2>

            <div className="mb-4">
              <label className="font-medium text-gray-700 mb-1 block">
                เลือกวันที่
              </label>
              <input
                type="date"
                required
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-teal-300 outline-none"
                value={startDate || ""}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="mb-4 flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  เวลาเริ่ม
                </label>
                <input
                  type="time"
                  required
                  value={fromTime}
                  onChange={(e) => setFromTime(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-teal-300"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  เวลาสิ้นสุด
                </label>
                <input
                  type="time"
                  required
                  value={toTime}
                  onChange={(e) => setToTime(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-teal-300"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เลือกหมอ
              </label>
              <Select
                options={dentistOptions}
                value={addDentist}
                onChange={setAddDentist}
                theme={(t) => ({
                  ...t,
                  borderRadius: 8,
                  colors: {
                    ...t.colors,
                    primary25: "#E0F2F1",
                    primary: "#14B8A6",
                  },
                })}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เลือกห้อง
              </label>
              <Select
                options={roomOptions}
                value={selectedRoom}
                onChange={setSelectedRoom}
                theme={(t) => ({
                  ...t,
                  borderRadius: 8,
                  colors: {
                    ...t.colors,
                    primary25: "#E0F2F1",
                    primary: "#14B8A6",
                  },
                })}
              />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={handleCloseAddDialog}👈 **จุดแก้ไขที่ 2:** ใช้ฟังก์ชันปิดใหม่
                className="btn btn-outline font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="btn btn-primary text-white font-semibold"
              >
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteConfirmModal}
      {saveConfirmModal}

      <style>{`
        @keyframes slideInFromLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-slide-in-left {
          animation: slideInFromLeft 0.7s ease-out forwards;
        }

        .animate-slide-in-right {
          animation: slideInFromRight 0.7s ease-out forwards;
          animation-delay: 0.1s; /* ทำให้ปฏิทินขยับช้ากว่า sidebar เล็กน้อย */
        }
      `}</style>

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
    </div>
  );
};

export default AppointmentCalendarPage;
