import React, { useState, useEffect } from "react";
import { BsChevronLeft, BsChevronRight } from "react-icons/bs";

const NextAppointment = () => {
  const [currentDate, setCurrentDate] = useState(new Date());

  ฟังก์ชันสำหรับเลื่อนสัปดาห์;
  const handlePrevWeek = () => {
    const prevWeek = new Date(currentDate);
    prevWeek.setDate(currentDate.getDate() - 7);
    setCurrentDate(prevWeek);
  };

  const handleNextWeek = () => {
    const nextWeek = new Date(currentDate);
    nextWeek.setDate(currentDate.getDate() + 7);
    setCurrentDate(nextWeek);
  };

  ดึงวันที่ในสัปดาห์ปัจจุบัน;
  const getWeekDays = (date) => {
    const startOfWeek = new Date(date.setDate(date.getDate() - date.getDay()));
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      weekDays.push(day);
    }
    return weekDays;
  };

  const weekDays = getWeekDays(new Date(currentDate));

  const formatDay = (date) => {
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return daysOfWeek[date.getDay()];
  };

  const formatDate = (date) => {
    return date.getDate();
  };

  return (
    <div className="col-span-12 rounded-lg bg-white px-5 p-7.5 shadow-lg xl:col-span-3">
      <div className="mb-4 justify-between gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
          <div className="flex w-full flex-wrap gap-3 sm:gap-5">
            <h4 className="text-xl mb-3 font-body font-semibold text-black dark:text-white">
              {currentDate.toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
              })}
            </h4>
          </div>
          <div className="flex w-full max-w-45 justify-end">
            <div className="inline-flex items-center rounded-md gap-2  p-1.5 ">
              <button
                className="rounded bg-whiter py-1 px-1 hover:bg-white hover:shadow-card dark:bg-boxdark dark:text-white dark:hover:bg-boxdark"
                onClick={handlePrevWeek}
              >
                <BsChevronLeft />
              </button>
              <button
                className="rounded bg-whiter py-1 px-1 hover:bg-white hover:shadow-card dark:text-white dark:hover:bg-boxdark"
                onClick={handleNextWeek}
              >
                <BsChevronRight />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex md:justify-center">
            {weekDays.map((day, index) => (
              <div
                key={index}
                className={`group mx-1 flex w-16 cursor-pointer justify-center rounded-lg transition-all duration-300 ${
                  day.getDate() === currentDate.getDate()
                    ? "bgAppColor text-white"
                    : "hover:bg-sky-900 hover:shadow-lg text-white"
                }`}
              >
                <div className="flex items-center px-1 py-1">
                  <div className="text-center">
                    <p
                      className={`text-sm transition-all duration-300 group-hover:font-semibold group-hover:text-white ${
                        day.getDate() === currentDate.getDate()
                          ? "text-gray-100"
                          : "text-gray-900"
                      }`}
                    >
                      {formatDay(day)}
                    </p>
                    <p
                      className={`mt-3 transition-all duration-300 group-hover:font-bold group-hover:text-white ${
                        day.getDate() === currentDate.getDate()
                          ? "text-gray-100"
                          : "text-gray-900"
                      }`}
                    >
                      {formatDate(day)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 ">
          <div class="flex items-center justify-between mb-2">
            <h5 className="text-black font-body font-medium ">
              การนัดหมายที่จะเกิดขึ้น
            </h5>
            <p class="text-sm font-medium text-sky-900 cursor-pointer font-body hover:underline dark:text-blue-500">
              ดูทั้งหมด
            </p>
          </div>
          <div className="flow-root ">
            <ul
              role="list"
              className="divide-y divide-gray-200 dark:divide-gray-700"
            >
              <li className="py-3 sm:py-4 cursor-pointer rounded-lg shadow-md px-3">
                <div className="flex items-center ">
                  <div className="flex-shrink-0">
                    <img
                      className="w-14 h-14 rounded-full"
                      src="/images/profile.jpg"
                      correct
                      path
                      alt="ยุคลเดช ทิพย์แสง"
                    />
                  </div>
                  <div className="flex-1 min-w-0 ms-4">
                    <p className="text-sm font-medium font-body text-gray-900 truncate dark:text-white">
                      ยุคลเดช ทิพย์แสง
                    </p>
                    <p className="text-sm font-body text-gray-500 truncate dark:text-gray-400">
                      ปรับเครื่องมือ
                    </p>
                  </div>
                  <div className="inline-flex font-body items-center text-base font-semibold text-gray-900 dark:text-white">
                    13.00 น.
                  </div>
                </div>
              </li>

              <li className="py-3 mt-2  cursor-pointer sm:py-4 rounded-lg shadow-md px-3">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <img
                      className="w-14 h-14 rounded-full"
                      src="/images/profile2.png"
                      correct
                      path
                      alt="ชนัญชิตา ชินาการ"
                    />
                  </div>
                  <div className="flex-1 min-w-0 ms-4">
                    <p className="text-sm font-medium font-body text-gray-900 truncate dark:text-white">
                      ชนัญชิตา ชินาการ
                    </p>
                    <p className="text-sm font-body text-gray-500 truncate dark:text-gray-400">
                      ถอนฟัดคุด
                    </p>
                  </div>
                  <div className="inline-flex font-body items-center text-base font-semibold text-gray-900 dark:text-white">
                    13.30 น.
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NextAppointment;
