import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Transition } from "@headlessui/react";✅ 1. Import Transition
import ClickOutside from "../ClickOutside";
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
} from "react-icons/bs";
import { io } from "socket.io-client";
import apiService from "../../api";

const DropdownNotification = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    loadNotifications();
    initializeSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  const initializeSocket = () => {
    socketRef.current = io("http://localhost:5001");
    socketRef.current.on("connect", () => {
      console.log("✅ Socket connected:", socketRef.current.id);
    });
    socketRef.current.on("new-notification", async (newNotification) => {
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

  const markAllAsRead = async () => {
    try {
      await apiService.put("/api/notifications/mark-all-read");
      setNotifications((prev) =>
        prev.map((notification) => ({ ...notification, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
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
    } catch (error) {
      console.error("Error deleting notification:", error);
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

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <li>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-50 transition-all duration-200 shadow-sm hover:shadow-md"
        >
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
          {unreadCount > 0 ? (
            <BsBellFill className="text-blue-600 text-lg" />
          ) : (
            <BsBell className="text-gray-500 text-lg" />
          )}
        </button>

        {/* ✅ 2. แทนที่ {dropdownOpen && ...} ด้วย Transition */}
        <Transition
          show={dropdownOpen}
          as={React.Fragment}
          enter="transition ease-out duration-200"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-100"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <div className="absolute -right-4 mt-3 w-96 max-w-sm bg-white border border-gray-200 rounded-2xl shadow-xl z-50 overflow-hidden origin-top-right">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-body font-semibold">
                    การแจ้งเตือน
                  </h3>
                  <p className="text-blue-100 font-body text-sm">
                    {unreadCount > 0
                      ? `${unreadCount} ข้อความใหม่`
                      : "ไม่มีข้อความใหม่"}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm hover:bg-opacity-30 transition-colors"
                  >
                    <BsCheckAll className="text-sm" />
                    <span className="font-body">อ่านทั้งหมด</span>
                  </button>
                )}
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-500 font-body">
                    กำลังโหลด...
                  </span>
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-8 px-6">
                  <BsBell className="mx-auto text-4xl text-gray-300 mb-3" />
                  <p className="text-gray-500 font-body">ไม่มีการแจ้งเตือน</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {notifications.map((notification, index) => (
                    <div
                      key={notification._id || index}
                      className={`relative p-4 hover:bg-gray-50 transition-colors ${
                        !notification.isRead ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* User Avatar or Notification Icon */}
                        <div className="flex-shrink-0">
                          {notification.userData?.profilePic ? (
                            <img
                              src={notification.userData.profilePic}
                              alt={notification.userData.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
                            />
                          ) : (
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center ${getIconBackground(
                                notification.type
                              )}`}
                            >
                              {getNotificationIcon(notification.type)}
                            </div>
                          )}
                          {!notification.isRead && (
                            <div className="absolute top-3 left-8 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>

                        {/* Notification Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <div>
                              <p className="text-sm font-body font-medium text-gray-800 line-clamp-2">
                                {notification.userData?.name && (
                                  <span className="font-semibold text-blue-600">
                                    {notification.userData.name}
                                  </span>
                                )}
                              </p>

                              <p className="text-sm font-body font-medium text-gray-800">
                                {notification.message}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 ml-2">
                              {!notification.isRead && (
                                <button
                                  onClick={() => markAsRead(notification._id)}
                                  className="p-1 rounded-full hover:bg-blue-100 text-blue-600 transition-colors"
                                  title="ทำเครื่องหมายว่าอ่านแล้ว"
                                >
                                  <BsCheck className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  deleteNotification(notification._id)
                                }
                                className="p-1 rounded-full hover:bg-red-100 text-red-500 transition-colors"
                                title="ลบการแจ้งเตือน"
                              >
                                <BsX className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-gray-500">
                              {formatTimeAgo(notification.createdAt)}
                            </p>
                            {notification.userData && (
                              <div className="flex items-center gap-1 text-xs text-gray-400">
                                <BsPerson className="w-3 h-3" />
                                <span>{notification.userData.tel}</span>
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

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-gray-100 p-3">
                <Link
                  to="/dashboard/notifications"
                  className="block font-body w-full text-center py-2 text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  ดูการแจ้งเตือนทั้งหมด
                </Link>
              </div>
            )}
          </div>
        </Transition>
      </li>
    </ClickOutside>
  );
};

export default DropdownNotification;
