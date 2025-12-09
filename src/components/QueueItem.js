import React from "react";
import {
  BsExclamationCircleFill,
  BsClock,
  BsCheckCircle,
  BsStopwatch,
} from "react-icons/bs";

const QueueItem = ({ appointment, userDetails, handleUpdateStatus }) => {
  let backgroundColor, statusIcon, statusText, buttonText, buttonAction;

  switch (appointment.status) {
    case "ถึงคิวแล้ว":
      backgroundColor = "#f8d7da";
      statusIcon = <BsExclamationCircleFill size={12} color="#721c24" />;
      statusText = "ถึงคิวแล้ว";
      buttonText = "มาถึงแล้ว";
      buttonAction = "กำลังรักษา";
      break;
    case "กำลังรักษา":
      backgroundColor = "#CFE2FF";
      statusIcon = <BsClock size={12} color="#103165" />;
      statusText = "กำลังรักษา";
      buttonText = "เสร็จสิ้น";
      buttonAction = "รักษาเสร็จแล้ว";
      break;
    case "รักษาเสร็จแล้ว":
      backgroundColor = "#D1E7DD";
      statusIcon = <BsCheckCircle size={12} color="#355551" />;
      statusText = "รักษาเสร็จแล้ว";
      break;
    case "กำลังรอคิว":
      backgroundColor = "#FFF3CD";
      statusIcon = <BsStopwatch size={12} color="#6B4D14" />;
      statusText = "กำลังรอคิว";
      break;
    default:
      return null;
  }

  return (
    <div key={appointment._id}>
      <div className="flex-row flex justify-between mt-4">
        <div className="flex">
          <div className="flex-shrink-0 mr-8">
            <img
              className="w-20 h-20 rounded-full"
              src={userDetails[appointment.userID]?.profilePic}
              alt={userDetails[appointment.userID]?.name}
            />
          </div>
          <div className="flex-row">
            <div className="flex">
              <p className="textColor font-body font-semibold mr-5">
                {userDetails[appointment.userID]?.name}
              </p>
              <div
                style={{ backgroundColor }}
                className="flex rounded-2xl items-center py-0.5 px-3"
              >
                {statusIcon}
                <p
                  className="ml-2 font-body text-sm"
                  style={{ color: "#721c24" }}
                >
                  {statusText}
                </p>
              </div>
            </div>
            <div className="flex-row mt-4">
              <p className="text-gray-500 font-body text-sm mr-1">
                {appointment.treatmentID?.[0]?.name || "-"}, ,{" "}
                {appointment.room}
              </p>
              <p className="text-gray-500 font-body text-sm">
                {userDetails[appointment.userID]?.tel}
              </p>
            </div>
          </div>
        </div>
        {buttonAction && (
          <div className="content-center flex-row">
            <button className="btn btn-error text-white font-body mr-2">
              ยกเลิก
            </button>
            <button
              className="btn btn-success text-white font-body"
              onClick={() => handleUpdateStatus(appointment._id, buttonAction)}
            >
              {buttonText}
            </button>
          </div>
        )}
      </div>
      <div className="border-b border-gray-200 flex-1 mt-6"></div>
    </div>
  );
};

export default QueueItem;
