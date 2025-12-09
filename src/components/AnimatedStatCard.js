// src/components/AnimatedStatCard.js
import React, { useEffect } from "react";
import { useCountUp } from "react-countup";
import { useInView } from "react-intersection-observer";

const AnimatedStatCard = ({ icon, title, value, subtitle, colorTheme }) => {
  const countUpRef = React.useRef(null);

 1. Hook สำหรับเช็คว่า Component นี้อยู่บนหน้าจอหรือไม่
  const { ref, inView } = useInView({
    triggerOnce: true,ให้ animation ทำงานแค่ครั้งเดียว
    threshold: 0.1,ให้เริ่มทำงานเมื่อเห็น Component 10%
  });

 2. Hook จาก react-countup
  const { start, update } = useCountUp({
    ref: countUpRef,
    end: value,
    duration: 2,
    separator: ",",
    startOnMount: false,ไม่ต้องเริ่มทำงานทันที
    enableEasing: true,เปิดใช้งาน Easing (default คือ easeOutExpo ซึ่ง smooth มาก)
  });

 3. ใช้ useEffect เพื่อเริ่ม animation เมื่อ Component ปรากฏบนจอ (inView เป็น true)
  useEffect(() => {
    if (inView) {
      start();
    }
  }, [inView, start]);

 หากค่า value มีการเปลี่ยนแปลง (เช่น fetch ข้อมูลใหม่) ให้ update ค่า
  useEffect(() => {
    update(value);
  }, [value, update]);

  const colorConfig = {
    blue: {
      gradient: "from-blue-50 to-blue-100",
      text: "text-blue-600",
      valueText: "text-blue-800",
      subtitleText: "text-blue-500",
      iconBg: "bg-blue-500",
    },
    orange: {
      gradient: "from-orange-50 to-orange-100",
      text: "text-orange-600",
      valueText: "text-orange-800",
      subtitleText: "text-orange-500",
      iconBg: "bg-orange-500",
    },
    pink: {
      gradient: "from-pink-50 to-pink-100",
      text: "text-pink-600",
      valueText: "text-pink-800",
      subtitleText: "text-pink-500",
      iconBg: "bg-pink-500",
    },
    red: {
      gradient: "from-red-50 to-red-100",
      text: "text-red-600",
      valueText: "text-red-800",
      subtitleText: "text-red-500",
      iconBg: "bg-red-500",
    },
    green: {
      gradient: "from-green-50 to-green-100",
      text: "text-green-600",
      valueText: "text-green-800",
      subtitleText: "text-green-500",
      iconBg: "bg-green-500",
    },
    purple: {
      gradient: "from-purple-50 to-purple-100",
      text: "text-purple-600",
      valueText: "text-purple-800",
      subtitleText: "text-purple-500",
      iconBg: "bg-purple-500",
    },
  };
  const theme = colorConfig[colorTheme] || colorConfig.blue;

  return (
   4. ผูก ref จาก useInView เข้ากับ div หลัก
    <div
      ref={ref}
      className={`group relative overflow-hidden bg-gradient-to-br ${theme.gradient} rounded-2xl p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-105`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={`${theme.text} text-sm font-medium mb-2 font-body`}>
            {title}
          </p>
          {/* 5. แสดงผลตัวเลขโดยใช้ ref ที่ผูกกับ useCountUp */}
          <p
            className={`text-3xl font-bold ${theme.valueText}`}
            ref={countUpRef}
          >
            0
          </p>
          <p className={`${theme.subtitleText} text-xs font-body mt-1`}>
            {subtitle}
          </p>
        </div>
        <div className={`${theme.iconBg} p-4 rounded-xl shadow-lg`}>
          {React.cloneElement(icon, { className: "text-white text-xl" })}
        </div>
      </div>
    </div>
  );
};

export default AnimatedStatCard;
