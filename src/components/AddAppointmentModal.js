import React, { useState, useEffect, useRef } from "react";
import Select from "react-select";
import apiService from "../api"; 
import { toast } from "react-toastify";
import {
  BsX,
  BsSearch,
  BsPerson,
  BsQuestion,
  BsCalendar,
  BsClock,
  BsChevronDown,
  BsFileText,
  BsPhone,
  BsEnvelope, 
  BsPlus, 
} from "react-icons/bs";

const AddAppointmentModal = ({
  isOpen,
  onClose,
  initialPatient = null,
  onSaveSuccess,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const searchRef = useRef(null);

  const [patients, setPatients] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [dentists, setDentists] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [selectedDentist, setSelectedDentist] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableTimes, setAvailableTimes] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setIsVisible(true), 10); 

      const fetchData = async () => {
        setLoading(true);
        try {
          const [patientsRes, treatmentsRes, dentistsRes] = await Promise.all([
            apiService.get("/api/users/status/0"),
            apiService.get("/api/treatment"),
            apiService.get("/api/dentist"),
          ]);
          setPatients(patientsRes.data);
          setTreatments(treatmentsRes.data);
          setDentists(dentistsRes.data);

          if (initialPatient) {
            const foundPatient = patientsRes.data.find(
              (p) => p._id === initialPatient.id
            );
            if (foundPatient) {
              handlePatientSelect(foundPatient);
            }
          }
        } catch (error) {
          toast.error("ไม่สามารถโหลดข้อมูลสำหรับสร้างนัดหมายได้");
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen, initialPatient]); 

  useEffect(() => {
    if (!initialPatient) {
      const timer = setTimeout(() => {
        if (searchQuery.trim()) {
          const filtered = patients.filter(
            (p) =>
              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.tel?.includes(searchQuery)
          );
          setFilteredPatients(filtered);
          setShowPatientDropdown(true);
        } else {
          setShowPatientDropdown(false);
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, patients, initialPatient]);

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setSearchQuery(patient.name);
    setShowPatientDropdown(false);
  };

  const handleTreatmentSelect = (treatmentId) => {
    const treatment = treatments.find((t) => t._id === treatmentId);
    setSelectedTreatment(treatment);
   Reset dentist and subsequent selections
    setSelectedDentist(null);
    setAvailableDates([]);
    setSelectedDate("");
    setAvailableTimes([]);
    setSelectedTime("");
  };

  const handleDentistSelect = async (dentistId) => {
    const dentist = dentists.find((d) => d._id === dentistId);
    setSelectedDentist(dentist);
   Reset date and time
    setSelectedDate("");
    setAvailableTimes([]);
    setSelectedTime("");

    setLoading(true);
    try {
      const response = await apiService.get("/api/dentist-schedule", {
        params: { dentistID: dentistId },
      });
      const schedule = response.data.find((s) => s.dentistID === dentistId);
      const dates = schedule
        ? schedule.workingDays
            .filter(
              (day) =>
                day.availableTimes.some((t) => t.status === "1") &&
                new Date(day.date) >= new Date(new Date().setHours(0, 0, 0, 0))Compare date only
            )
            .map((day) => new Date(day.date).toISOString().split("T")[0])
        : [];
      setAvailableDates(dates);
    } catch (error) {
      toast.error("ไม่สามารถโหลดตารางเวลาของทันตแพทย์ได้");
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = async (date) => {
    setSelectedDate(date);
   Reset time
    setSelectedTime("");
    setLoading(true);
    try {
      const response = await apiService.get("/api/dentist-schedule", {
        params: { dentistID: selectedDentist._id },
      });
      const schedule = response.data.find(
        (s) => s.dentistID === selectedDentist._id
      );
      const daySchedule = schedule.workingDays.find(
        (d) => new Date(d.date).toISOString().split("T")[0] === date
      );
      if (daySchedule) {
        const times = daySchedule.availableTimes
          .filter((t) => t.status === "1")
          .map((t) => t.time);
        setAvailableTimes(times);
        setSelectedRoom(daySchedule.room);
      } else {
        setAvailableTimes([]);
      }
    } catch (error) {
      toast.error("ไม่สามารถโหลดเวลาที่ว่างได้");
      setAvailableTimes([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSearchQuery("");
    setSelectedPatient(null);
    setSelectedTreatment(null);
    setSelectedDentist(null);
    setSelectedDate("");
    setSelectedTime("");
    setAvailableDates([]);
    setAvailableTimes([]);
   If there's an initial patient, reset to it
    if (initialPatient) {
      const foundPatient = patients.find((p) => p._id === initialPatient.id);
      if (foundPatient) handlePatientSelect(foundPatient);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
      resetForm();
    }, 300);
  };

  const handleSaveAppointment = async () => {
   Validation
    if (
      !selectedPatient ||
      !selectedTreatment ||
      !selectedDentist ||
      !selectedDate ||
      !selectedTime
    ) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    setLoading(true);
    const appointmentData = {
      userID: selectedPatient._id,
      treatmentID: selectedTreatment._id,
      dentistID: selectedDentist._id,
      room: selectedRoom,
      dateTime: `${selectedDate}T${selectedTime}`,
      totalPrice: selectedTreatment.price,
      duration: selectedTreatment.duration,
      status: "อนุมัติแล้ว",หรือ "กำลังพิจารณา" ตามที่คุณต้องการ
    };

    try {
      await apiService.post("/api/appointments", appointmentData);
      toast.success("เพิ่มการนัดหมายสำเร็จ");
      if (onSaveSuccess) onSaveSuccess();
      handleClose();
    } catch (error) {
      toast.error("ไม่สามารถเพิ่มการนัดหมายได้");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-9999 p-4 modal-backdrop">
      <div className="bg-white mt-10 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto scrollbar-hide modal-content">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex z-50 justify-between items-center rounded-t-3xl backdrop-blur-sm">
          <div>
            <h3 className="font-bold text-2xl text-gray-800 font-body">
              เพิ่มการนัดหมายใหม่
            </h3>
            <p className="text-gray-500 text-sm mt-1 font-body">
              กรุณากรอกข้อมูลการนัดหมายด้านล่าง
            </p>
          </div>
          <button
            onClick={handleClose}👈 แก้ไขตรงนี้
            className="p-3 hover:bg-gray-100 rounded-full transition-colors"
          >
            <BsX size={28} />
          </button>
        </div>

        <div className="px-8 py-8 space-y-8">
          {/* Patient Selection */}
          <div className="relative" ref={searchRef}>
            <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
              <BsPerson className="mr-2 text-blue-500" />
              เลือกคนไข้
            </label>
            <div className="relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อ, เบอร์โทร, หรืออีเมลคนไข้..."
                className="w-full pl-12 pr-4 py-2.5 border text-black border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowPatientDropdown(true)}
              />
            </div>

            {showPatientDropdown && filteredPatients.length > 0 && (
              <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-xl mt-2 max-h-80 overflow-y-auto shadow-2xl">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient._id}
                    onClick={() => handlePatientSelect(patient)}
                    className="px-6 py-4 hover:bg-blue-50 cursor-pointer flex items-center space-x-4 transition-colors border-b border-gray-100 last:border-b-0"
                  >
                    <img
                      src={
                        patient.profilePic || "/images/defaultProfilePic.png"
                      }
                      alt={patient.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-gray-200"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 font-body">
                        {patient.name}
                      </p>
                      <div className="flex items-center text-gray-500 text-sm space-x-4">
                        <span className="flex items-center">
                          <BsPhone className="mr-1" />
                          {patient.tel}
                        </span>
                        {patient.email && (
                          <span className="flex items-center">
                            <BsEnvelope className="mr-1" />
                            {patient.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Treatment Selection */}
          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
              <BsQuestion className="mr-2 text-green-500" />
              เลือกรายการรักษา
            </label>
            <select
              onChange={(e) => handleTreatmentSelect(e.target.value)}
              className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
              value={selectedTreatment?._id || ""}
            >
              <option value="">เลือกการรักษา</option>
              {treatments.map((treatment) => (
                <option key={treatment._id} value={treatment._id}>
                  {treatment.name} - ฿{treatment.price?.toLocaleString()} (
                  {treatment.duration} นาที)
                </option>
              ))}
            </select>

            {/* ลูกศร dropdown */}
            <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
              <BsChevronDown />
            </div>
          </div>

          {/* Dentist Selection */}
          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
              <BsPerson className="mr-2 text-purple-500" />
              เลือกทันตแพทย์
            </label>
            <select
              onChange={(e) => handleDentistSelect(e.target.value)}
              className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
              value={selectedDentist?._id || ""}
              disabled={!selectedTreatment}
            >
              <option value="">เลือกทันตแพทย์</option>
              {dentists.map((dentist) => (
                <option key={dentist._id} value={dentist._id}>
                  {dentist.name}
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
              <BsChevronDown />
            </div>
          </div>

          {/* Date Selection */}
          {/* Date Selection */}
          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
              <BsCalendar className="mr-2 text-orange-500" />
              เลือกวันที่
            </label>
            <div className="relative">
              <input
                type="date"
                className="w-full pl-12 pr-4 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 font-body text-base"
                value={selectedDate}
                onChange={(e) => handleDateSelect(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                disabled={!selectedDentist}
              />
              <BsCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            {/* แสดงวันที่ที่มีเวลาว่าง */}
            {selectedDentist && (
              <div className="mt-3 flex flex-wrap gap-2">
                {availableDates.map((date) => (
                  <button
                    key={date}
                    onClick={() => handleDateSelect(date)}
                    className={`px-3 py-1 font-body text-sm rounded-lg border ${
                      selectedDate === date
                        ? "bg-blue-500 text-white border-blue-500"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50"
                    }`}
                  >
                    {new Date(date).toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "short",
                    })}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Time Selection */}
          <div className="relative">
            <label className="block text-sm font-bold text-gray-700 mb-3 font-body flex items-center">
              <BsClock className="mr-2 text-red-500" />
              เลือกเวลา
            </label>
            <select
              className="w-full pl-13 pr-12 py-2.5 border text-gray-500 border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body text-base appearance-none"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              disabled={availableTimes.length === 0}
            >
              <option value="">เลือกเวลา</option>
              {availableTimes.map((time, index) => (
                <option key={index} value={time}>
                  {time} น.
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-12 pointer-events-none text-gray-500">
              <BsChevronDown />
            </div>
            {selectedDentist && selectedDate && availableTimes.length === 0 && (
              <p className="text-red-500 text-sm mt-2 font-body">
                ไม่มีช่วงเวลาว่างในวันที่เลือก
              </p>
            )}
          </div>

          {/* Appointment Overview */}
          {selectedPatient &&
            selectedTreatment &&
            selectedDentist &&
            selectedDate &&
            selectedTime && (
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-8 border border-blue-200 shadow-lg">
                <h4 className="font-bold text-xl text-blue-800 mb-6 font-body flex items-center">
                  <BsFileText className="mr-3 text-blue-600" />
                  ภาพรวมการนัดหมาย
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={
                          selectedPatient.profilePic ||
                          "/images/defaultProfilePic.png"
                        }
                        alt={selectedPatient.name}
                        className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                      />
                      <div>
                        <p className="text-gray-600 text-sm font-body">คนไข้</p>
                        <p className="font-bold text-lg text-gray-800 font-body">
                          {selectedPatient.name}
                        </p>
                        <p className="text-gray-500 text-sm font-body">
                          {selectedPatient.tel}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-body">การรักษา</span>
                      <span className="font-semibold text-gray-800 font-body">
                        {selectedTreatment.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-body">ทันตแพทย์</span>
                      <span className="font-semibold text-gray-800 font-body">
                        {selectedDentist.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-body">วันที่</span>
                      <span className="font-semibold text-gray-800 font-body">
                        {new Date(selectedDate).toLocaleDateString("th-TH")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-body">เวลา</span>
                      <span className="font-semibold text-gray-800 font-body">
                        {selectedTime} น.
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-body">ห้อง</span>
                      <span className="font-semibold text-gray-800 font-body">
                        {selectedRoom}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-3">
                      <span className="text-gray-600 font-body">ราคา</span>
                      <span className="font-bold text-2xl text-green-600 font-body">
                        ฿{selectedTreatment.price?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-8 py-6 flex justify-end space-x-4 rounded-b-3xl border-t border-gray-200">
          <button
            type="button"
            onClick={handleClose}👈 แก้ไขตรงนี้
            className="px-8 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors font-body font-semibold"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSaveAppointment}
            disabled={
              !selectedPatient ||
              !selectedTreatment ||
              !selectedDentist ||
              !selectedDate ||
              !selectedTime ||
              loading
            }
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl transition-all duration-300 font-body font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              <>
                <BsPlus />
                <span>เพิ่มการนัดหมาย</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAppointmentModal;
