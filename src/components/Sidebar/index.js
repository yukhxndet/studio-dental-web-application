import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import SidebarLinkGroup from "./SidebarLinkGroup";
import Logo from "../../images/logo/logoWhite.png";
import {
  IoCalendarOutline,
  IoPeopleCircleOutline,
  IoPeopleOutline,
  IoTimeOutline,
} from "react-icons/io5";
import { MdOutlineDashboard } from "react-icons/md";
import {
  BsCalendarEvent,
  BsCalendarPlus,
  BsPalette,
  BsChevronDown,
} from "react-icons/bs";
import { PiSignOut, PiToothBold, PiToothLight } from "react-icons/pi";
import { FaUserDoctor } from "react-icons/fa6";
import {
  RiUserSettingsLine,
  RiHealthBookLine,
  RiSettings3Line,
} from "react-icons/ri";
import useAuth from "../../hooks/useAuth";
import ConfirmationModal from "../ConfirmationModal";<--- วิธีที่ถูกต้อง

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const trigger = useRef(null);
  const sidebar = useRef(null);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);✅ 2. เพิ่ม State สำหรับ Modal

  const storedSidebarExpanded = localStorage.getItem("sidebar-expanded");
  const [sidebarExpanded, setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === "true"
  );

  const staffMenus = [
    {
      to: "/dashboard",
      icon: <MdOutlineDashboard className="h-5 w-5" />,
      label: "ภาพรวมการทำงาน",✅ เปลี่ยนจาก "แดชบอร์ด"
      exact: true,
    },
    {
      to: "/dashboard/appointment",
      icon: <PiToothBold className="h-5 w-5" />,
      label: "การนัดหมาย",
    },
    {
      to: "/dashboard/queue",
      icon: <IoTimeOutline className="h-5 w-5" />,
      label: "คิว",
    },
    {
      to: "/dashboard/patient",
      icon: <IoPeopleOutline className="h-5 w-5" />,
      label: "ผู้ป่วย",
    },
    {
      to: "/dashboard/dentist",
      icon: <FaUserDoctor className="h-5 w-5" />,
      label: "ทันตแพทย์",
    },
    {
      to: "/dashboard/calendar",
      icon: <BsCalendarPlus className="h-5 w-5" />,
      label: "ปฏิทินนัดหมาย",
    },
    {
      to: "/dashboard/dentist-schedule",
      icon: <BsCalendarEvent className="h-5 w-5" />,
      label: "ตารางงานทันตแพทย์",
    },
    {
      to: "/dashboard/rubber-colors",
      icon: <PiToothLight className="h-5 w-5" />,
      label: "สต็อกสียางรัดฟัน",
    },
    {
      to: "/dashboard/content",
      icon: <RiHealthBookLine className="h-5 w-5" />,
      label: "จัดการเนื้อหา",
    },
  ];

  const adminMenus = [
    {
      to: "/dashboard",
      icon: <MdOutlineDashboard className="h-5 w-5" />,
      label: "ภาพรวมระบบ",✅ เปลี่ยนจาก "แดชบอร์ด"
      exact: true,
    },
    {
      label: "จัดการผู้ใช้",
      icon: <RiUserSettingsLine className="h-5 w-5" />,
      children: [
        {
          to: "/dashboard/dentist",
          icon: <FaUserDoctor className="h-5 w-5" />,
          label: "ทันตแพทย์",
        },
        {
          to: "/dashboard/staff",
          icon: <IoPeopleCircleOutline className="h-5 w-5" />,
          label: "เจ้าหน้าที่",
        },
        {
          to: "/dashboard/patient",
          icon: <IoPeopleOutline className="h-5 w-5" />,
          label: "ผู้ป่วย",
        },
      ],
    },
    {
      label: "ข้อมูลระบบ",
      icon: <RiHealthBookLine className="h-5 w-5" />,
      children: [
        {
          to: "/dashboard/treatments",
          icon: <PiToothLight className="h-5 w-5" />,
          label: "รายการรักษา",
        },
       ✅ เพิ่มเมนูจัดการเนื้อหาใน submenu
      ],
    },
    {
      to: "/dashboard/appointment",
      icon: <PiToothBold className="h-5 w-5" />,
      label: "ดูการนัดหมายทั้งหมด",
    },
  ];

  const dentistMenus = [
    {
      to: "/dashboard",
      icon: <MdOutlineDashboard className="h-5 w-5" />,
      label: "ภาพรวมส่วนตัว",✅ เปลี่ยนจาก "แดชบอร์ด"
      exact: true,
    },
    {
      to: "/dashboard/patient",
      icon: <IoPeopleOutline className="h-5 w-5" />,
      label: "ผู้ป่วย",
    },
    {
      to: "/dashboard/dentist-schedule",
      icon: <BsCalendarEvent className="h-5 w-5" />,
      label: "ตารางงานทันตแพทย์",
    },
  ];

 close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

 close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  useEffect(() => {
    localStorage.setItem("sidebar-expanded", sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector("body")?.classList.add("sidebar-expanded");
    } else {
      document.querySelector("body")?.classList.remove("sidebar-expanded");
    }
  }, [sidebarExpanded]);

  const handleConfirmLogout = () => {
    localStorage.removeItem("token");
   อาจจะเคลียร์ค่าอื่นๆด้วยก็ได้
    setIsLogoutModalOpen(false);
    navigate("/");
  };

  if (authLoading) {
    return <aside className="...">{/* Loading Spinner... */}</aside>;
  }

  const userStatus = user ? parseInt(user.status, 10) : null;
  let menus;

  if (userStatus === 1) {
    menus = dentistMenus;
  } else if (userStatus === 5) {
    menus = adminMenus;
  } else {
   สำหรับสถานะอื่นๆ ทั้งหมด (เช่น staff status: 2) จะใช้ staffMenus เป็น default
    menus = staffMenus;
  }

  return (
    <>
      {/* ✅ เพิ่ม CSS สำหรับ Animation */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
            max-height: 0;
          }
          to {
            opacity: 1;
            transform: translateY(0);
            max-height: 500px;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 1;
            transform: translateY(0);
            max-height: 500px;
          }
          to {
            opacity: 0;
            transform: translateY(-10px);
            max-height: 0;
          }
        }

        .dropdown-enter {
          animation: slideDown 0.3s ease-out forwards;
        }

        .dropdown-exit {
          animation: slideUp 0.2s ease-in forwards;
        }

        .sidebar-menu-item {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .sidebar-menu-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          transition: left 0.5s;
        }

        .sidebar-menu-item:hover::before {
          left: 100%;
        }

        .sidebar-menu-item:hover {
          transform: translateX(2px);
        }

        .chevron-icon {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .chevron-rotate {
          transform: rotate(180deg);
        }
      `}</style>

      <aside
        ref={sidebar}
        className={`absolute left-0 top-0 z-9999 flex h-screen w-72.5 flex-col shadow-2xl overflow-y-hidden bgColor duration-300 ease-linear lg:static         lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* SIDEBAR HEADER */}
        <div className="flex items-center justify-center gap-2 px-6 py-5.5 lg:py-6.5">
          <NavLink to="/dashboard">
            <img src={Logo} className="-mb-20 h-30 w-30" alt="Logo" />
          </NavLink>

          <button
            ref={trigger}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
            className={`block lg:hidden ${sidebarOpen ? "hidden" : ""}`}
          >
            <svg
              className="fill-current"
              width="20"
              height="18"
              viewBox="0 0 20 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            ></svg>
          </button>
        </div>

        <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear">
          <nav className="mt-5 py-4 px-4 lg:mt-9 lg:px-6">
            <div>
              <h3 className="mb-4 ml-4 text-sm font-body font-semibold text-gray-400">
                {user?.status === 5 ? "ผู้ดูแลระบบ" : "เมนู"}
              </h3>

              <ul className="mb-6 flex flex-col gap-1.5">
                {menus.map((menu, index) =>
                  menu.children ? (
                    <SidebarLinkGroup
                      key={index}
                      activeCondition={menu.children.some((child) =>
                        pathname.includes(child.to)
                      )}
                    >
                      {(handleClick, open) => {
                        return (
                          <React.Fragment>
                            <NavLink
                              to="#"
                             ✅ แก้ไข: เปลี่ยน text-bodydark1 เป็น text-whiten
                              className={`sidebar-menu-item group relative font-body flex items-center gap-2.5 rounded-xl px-4 py-3 font-medium text-whiten duration-300 ease-in-out hover:bg-white/10 hover:text-white hover:shadow-lg transform hover:scale-105 ${
                                menu.children.some((child) =>
                                  pathname.includes(child.to)
                                ) && "bg-white textAppColor shadow-lg scale-105"
                              }`}
                              onClick={(e) => {
                                e.preventDefault();
                                handleClick();
                              }}
                            >
                              <span className="transition-transform duration-300 group-hover:scale-110">
                                {menu.icon}
                              </span>
                              <span className="flex-1">{menu.label}</span>
                              <BsChevronDown
                                className={`chevron-icon ${
                                  open ? "chevron-rotate" : ""
                                }`}
                              />

                              {/* ✅ เพิ่ม Ripple Effect */}
                              <span className="absolute inset-0 rounded-xl overflow-hidden">
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-10 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                              </span>
                            </NavLink>

                            {/* ✅ Enhanced Dropdown Animation */}
                            <div
                              className={`transform transition-all duration-300 ease-in-out overflow-hidden ${
                                open
                                  ? "max-h-96 opacity-100 translate-y-0"
                                  : "max-h-0 opacity-0 -translate-y-2"
                              }`}
                            >
                              <ul className="mt-2 flex flex-col gap-1 pl-6 space-y-1">
                                {menu.children.map((child, childIndex) => (
                                  <li
                                    key={childIndex}
                                    className={`transform transition-all duration-300 delay-${
                                      childIndex * 50
                                    }`}
                                    style={{
                                      animationDelay: open
                                        ? `${childIndex * 50}ms`
                                        : "0ms",
                                    }}
                                  >
                                    <NavLink
                                      to={child.to}
                                      className={({ isActive }) =>
                                       ✅ แก้ไข: เปลี่ยน text-bodydark2 เป็นสีที่สว่างขึ้น (เช่น gray-400)
                                        `sidebar-menu-item group relative font-body flex items-center gap-2.5 rounded-lg px-4 py-2.5 font-medium duration-300 ease-in-out transform hover:scale-105 hover:translate-x-1 ${
                                          isActive
                                            ? "text-white bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg"
                                            : "text-gray-400 hover:text-white hover:bg-gradient-to-r hover:from-blue-400 hover:to-purple-500"
                                        }`
                                      }
                                    >
                                      <span className="transition-transform duration-300 group-hover:scale-110">
                                        {child.icon}
                                      </span>
                                      <span>{child.label}</span>

                                      {/* ✅ Shimmer Effect */}
                                      <span className="absolute inset-0 rounded-lg overflow-hidden">
                                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-500"></span>
                                      </span>
                                    </NavLink>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </React.Fragment>
                        );
                      }}
                    </SidebarLinkGroup>
                  ) : (
                    <li key={index}>
                      <NavLink
                        to={menu.to}
                        className={({ isActive }) =>
                         ✅ แก้ไข: เปลี่ยน text-bodydark1 เป็น text-whiten และปรับ hover
                          `sidebar-menu-item group relative font-body flex items-center gap-2.5 rounded-xl px-4 py-3 hover:shadow-lg font-medium duration-300 ease-in-out hover:bg-white/10 transition-all transform hover:scale-105 hover:translate-x-1 ${
                            isActive
                              ? "bg-white textAppColor shadow-lg scale-105 translate-x-1"
                              : "text-whiten hover:text-white"
                          }`
                        }
                        end={menu.exact}
                      >
                        <span className="transition-transform duration-300 group-hover:scale-110">
                          {menu.icon}
                        </span>
                        <span>{menu.label}</span>

                        {/* ✅ Glowing Effect */}
                        <span className="absolute inset-0 rounded-xl overflow-hidden">
                          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-10 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                        </span>
                      </NavLink>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* ✅ Enhanced Logout Button */}
            <div className="mt-8 pt-4 border-t border-gray-600">
              <button
                onClick={() => setIsLogoutModalOpen(true)}✅ 4. แก้ไข onClick ให้เปิด Modal
               ✅ แก้ไข: เปลี่ยน text-bodydark1 เป็น text-whiten
                className="sidebar-menu-item group relative font-body flex items-center gap-2.5 rounded-xl py-3 px-4 font-medium text-whiten duration-300 ease-in-out hover:bg-red-500 hover:text-white transition-all w-full transform hover:scale-105 hover:shadow-lg"
              >
                <span className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                  <PiSignOut className="h-5 w-5" />
                </span>
                <span>ออกจากระบบ</span>

                {/* ✅ Special Effect for Logout */}
                <span className="absolute inset-0 rounded-xl overflow-hidden">
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-red-300 to-transparent opacity-0 group-hover:opacity-20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                </span>
              </button>
            </div>
          </nav>
        </div>
      </aside>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
        title="ยืนยันการออกจากระบบ"
        message="คุณต้องการออกจากระบบใช่หรือไม่?"
        confirmText="ออกจากระบบ"
        confirmColor="red"
      />
    </>
  );
};

export default Sidebar;
