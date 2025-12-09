import React from "react";
import PropTypes from "prop-types";
import { BsArrowDown, BsArrowUp } from "react-icons/bs";

// รับ prop: total, prevTotal (ปัจจุบัน/รอบก่อนหน้า)
const CardDataStats = ({ title, total, prevTotal, children }) => {
  const prev = Number(prevTotal || 0);
  const now = Number(total || 0);
  let rate = 0;
  let levelUp = false;
  let levelDown = false;
  let rateText = "";

  if (prev === 0 && now === 0) {
    rate = 0;
    rateText = "0%";
  } else if (prev === 0) {
    rate = 100;
    rateText = "+100%";
    levelUp = true;
  } else {
    rate = ((now - prev) / prev) * 100;
    levelUp = rate > 0;
    levelDown = rate < 0;
    rateText = (rate > 0 ? "+" : "") + rate.toFixed(2) + "%";
  }

  return (
    <div className="relative mb-6 flex min-w-0 flex-col break-words rounded-lg bg-white shadow-lg xl:mb-0">
      <div className="flex-auto p-4">
        <div className="flex flex-wrap">
          <div className="relative w-full max-w-full flex-1 flex-grow pr-4">
            <h5 className="text-gray-500 font-body font-normal text-sm ">
              {title}
            </h5>
            <span className="text-xl font-bold">{now}</span>
          </div>
          {children}
        </div>
        <div className="text-blueGray-500 mt-4 text-sm flex items-center">
          <span
            className={`mr-2 ${levelUp ? "text-emerald-500" : ""} ${
              levelDown ? "text-red-500" : ""
            } flex items-center`}
          >
            {levelUp && <BsArrowUp style={{ marginRight: 4 }} />}
            {levelDown && <BsArrowDown style={{ marginRight: 4 }} />}
            {rateText}
          </span>
          <span className="whitespace-nowrap text-sm font-light font-body">
            เมื่อเทียบกับเดือนที่แล้ว
          </span>
        </div>
      </div>
    </div>
  );
};

CardDataStats.propTypes = {
  title: PropTypes.string.isRequired,
  total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  prevTotal: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  children: PropTypes.node,
};

export default CardDataStats;
