// D:\Project\studio-dental-project-webapp\src\components\Header\DropdownUser.js

import { useState, useEffect } from "react";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import ClickOutside from "../ClickOutside";
import { Transition } from "@headlessui/react";Import Transition
import {
  BsBoxArrowLeft,
  BsGear,
  BsPerson,
  BsQuestionCircle,
} from "react-icons/bs";
import ConfirmationModal from "../ConfirmationModal";

const statusMap = {
  1: { label: "ทันตแพทย์", color: "bg-blue-100 text-blue-800 border-blue-300" },
  2: {
    label: "เจ้าหน้าที่",
    color: "bg-orange-100 text-orange-800 border-orange-300",
  },
  5: {
    label: "ผู้ดูแลระบบ",
    color: "bg-purple-100 text-purple-800 border-purple-300",
  },
  0: {
    label: "ผู้ป่วย",
    color: "bg-green-100 text-green-800 border-green-300",
  },
};

const DropdownUser = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [status, setStatus] = useState("");
  const [profilePic, setProfilePic] = useState("");
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);✅ 2. เพิ่ม State สำหรับ Modal

  const statusMap = {
    1: {
      label: "ทันตแพทย์",
      color: "bg-blue-100 text-blue-800 border-blue-300",
    },
    2: {
      label: "เจ้าหน้าที่",
      color: "bg-orange-100 text-orange-800 border-orange-300",
    },
    5: {
      label: "ผู้ดูแลระบบ",
      color: "bg-purple-100 text-purple-800 border-purple-300",
    },
    0: {
      label: "ผู้ป่วย",
      color: "bg-green-100 text-green-800 border-green-300",
    },
  };

  useEffect(() => {
    const updateUserData = () => {
      setUserName(localStorage.getItem("userName") || "ชื่อผู้ใช้");
      setStatus(localStorage.getItem("status") || "Status");
      setProfilePic(
        localStorage.getItem("profilePic") || "/images/user/user-01.png"
      );
    };

    updateUserData();อัปเดตข้อมูลครั้งแรก

   เพิ่ม event listener เพื่ออัปเดตข้อมูลเมื่อมีการเปลี่ยนแปลงใน localStorage
    window.addEventListener("storage", updateUserData);

    return () => {
      window.removeEventListener("storage", updateUserData);
    };
  }, []);ควรเพิ่ม dependency ที่เกี่ยวข้องที่นี่

  const getStatusText = (status) => {
    if (status === "1") return "ทันตแพทย์";
    if (status === "2") return "เจ้าหน้าที่";
    if (status === "5") return "ผู้ดูแลระบบ";
    return "ไม่ทราบสถานะ";
  };

  const handleConfirmLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("status");
    localStorage.removeItem("profilePic");
    setIsModalOpen(false);
    navigate("/");
  };

  return (
    <>
      <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
        <Link
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-4"
          to="#"
        >
          {/* ... User info and Avatar ... */}
          <span className="hidden text-right lg:block">
            <span className="block text-sm font-body font-medium text-black dark:text-white">
              {userName}
            </span>
            <div className="flex flex-row">
              <span className="block text-xs font-body">
                สถานะ
                <span
                  className={`inline-flex px-2 py-1 rounded-full ml-2 text-xs font-body font-medium ${
                    statusMap[status]?.color ??
                    "bg-gray-100 text-gray-600 border-gray-300"
                  }`}
                >
                  {getStatusText(status)}
                </span>
              </span>
            </div>
          </span>
          <span className="h-12 w-12 rounded-full">
            <img
              src={profilePic || "/images/defaultProfilePic.png"}
              className="h-12 w-12 rounded-full"
              alt="User"
            />
          </span>
          <svg
            className={`hidden fill-current sm:block transition-transform duration-200 ${
              dropdownOpen ? "rotate-180" : ""
            }`}
            width="12"
            height="8"
            viewBox="0 0 12 8"
            fill="none"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M0.410765 0.910734C0.736202 0.585297 1.26384 0.585297 1.58928 0.910734L6.00002 5.32148L10.4108 0.910734C10.7362 0.585297 11.2638 0.585297 11.5893 0.910734C11.9147 1.23617 11.9147 1.76381 11.5893 2.08924L6.58928 7.08924C6.26384 7.41468 5.7362 7.41468 5.41077 7.08924L0.410765 2.08924C0.0853277 1.76381 0.0853277 1.23617 0.410765 0.910734Z"
              fill="currentColor"
            />
          </svg>
        </Link>

        {/* ✅✅✅ FIX HERE ✅✅✅ */}
        <Transition
          show={dropdownOpen}
          as={React.Fragment}ใช้ Fragment เพื่อไม่ให้ Transition สร้าง div ครอบที่ไม่จำเป็น
          enter="transition ease-out duration-200"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-100"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          {/* 1. สร้าง div ครอบเป็น child เพียงตัวเดียว */}
          <div className="absolute right-0 mt-4 flex w-62.5 flex-col rounded-lg border border-stroke bg-white shadow-xl dark:border-strokedark dark:bg-boxdark origin-top-right z-50">
            {/* 2. ย้าย className เดิมมาไว้ที่ div นี้ */}
            <ul className="flex flex-col gap-5 border-b border-stroke px-6 py-7.5 dark:border-strokedark">
              {/* ... list items ... */}
              <li>
                <Link
                  to="/profile"
                  className="flex items-center gap-3.5 font-body text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                >
                  <BsPerson size={22} />
                  ข้อมูลส่วนตัว
                </Link>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="flex items-center gap-3.5 font-body text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                >
                  <BsGear size={22} />
                  ตั้งค่าบัญชี
                </Link>
              </li>
              <li>
                <Link
                  to="/help"
                  className="flex items-center gap-3.5 font-body text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
                >
                  <BsQuestionCircle size={22} />
                  ศูนย์ช่วยเหลือ
                </Link>
              </li>
            </ul>
            <button
              onClick={() => setIsModalOpen(true)}✅ 5. แก้ไข onClick ให้เปิด Modal
              className="flex items-center gap-3.5 font-body px-6 py-4 text-sm font-medium duration-300 ease-in-out hover:text-primary lg:text-base"
            >
              <BsBoxArrowLeft size={22} />
              ออกจากระบบ
            </button>
          </div>
        </Transition>
      </ClickOutside>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="ยืนยันการออกจากระบบ"
        message="คุณต้องการออกจากระบบใช่หรือไม่?"
        confirmText="ออกจากระบบ"
        confirmColor="red"
      />
    </>
  );
};

export default DropdownUser;
