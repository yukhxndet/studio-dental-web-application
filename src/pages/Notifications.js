// src/pages/Notifications.js
import React, { useState, useEffect } from "react";
import {
  BsBell,
  BsBellFill,
  BsX,
  BsCheck,
  BsCheckAll,
  BsCalendarX,
  BsCalendarCheck,
  BsClock,
  BsPerson,
  BsTrash,
  BsFilter,
  BsChevronDown,
  BsSearch,
  BsArchive,
  BsEye,
  BsEyeSlash,
} from "react-icons/bs";
import { io } from "socket.io-client";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterCriteria, setFilterCriteria] = useState({
    type: "",
    dateRange: "",
    status: "",
  });
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    loadNotifications();
    initializeSocket();

    return () => {
     Cleanup socket connection
    };
  }, []);

  useEffect(() => {
    filterNotifications();
  }, [notifications, searchQuery, selectedTab, filterCriteria]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/api/notifications/staff");
      const enhancedNotifications = await Promise.all(
        response.data.map(async (notification) => {
          let userData = null;
          if (notification.userId) {
            try {
              const userResponse = await apiService.get(
                `/api/user/${notification.userId}`
              );
              userData = userResponse.data;
            } catch (error) {
              console.warn(
                "Could not fetch user data for notification:",
                notification._id
              );
            }
          }
          return {
            ...notification,
            userData,
            type: getNotificationType(notification.message),
          };
        })
      );
      setNotifications(enhancedNotifications);
      const unreadNotifications = enhancedNotifications.filter(
        (n) => !n.isRead
      );
      setUnreadCount(unreadNotifications.length);
    } catch (error) {
      console.error("Error loading notifications:", error);
      toast.error("ไม่สามารถโหลดการแจ้งเตือนได้");
    } finally {
      setLoading(false);
    }
  };

  const initializeSocket = () => {
    const socket = io("http://localhost:5001");
    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
    });
    socket.on("new-notification", async (newNotification) => {
      console.log("📥 New notification received:", newNotification);
      let userData = null;
      if (newNotification.userId) {
        try {
          const userResponse = await apiService.get(
            `/api/user/${newNotification.userId}`
          );
          userData = userResponse.data;
        } catch (error) {
          console.warn("Could not fetch user data for new notification");
        }
      }
      const enhancedNotification = {
        ...newNotification,
        userData,
        type: getNotificationType(newNotification.message),
      };
      setNotifications((prev) => [enhancedNotification, ...prev]);
      setUnreadCount((prev) => prev + 1);
      toast.info("มีการแจ้งเตือนใหม่");
    });
  };

  const getNotificationType = (message) => {
    if (message.includes("ยกเลิก")) return "cancel";
    if (message.includes("นัดหมาย") && message.includes("พรุ่งนี้"))
      return "reminder";
    if (message.includes("ถึงเวลา")) return "now";
    if (message.includes("อีก 1 ชั่วโมง")) return "soon";
    return "general";
  };

  const getNotificationIcon = (type) => {
    const iconClass = "w-5 h-5 text-white";
    switch (type) {
      case "cancel":
        return <BsCalendarX className={iconClass} />;
      case "reminder":
        return <BsCalendarCheck className={iconClass} />;
      case "now":
        return <BsClock className={iconClass} />;
      case "soon":
        return <BsClock className={iconClass} />;
      default:
        return <BsBell className={iconClass} />;
    }
  };

  const getIconBackground = (type) => {
    switch (type) {
      case "cancel":
        return "bg-red-500";
      case "reminder":
        return "bg-blue-500";
      case "now":
        return "bg-orange-500";
      case "soon":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const filterNotifications = () => {
    let filtered = [...notifications];

   Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (notification) =>
          notification.message
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          notification.userData?.name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

   Filter by tab
    switch (selectedTab) {
      case "unread":
        filtered = filtered.filter((n) => !n.isRead);
        break;
      case "read":
        filtered = filtered.filter((n) => n.isRead);
        break;
      case "important":
        filtered = filtered.filter(
          (n) => n.type === "now" || n.type === "soon"
        );
        break;
      default:
       "all" - no additional filtering
        break;
    }

   Filter by criteria
    if (filterCriteria.type) {
      filtered = filtered.filter((n) => n.type === filterCriteria.type);
    }

    if (filterCriteria.status) {
      if (filterCriteria.status === "read") {
        filtered = filtered.filter((n) => n.isRead);
      } else if (filterCriteria.status === "unread") {
        filtered = filtered.filter((n) => !n.isRead);
      }
    }

    if (filterCriteria.dateRange) {
      const today = new Date();
      const dateFiltered = filtered.filter((n) => {
        const notificationDate = new Date(n.createdAt);
        switch (filterCriteria.dateRange) {
          case "today":
            return notificationDate.toDateString() === today.toDateString();
          case "week":
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            return notificationDate >= weekAgo;
          case "month":
            const monthAgo = new Date(
              today.getTime() - 30 * 24 * 60 * 60 * 1000
            );
            return notificationDate >= monthAgo;
          default:
            return true;
        }
      });
      filtered = dateFiltered;
    }

    setFilteredNotifications(filtered);
  };

  const markAllAsRead = async () => {
    try {
      await apiService.put("/api/notifications/mark-all-read");
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, isRead: true }))
      );
      setUnreadCount(0);
      toast.success("ทำเครื่องหมายอ่านทั้งหมดแล้ว");
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("ไม่สามารถทำเครื่องหมายอ่านทั้งหมดได้");
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await apiService.put(`/api/notifications/mark-read/${notificationId}`);
      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
      toast.error("ไม่สามารถทำเครื่องหมายอ่านได้");
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await apiService.delete(`/api/notifications/${notificationId}`);
      setNotifications((prev) => prev.filter((n) => n._id !== notificationId));
      const deletedNotification = notifications.find(
        (n) => n._id === notificationId
      );
      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      toast.success("ลบการแจ้งเตือนแล้ว");
    } catch (error) {
      console.error("Error deleting notification:", error);
      toast.error("ไม่สามารถลบการแจ้งเตือนได้");
    }
  };

  const deleteSelectedNotifications = async () => {
    try {
      await Promise.all(
        selectedNotifications.map((id) =>
          apiService.delete(`/api/notifications/${id}`)
        )
      );

      const deletedUnreadCount = notifications.filter(
        (n) => selectedNotifications.includes(n._id) && !n.isRead
      ).length;

      setNotifications((prev) =>
        prev.filter((n) => !selectedNotifications.includes(n._id))
      );
      setUnreadCount((prev) => Math.max(0, prev - deletedUnreadCount));
      setSelectedNotifications([]);
      setSelectAll(false);
      toast.success(
        `ลบการแจ้งเตือน ${selectedNotifications.length} รายการแล้ว`
      );
    } catch (error) {
      console.error("Error deleting selected notifications:", error);
      toast.error("ไม่สามารถลบการแจ้งเตือนที่เลือกได้");
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInMinutes = Math.floor((now - notificationDate) / (1000 * 60));

    if (diffInMinutes < 1) return "เมื่อสักครู่";
    if (diffInMinutes < 60) return `${diffInMinutes} นาทีที่แล้ว`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} ชั่วโมงที่แล้ว`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} วันที่แล้ว`;

    return notificationDate.toLocaleDateString("th-TH");
  };

  const handleSelectNotification = (notificationId) => {
    setSelectedNotifications((prev) =>
      prev.includes(notificationId)
        ? prev.filter((id) => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n._id));
    }
    setSelectAll(!selectAll);
  };

  const getTabCounts = () => {
    return {
      all: notifications.length,
      unread: notifications.filter((n) => !n.isRead).length,
      read: notifications.filter((n) => n.isRead).length,
      important: notifications.filter(
        (n) => n.type === "now" || n.type === "soon"
      ).length,
    };
  };

  const tabCounts = getTabCounts();

  return (
    <>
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
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Enhanced Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                การแจ้งเตือน
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการและติดตามการแจ้งเตือนทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="group relative overflow-hidden bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
              >
                <div className="flex items-center space-x-3">
                  <BsCheckAll size={20} />
                  <span>อ่านทั้งหมด ({unreadCount})</span>
                </div>
              </button>
            )}
          </div>

          {/* Enhanced Stats Cards */}

          {/* Search and Filter Section */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหาการแจ้งเตือน..."
                className="w-full font-body pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center font-body gap-2 px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
              >
                <BsFilter />
                <span>ตัวกรอง</span>
                <BsChevronDown
                  className={`transition-transform duration-300 ${
                    isFilterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`
                  absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 
                  rounded-xl shadow-xl z-50 p-6 
                  transition-all duration-300 ease-in-out origin-top-right
                  ${
                    isFilterOpen
                      ? "transform opacity-100 scale-100"
                      : "transform opacity-0 scale-95 pointer-events-none"
                  }
                `}
              >
                <h3 className="font-semibold font-body text-gray-800 mb-4">
                  ตัวกรองการแจ้งเตือน
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      ประเภท
                    </label>
                    <select
                      value={filterCriteria.type}
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          type: e.target.value,
                        })
                      }
                      className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="reminder">การแจ้งเตือน</option>
                      <option value="now">เร่งด่วน</option>
                      <option value="soon">ใกล้เวลา</option>
                      <option value="cancel">ยกเลิก</option>
                      <option value="general">ทั่วไป</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      สถานะ
                    </label>
                    <select
                      value={filterCriteria.status}
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          status: e.target.value,
                        })
                      }
                      className="w-full font-body p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="unread">ยังไม่ได้อ่าน</option>
                      <option value="read">อ่านแล้ว</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      ช่วงเวลา
                    </label>
                    <select
                      value={filterCriteria.dateRange}
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          dateRange: e.target.value,
                        })
                      }
                      className="w-full font-body p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="today">วันนี้</option>
                      <option value="week">สัปดาห์นี้</option>
                      <option value="month">เดือนนี้</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() =>
                      setFilterCriteria({
                        type: "",
                        dateRange: "",
                        status: "",
                      })
                    }
                    className="flex-1 px-4 py-2 font-body border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    รีเซ็ต
                  </button>
                  <button
                    onClick={() => setIsFilterOpen(false)}
                    className="flex-1 px-4 py-2 font-body bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    ตกลง
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Tabs */}
          <div className="mb-10">
            <div className="border-b border-gray-200">
              <nav
                className="-mb-px flex space-x-8 overflow-x-auto"
                aria-label="Tabs"
              >
                {[
                  {
                    key: "all",
                    label: "ทั้งหมด",
                    color: "gray",
                    icon: <BsBell />,
                  },
                  {
                    key: "unread",
                    label: "ยังไม่อ่าน",
                    color: "orange",
                    icon: <BsEyeSlash />,
                  },
                  {
                    key: "read",
                    label: "อ่านแล้ว",
                    color: "green",
                    icon: <BsEye />,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setSelectedTab(tab.key)}
                    className={`
                      group relative rounded-md whitespace-nowrap py-4 px-6 border-b-3 font-semibold text-sm transition-all duration-300 ease-in-out flex items-center space-x-3
                      ${
                        selectedTab === tab.key
                          ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50 rounded-md`
                          : "border-transparent text-gray-500 rounded-md hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                      }
                    `}
                  >
                    <span
                      className={`transition-colors rounded-md ${
                        selectedTab === tab.key
                          ? `text-${tab.color}-600 rounded-md`
                          : "text-gray-400 rounded-md"
                      }`}
                    >
                      {tab.icon}
                    </span>
                    <span className="font-body">{tab.label}</span>
                    <span
                      className={`
                        inline-flex items-center justify-center px-3 py-1 text-xs font-bold leading-none text-white rounded-full transition-all duration-300
                        ${
                          selectedTab === tab.key
                            ? `bg-${tab.color}-500 shadow-lg transform scale-110`
                            : "bg-gray-400 group-hover:bg-gray-500"
                        }
                      `}
                    >
                      {tabCounts[tab.key]}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedNotifications.length > 0 && (
            <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="font-body text-blue-800">
                  เลือกแล้ว {selectedNotifications.length} รายการ
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={deleteSelectedNotifications}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-body"
                  >
                    <BsTrash className="inline mr-2" />
                    ลบที่เลือก
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className="bg-gray-50 rounded-xl overflow-hidden">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                <span className="ml-3 font-body text-gray-500">
                  กำลังโหลด...
                </span>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-gray-400 text-8xl mb-6">🔔</div>
                <h3 className="text-2xl font-semibold text-gray-600 mb-3 font-body">
                  ไม่มีการแจ้งเตือน
                </h3>
                <p className="text-gray-500 font-body">
                  ไม่พบการแจ้งเตือนในหมวดหมู่นี้
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {/* Select All Header */}
                <div className="p-4 bg-gray-100 flex items-center">
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAll}
                    className="mr-3 w-4 h-4 accent-blue-500"
                  />
                  <span className="font-body text-sm text-gray-600">
                    เลือกทั้งหมด ({filteredNotifications.length} รายการ)
                  </span>
                </div>

                {/* Notifications */}
                {filteredNotifications.map((notification, index) => (
                  <div
                    key={notification._id || index}
                    className={`animate-fade-in-up relative p-6 hover:bg-gray-50 transition-colors ${
                      !notification.isRead ? "bg-blue-50" : "bg-white"
                    }`}
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="flex items-start gap-4">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedNotifications.includes(
                          notification._id
                        )}
                        onChange={() =>
                          handleSelectNotification(notification._id)
                        }
                        className="mt-2 w-4 h-4 accent-blue-500"
                      />

                      {/* User Avatar or Notification Icon */}
                      <div className="flex-shrink-0">
                        {notification.userData?.profilePic ? (
                          <img
                            src={notification.userData.profilePic}
                            alt={notification.userData.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                          />
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center ${getIconBackground(
                              notification.type
                            )}`}
                          >
                            {getNotificationIcon(notification.type)}
                          </div>
                        )}
                        {!notification.isRead && (
                          <div className="absolute top-4 left-14 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>

                      {/* Notification Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="text-sm font-body font-medium text-gray-800 mb-1">
                              {notification.userData?.name && (
                                <span className="font-semibold text-blue-600">
                                  {notification.userData.name}
                                </span>
                              )}
                            </p>
                            <p className="text-sm font-body text-gray-700 leading-relaxed">
                              {notification.message}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            {!notification.isRead && (
                              <button
                                onClick={() => markAsRead(notification._id)}
                                className="p-2 rounded-full hover:bg-blue-100 text-blue-600 transition-colors"
                                title="ทำเครื่องหมายว่าอ่านแล้ว"
                              >
                                <BsCheck className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() =>
                                deleteNotification(notification._id)
                              }
                              className="p-2 rounded-full hover:bg-red-100 text-red-500 transition-colors"
                              title="ลบการแจ้งเตือน"
                            >
                              <BsX className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500 font-body">
                            {formatTimeAgo(notification.createdAt)}
                          </p>
                          {notification.userData && (
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <BsPerson className="w-3 h-3" />
                              <span className="font-body">
                                {notification.userData.tel}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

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
    </>
  );
};

export default Notifications;
