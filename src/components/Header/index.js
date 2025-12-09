// D:\Project\studio-dental-project-webapp\src\components\Header\index.js

import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Transition } from "@headlessui/react";
import DropdownNotification from "./DropdownNotification";
import DropdownUser from "./DropdownUser";
import LogoIcon from "../../images/logo/logo.png";
import PersonModal from "../PersonModal";
import { BsSearch, BsPerson } from "react-icons/bs";
import { searchAll } from "../../api";
import apiService from "../../api";
import PatientDetailModal from "../PatientDetailModal";
import { useToast } from "react-toastify";
import { toast } from "react-toastify";

// ✅ Import DentistModal components จากหน้า Dentist
import {
  BsPhone,
  BsEnvelope,
  BsCalendar,
  BsClipboardData,
  BsHeart,
  BsX,
} from "react-icons/bs";
import AddAppointmentModal from "../AddAppointmentModal";✅ 1. Import AddAppointmentModal

export default function Header({ sidebarOpen, setSidebarOpen }) {
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const wrapperRef = useRef();
  const navigate = useNavigate();

 ✅ เพิ่ม state สำหรับข้อมูลเพิ่มเติม
  const [treatments, setTreatments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dentists, setDentists] = useState([]);✅ เพิ่ม dentists
  const [patients, setPatients] = useState([]);✅ เพิ่ม patients

 ✅ 2. State สำหรับ PatientDetailModal (เลียนแบบจากหน้า Patient.js)
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isPatientModalVisible, setIsPatientModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [patientData, setPatientData] = useState({});state สำหรับเก็บข้อมูลตอนแก้ไข

 ✅ เพิ่ม states สำหรับ dentist modal
  const [selectedDentist, setSelectedDentist] = useState(null);
  const [isDentistModalOpen, setIsDentistModalOpen] = useState(false);
  const [isDentistModalVisible, setIsDentistModalVisible] = useState(false);
  const [selectedTreatments, setSelectedTreatments] = useState([]);

  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] =
    useState(false);
  const [appointmentTargetPatient, setAppointmentTargetPatient] =
    useState(null);
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [treatmentRes, appointmentRes, dentistRes, patientRes] =
        await Promise.all([
          apiService.get("/api/treatment"),
          apiService.get("/api/appointments/all"),
          apiService.get("/api/dentist"),
          apiService.get("/api/users/status/0"),
        ]);

     ... (ส่วนประมวลผลข้อมูลเหมือนเดิม) ...
      const treatmentList = treatmentRes.data;
      const appointmentList = appointmentRes.data;
      const dentistList = dentistRes.data;
      const patientList = patientRes.data;

      const treatmentMap = {};
      treatmentList.forEach((treatment) => {
        treatmentMap[treatment._id] = treatment;
      });

      const enhancedDentists = dentistList.map((dentist) => {
        const dentistAppointments = appointmentList.filter(
          (appointment) => appointment.dentistID === dentist._id
        );
       ...enhancement logic...
        return {
          ...dentist,
         ...other properties
        };
      });

      setTreatments(treatmentList);
      setAppointments(appointmentList);
      setDentists(enhancedDentists);
      setPatients(patientList);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลเริ่มต้นได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);
 ✅ ดึงข้อมูลทั้งหมดเมื่อ component mount
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [treatmentRes, appointmentRes, dentistRes, patientRes] =
          await Promise.all([
            apiService.get("/api/treatment"),
            apiService.get("/api/appointments/all"),
            apiService.get("/api/dentist"),✅ ดึงข้อมูลทันตแพทย์ทั้งหมด
            apiService.get("/api/users/status/0"),✅ ดึงข้อมูลผู้ป่วยทั้งหมด
          ]);

        const treatmentList = treatmentRes.data;
        const appointmentList = appointmentRes.data;
        const dentistList = dentistRes.data;
        const patientList = patientRes.data;

       ✅ สร้าง treatment mapping
        const treatmentMap = {};
        treatmentList.forEach((treatment) => {
          treatmentMap[treatment._id] = treatment;
        });

       ✅ Enhanced dentist data เหมือนหน้า Dentist
        const enhancedDentists = dentistList.map((dentist) => {
          const dentistTreatments = dentist.treatmentID
            ? dentist.treatmentID
                .map((treatmentId) => treatmentMap[treatmentId])
                .filter(Boolean)
            : [];

          const dentistAppointments = appointmentList.filter(
            (appointment) => appointment.dentistID === dentist._id
          );

          const completedTreatments = dentistAppointments.filter(
            (appointment) => appointment.status === "เคลียร์แล้ว"
          ).length;

          const upcomingAppointments = dentistAppointments.filter(
            (appointment) =>
              appointment.status === "อนุมัติแล้ว" &&
              new Date(appointment.dateTime) > new Date()
          ).length;

          const latestAppointment = dentistAppointments
            .filter((appointment) => appointment.status === "เคลียร์แล้ว")
            .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];

          return {
            ...dentist,
            treatmentDetails: dentistTreatments,
            totalAppointments: dentistAppointments.length,
            completedTreatments,
            upcomingAppointments,
            latestTreatmentName: latestAppointment
              ? treatmentMap[latestAppointment.treatmentID]?.name || "ไม่ระบุ"
              : "ไม่มีการรักษา",
            latestTreatmentDate: latestAppointment
              ? latestAppointment.dateTime
              : null,
            appointments: dentistAppointments,
          };
        });

        setTreatments(treatmentList);
        setAppointments(appointmentList);
        setDentists(enhancedDentists);
        setPatients(patientList);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchAllData();
  }, []);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setCurrentUser(null);
          return;
        }
        const res = await apiService.post("/userdata", { token });
        setCurrentUser(res.data.user);
      } catch (err) {
        setCurrentUser(null);
      }
    };
    fetchMe();
  }, []);

 ✅ แก้ไข handleSearch ให้ใช้ข้อมูลที่เตรียมไว้แล้ว
  const handleSearch = async (query) => {
    if (query.length < 2) return;
    setLoading(true);
    try {
     ✅ ค้นหาจากข้อมูลที่ดึงมาแล้ว
      const searchResults = [];

     ค้นหาผู้ป่วย
      const matchedPatients = patients
        .filter(
          (patient) =>
            patient.name.toLowerCase().includes(query.toLowerCase()) ||
            patient.email?.toLowerCase().includes(query.toLowerCase()) ||
            patient.tel?.includes(query)
        )
        .map((patient) => ({ ...patient, type: "patient" }));

     ค้นหาทันตแพทย์
      const matchedDentists = dentists
        .filter(
          (dentist) =>
            dentist.name.toLowerCase().includes(query.toLowerCase()) ||
            dentist.contact?.email
              ?.toLowerCase()
              .includes(query.toLowerCase()) ||
            dentist.contact?.phone?.includes(query)
        )
        .map((dentist) => ({ ...dentist, type: "dentist" }));

      searchResults.push(...matchedPatients, ...matchedDentists);

      setFilteredList(searchResults);
      setShowDropdown(searchResults.length > 0);
    } catch (error) {
      console.error("Search error:", error);
      setFilteredList([]);
      setShowDropdown(false);
    } finally {
      setLoading(false);
    }
  };

 Debounced search
  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (search.trim() === "") {
        setFilteredList([]);
        setShowDropdown(false);
        return;
      }
      handleSearch(search.trim());
    }, 300);
    return () => clearTimeout(delayedSearch);
  }, [search, patients, dentists]);✅ เพิ่ม dependencies

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

 ✅ แก้ไข handleSelect ให้เปิด modal ที่ถูกต้อง
  const handleSelect = async (item) => {
    setShowDropdown(false);
    setSearch("");

    try {
      if (item.type === "patient") {
       เปลี่ยนมาเรียกฟังก์ชันเปิด PatientDetailModal
        await handleOpenPatientModal(item._id);
      } else if (item.type === "dentist") {
        await handleOpenDentistModal(item._id);
      }
    } catch (error) {
      console.error("Error selecting item:", error);
    }
  };

 ✅ ฟังก์ชันเปิด dentist modal เหมือนหน้า Dentist
  const handleOpenDentistModal = async (dentistId) => {
    try {
      setLoading(true);
      const dentist = dentists.find((d) => d._id === dentistId);

      if (!dentist) {
        console.error("ไม่พบข้อมูลทันตแพทย์");
        return;
      }

      const dentistAppointments = appointments.filter(
        (appointment) => appointment.dentistID === dentistId
      );

      const totalTreatments = dentistAppointments.filter(
        (appointment) => appointment.status === "เคลียร์แล้ว"
      ).length;

      const latestTreatment = dentistAppointments
        .filter((appointment) => appointment.status === "เคลียร์แล้ว")
        .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];

      setSelectedDentist({
        ...dentist,
        totalTreatments,
        latestTreatment,
        appointmentHistory: dentistAppointments
          .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))
          .slice(0, 10),
      });

      setSelectedTreatments(dentist.treatmentID || []);
      setIsDentistModalOpen(true);
      setTimeout(() => setIsDentistModalVisible(true), 10);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error fetching dentist details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPatientModal = async (patientId) => {
    try {
      setLoading(true);
     หาข้อมูลผู้ป่วยจาก state ที่ fetch มาแล้ว
      const patientDetail = patients.find((p) => p._id === patientId);

      if (!patientDetail) {
        console.error("ไม่พบข้อมูลผู้ป่วย");
        setLoading(false);
        return;
      }

     หาข้อมูล appointments ของผู้ป่วยคนนี้จาก state `appointments` ทั้งหมด
      const patientAppointments = appointments
        .filter((app) => app.userID === patientId && app.status !== "ยกเลิก")
        .sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));เรียงจากล่าสุด

     คำนวณสถิติ
      const totalAppointments = patientAppointments.length;
      const upcomingAppointments = patientAppointments.filter(
        (app) =>
          new Date(app.dateTime) > new Date() && app.status === "อนุมัติแล้ว"
      ).length;
      const latestAppointment = patientAppointments[0];

      const enhancedPatientDetail = {
        ...patientDetail,
        appointments: patientAppointments,
        totalAppointments,
        upcomingAppointments,
        latestAppointmentDate: latestAppointment
          ? latestAppointment.dateTime
          : null,
      };

      setSelectedPatient(enhancedPatientDetail);
      setPatientData(enhancedPatientDetail);สำหรับโหมดแก้ไข
      setIsPatientModalOpen(true);
      setTimeout(() => setIsPatientModalVisible(true), 10);
      setIsEditMode(false);
    } catch (error) {
      console.error("Error opening patient modal:", error);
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
 ✅ ฟังก์ชันปิด modal
  const handleCloseModal = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      setShowModal(false);
      setSelectedPerson(null);
      setSelectedType(null);
    }, 300);
  };

  const handleCloseDentistModal = () => {
    setIsDentistModalVisible(false);
    setTimeout(() => {
      setIsDentistModalOpen(false);
      setSelectedDentist(null);
      setIsEditMode(false);
    }, 300);
  };

 ✅ ฟังก์ชันอื่นๆ สำหรับ dentist modal
  const handleEdit = () => {
    setIsEditMode(true);
  };

  const handleSaveDentist = async () => {
    try {
      setLoading(true);
      const updatedData = {
        name: selectedDentist.name,
        contact: selectedDentist.contact,
        treatmentID: selectedTreatments,
      };

      await apiService.put(`/api/dentist/${selectedDentist._id}`, updatedData);
      setIsEditMode(false);
     Refresh data
      window.location.reload();
    } catch (error) {
      console.error("Error saving dentist:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPersonDisplayData = (item) => {
    if (item.type === "patient") {
      return {
        name: item.name,
        contact: item.email || item.tel || "-",
        profilePic: item.profilePic,
      };
    } else if (item.type === "dentist") {
      const phone = item.contact?.phone || item.phone || item.tel || null;
      const email = item.contact?.email || item.email || null;
      const contact = phone || email || "-";
      return {
        name: item.name,
        contact: contact,
        profilePic: item.photo || item.profilePic || item.image,
      };
    }
    return { name: item.name, contact: "-", profilePic: null };
  };

 ✅ Helper functions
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

  const handleCreateAppointmentClick = (patient) => {
   ปิด PatientDetailModal ก่อน
    handleClosePatientModal();

   ตั้งค่าผู้ป่วยเป้าหมาย
    setAppointmentTargetPatient({
      id: patient._id,
      name: patient.name,
    });

   เปิด AddAppointmentModal (หน่วงเวลาเล็กน้อยเพื่อให้ UI ลื่นไหล)
    setTimeout(() => {
      setIsAddAppointmentModalOpen(true);
    }, 300);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      อนุมัติแล้ว: "bg-green-100 text-green-800",
      กำลังพิจารณา: "bg-yellow-100 text-yellow-800",
      ยกเลิก: "bg-red-100 text-red-800",
      เคลียร์แล้ว: "bg-blue-100 text-blue-800",
      ไม่มีการรักษา: "bg-gray-100 text-gray-800",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium font-body ${
          statusConfig[status] || statusConfig["ไม่มีการรักษา"]
        }`}
      >
        {status}
      </span>
    );
  };

  const handleChangePatient = (e) => {
    const { name, value } = e.target;
    setPatientData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSavePatient = async () => {
    try {
      setLoading(true);
      await apiService.put(`/api/user/${selectedPatient._id}`, patientData);
      handleClosePatientModal();
     ควรจะอัปเดต state แทนการ reload แต่เพื่อความง่าย ใช้ reload ไปก่อน
      window.location.reload();
    } catch (error) {
      console.error("Error saving patient:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-999 flex w-full bg-white drop-shadow-1 dark:bg-boxdark dark:drop-shadow-none">
        <div className="flex flex-grow items-center justify-between px-4 py-4 shadow-2 md:px-6 2xl:px-11">
          <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
            <button
              aria-controls="sidebar"
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(!sidebarOpen);
              }}
              className="z-99999 block rounded-sm border border-stroke bg-white p-1.5 shadow-sm dark:border-strokedark dark:bg-boxdark lg:hidden"
            >
              <span className="relative block h-5.5 w-5.5 cursor-pointer">
                <span className="du-block absolute right-0 h-full w-full">
                  <span
                    className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-[0] duration-200 ease-in-out dark:bg-white ${
                      !sidebarOpen && "!w-full delay-300"
                    }`}
                  ></span>
                  <span
                    className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-150 duration-200 ease-in-out dark:bg-white ${
                      !sidebarOpen && "delay-400 !w-full"
                    }`}
                  ></span>
                  <span
                    className={`relative left-0 top-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-200 duration-200 ease-in-out dark:bg-white ${
                      !sidebarOpen && "!w-full delay-500"
                    }`}
                  ></span>
                </span>
                <span className="absolute right-0 h-full w-full rotate-45">
                  <span
                    className={`absolute left-2.5 top-0 block h-full w-0.5 rounded-sm bg-black delay-300 duration-200 ease-in-out dark:bg-white ${
                      !sidebarOpen && "!h-0 !delay-[0]"
                    }`}
                  ></span>
                  <span
                    className={`delay-400 absolute left-0 top-2.5 block h-0.5 w-full rounded-sm bg-black duration-200 ease-in-out dark:bg-white ${
                      !sidebarOpen && "!h-0 !delay-200"
                    }`}
                  ></span>
                </span>
              </span>
            </button>

            <Link className="block flex-shrink-0 lg:hidden" to="/dashboard">
              <img src={LogoIcon} className="h-12 w-12" alt="Logo" />
            </Link>
          </div>

          <div
            className="hidden sm:block bg-gray-100 p-3 rounded-md relative"
            ref={wrapperRef}
          >
            <div className="relative">
              <button className="absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none">
                <BsSearch
                  size="20"
                  className="fill-body hover:fill-primary text-gray-500"
                />
              </button>
              <input
                type="text"
                placeholder="ค้นหาผู้ป่วย/ทันตแพทย์..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() =>
                  search && setShowDropdown(filteredList.length > 0)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredList.length > 0)
                    handleSelect(filteredList[0]);
                }}
                className="w-full bg-transparent font-body pl-9 pr-4 text-black font-light focus:outline-none xl:w-125"
                autoComplete="off"
              />

              {loading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}

              <Transition
                show={showDropdown}
                as={React.Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <div className="absolute left-0 z-1000 top-12 bg-white border border-gray-300 rounded-md shadow-xl w-full overflow-hidden max-h-80 overflow-y-auto origin-top">
                  {filteredList.length > 0 ? (
                    filteredList.map((item, index) => {
                      const displayData = getPersonDisplayData(item);
                      return (
                        <div
                          key={`${item.type}-${item._id}-${index}`}
                          className="px-4 py-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                          onClick={() => handleSelect(item)}
                        >
                          <div className="flex items-center space-x-3">
                            <img
                              src={
                                displayData.profilePic ||
                                "/images/default-profile.png"
                              }
                              alt={displayData.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-body font-medium text-gray-900 truncate">
                                {displayData.name}
                              </p>
                              <p className="font-body text-sm text-gray-500 truncate">
                                {displayData.contact}
                              </p>
                            </div>
                            <div className="flex items-center space-x-1">
                              {item.type === "patient" ? (
                                <BsPerson className="text-blue-500" size={16} />
                              ) : (
                                <svg
                                  className="w-4 h-4 text-green-500"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                              <span className="text-xs text-gray-400 font-body bg-gray-100 px-2 py-1 rounded-full">
                                {item.type === "patient"
                                  ? "ผู้ป่วย"
                                  : "ทันตแพทย์"}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="px-4 py-3 text-gray-500 text-center font-body">
                      {loading ? "กำลังค้นหา..." : "ไม่พบผลลัพธ์"}
                    </div>
                  )}
                </div>
              </Transition>
            </div>
          </div>

          <div className="flex items-center gap-3 2xsm:gap-7">
            <ul className="flex items-center gap-2 2xsm:gap-4">
              <DropdownNotification />
            </ul>
            <DropdownUser key={localStorage.getItem("token")} />
          </div>
        </div>
      </header>

      {/* ✅ PersonModal สำหรับผู้ป่วย */}
      {isPatientModalOpen && selectedPatient && (
        <PatientDetailModal
          isOpen={isPatientModalOpen}
          isVisible={isPatientModalVisible}
          patient={selectedPatient}
          treatments={treatments}
          isEditMode={isEditMode}
          setIsEditMode={setIsEditMode}
          handleEdit={() => setIsEditMode(true)}
          handleClose={handleClosePatientModal}
          patientData={patientData}
          handleChange={handleChangePatient}
          handleSave={handleSavePatient}
          loading={loading}
          handleCreateAppointmentClick={handleCreateAppointmentClick}
          formatThaiDate={formatThaiDate}
          calculateAge={calculateAge}
          getStatusBadge={getStatusBadge}
        />
      )}

      <AddAppointmentModal
        isOpen={isAddAppointmentModalOpen}
        onClose={() => setIsAddAppointmentModalOpen(false)}
        initialPatient={appointmentTargetPatient}
        onSaveSuccess={() => {
          fetchAllData();โหลดข้อมูลใหม่หลังจากบันทึกสำเร็จ
          toast.success("สร้างนัดหมายสำเร็จ!");
        }}
      />

      {/* ✅ DentistModal สำหรับทันตแพทย์ (คัดลอกมาจากหน้า Dentist) */}
      {isDentistModalOpen && selectedDentist && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-9999 p-4">
          <div
            className={`
              bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden
              transition-all duration-300 ease-in-out
              ${
                isDentistModalVisible
                  ? "scale-100 opacity-100"
                  : "scale-95 opacity-0"
              }
            `}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-8 flex justify-between items-center rounded-t-3xl">
              <div className="flex items-center">
                <div className="relative">
                  <img
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl mr-6"
                    src={
                      selectedDentist.photo ||
                      "https://www.pinnacledentalgroupmi.com/wp-content/uploads/2023/11/general-dentistry-img.jpeg"
                    }
                    alt={selectedDentist.name}
                  />
                </div>
                <div>
                  <div className="flex items-center mt-2 space-x-4">
                    <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-body">
                      ID: {selectedDentist._id?.slice(-6) || "N/A"}
                    </span>
                    <span className="px-3 py-1 bg-green-500 rounded-full text-sm font-body">
                      ทันตแพทย์
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold font-body mb-1">
                    {selectedDentist.name}
                  </h3>
                  <p className="text-blue-100 font-body text-lg">
                    ทันตแพทย์ผู้เชี่ยวชาญ
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseDentistModal}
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
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>

              <div className="p-8">
                <div className="grid grid-cols-1 xl:grid-cols-3 mb-1 gap-8">
                  {/* Main Dentist Information */}
                  <div className="xl:col-span-2 mb-16 space-y-8">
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
                              {selectedDentist.contact?.phone || "ไม่ระบุ"}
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
                              {selectedDentist.contact?.email || "ไม่ระบุ"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Treatment Specializations */}
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-purple-500 p-3 rounded-xl mr-4">
                          <BsHeart className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ความเชี่ยวชาญ
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                        {selectedDentist.treatmentDetails &&
                        selectedDentist.treatmentDetails.length > 0 ? (
                          selectedDentist.treatmentDetails.map(
                            (treatment, index) => (
                              <div
                                key={index}
                                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                              >
                                <div className="flex justify-between items-center">
                                  <div className="flex-1">
                                    <h5 className="font-semibold text-gray-800 font-body">
                                      {treatment.name}
                                    </h5>
                                    <div className="text-sm text-gray-600 font-body mt-1">
                                      ฿{treatment.price?.toLocaleString()} •{" "}
                                      {treatment.duration} นาที
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )
                          )
                        ) : (
                          <div className="col-span-2 text-center py-8 text-gray-500 font-body">
                            ไม่มีข้อมูลความเชี่ยวชาญ
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Sidebar */}
                  <div className="space-y-6">
                    {/* Action Buttons */}

                    {/* Stats Card */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                      <h4 className="text-xl font-bold text-gray-800 mb-6 font-body flex items-center">
                        <BsClipboardData className="mr-3 text-blue-600" />
                        สถิติการรักษา
                      </h4>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            การรักษาทั้งหมด
                          </span>
                          <span className="text-2xl font-bold text-blue-600 font-body">
                            {selectedDentist.totalAppointments || 0}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            การรักษาเสร็จสิ้น
                          </span>
                          <span className="text-2xl font-bold text-green-600 font-body">
                            {selectedDentist.totalTreatments || 0}
                          </span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm">
                          <span className="text-sm text-gray-600 font-body">
                            นัดหมายที่กำลังจะมา
                          </span>
                          <span className="text-2xl font-bold text-orange-600 font-body">
                            {selectedDentist.upcomingAppointments || 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Recent Treatments */}
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-orange-500 p-3 rounded-xl mr-4">
                          <BsClipboardData className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          การรักษาล่าสุด
                        </h4>
                      </div>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {selectedDentist.appointmentHistory &&
                        selectedDentist.appointmentHistory.length > 0 ? (
                          selectedDentist.appointmentHistory
                            .slice(0, 5)
                            .map((appointment, index) => (
                              <div
                                key={index}
                                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                              >
                                <div className="flex justify-between items-start mb-2">
                                  <div className="flex-1">
                                    <p className="text-sm font-semibold text-gray-800 font-body">
                                      {appointment.treatmentName || "ไม่ระบุ"}
                                    </p>
                                    <p className="text-xs text-gray-500 font-body mt-1">
                                      {formatThaiDate(appointment.dateTime)}
                                    </p>
                                  </div>
                                  {getStatusBadge(appointment.status)}
                                </div>
                                <div className="flex justify-between items-center">
                                  <p className="text-sm font-semibold text-green-600 font-body">
                                    ฿
                                    {appointment.totalPrice?.toLocaleString() ||
                                      "0"}
                                  </p>
                                  <p className="text-xs text-gray-500 font-body">
                                    ห้อง {appointment.room}
                                  </p>
                                </div>
                              </div>
                            ))
                        ) : (
                          <div className="bg-white p-6 rounded-xl shadow-sm text-center">
                            <BsCalendar className="mx-auto text-4xl text-gray-300 mb-3" />
                            <p className="text-gray-500 font-body">
                              ไม่มีประวัติการรักษา
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={handleCloseDentistModal}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg font-semibold font-body"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
