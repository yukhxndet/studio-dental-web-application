// D:\Project\studio-dental-project-webapp\src\components\PersonModal\index.js

import React from "react";
import {
  BsX,
  BsCalendar,
  BsEnvelope,
  BsTelephone,
  BsGenderMale,
  BsGenderFemale,
  BsSearch,
  BsImage,
  BsAward,
  BsFileText,
} from "react-icons/bs";

const PersonModal = ({ person, type, isOpen, onClose }) => {
  if (!isOpen || !person) return null;

  const calculateAge = (birthDay) => {
    const birthDate = new Date(birthDay);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const month = today.getMonth() - birthDate.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

 ✅ ปรับปรุง Helper function สำหรับข้อมูล contact
  const getContactInfo = (person, type) => {
    if (type === "patient") {
      return {
        email: person.email,
        phone: person.tel,
      };
    } else if (type === "dentist") {
     ลองเข้าถึงข้อมูลหลายรูปแบบตาม AppointmentCalendarPage
      const email = person.contact?.email || person.email || null;
      const phone = person.contact?.phone || person.phone || person.tel || null;

      return {
        email: email,
        phone: phone,
      };
    }
    return { email: null, phone: null };
  };

 ✅ ปรับปรุง Helper function สำหรับรูปภาพ
  const getProfilePicture = (person, type) => {
    if (type === "patient") {
      return person.profilePic;
    } else if (type === "dentist") {
     ใช้ field photo เหมือนใน AppointmentCalendarPage
      return person.photo || person.profilePic || person.image;
    }
    return null;
  };

  const contactInfo = getContactInfo(person, type);
  const profilePicture = getProfilePicture(person, type);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-semibold text-gray-900 font-body">
            {type === "patient" ? "ข้อมูลผู้ป่วย" : "ข้อมูลทันตแพทย์"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <BsX size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Profile Section */}
          <div className="flex flex-col items-center mb-6">
            <img
              src={profilePicture || "/images/default-profile.png"}
              alt={person.name}
              className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-gray-100"
            />
            <h4 className="text-xl font-semibold text-gray-900 font-body">
              {person.name}
            </h4>
            <span
              className={`px-3 py-1 text-sm rounded-full font-body mt-2 ${
                type === "patient"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {type === "patient" ? "ผู้ป่วย" : "ทันตแพทย์"}
            </span>
          </div>

          {/* Information Grid */}
          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-center space-x-3">
              <BsEnvelope className="text-gray-400 flex-shrink-0" size={18} />
              <div>
                <p className="text-sm text-gray-500 font-body">อีเมล</p>
                <p className="text-gray-900 font-body">
                  {contactInfo.email || "-"}
                </p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex items-center space-x-3">
              <BsTelephone className="text-gray-400 flex-shrink-0" size={18} />
              <div>
                <p className="text-sm text-gray-500 font-body">เบอร์โทรศัพท์</p>
                <p className="text-gray-900 font-body">
                  {contactInfo.phone || "-"}
                </p>
              </div>
            </div>

            {/* Age & Gender for Patient */}
            {type === "patient" && person.birthDay && (
              <div className="flex items-center space-x-3">
                <BsCalendar className="text-gray-400 flex-shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500 font-body">อายุ</p>
                  <p className="text-gray-900 font-body">
                    {calculateAge(person.birthDay)} ปี
                  </p>
                </div>
              </div>
            )}

            {/* Gender for Patient */}
            {type === "patient" && person.gender && (
              <div className="flex items-center space-x-3">
                {person.gender === "เพศชาย" ? (
                  <BsGenderMale
                    className="text-blue-400 flex-shrink-0"
                    size={18}
                  />
                ) : (
                  <BsGenderFemale
                    className="text-pink-400 flex-shrink-0"
                    size={18}
                  />
                )}
                <div>
                  <p className="text-sm text-gray-500 font-body">เพศ</p>
                  <p className="text-gray-900 font-body">{person.gender}</p>
                </div>
              </div>
            )}

            {/* ✅ Treatments for Dentist - ปรับปรุงให้ครอบคลุมมากขึ้น */}
            {type === "dentist" &&
              person.treatmentID &&
              person.treatmentID.length > 0 && (
                <div className="flex items-start space-x-3">
                  <BsSearch
                    className="text-gray-400 flex-shrink-0 mt-1"
                    size={18}
                  />
                  <div>
                    <p className="text-sm text-gray-500 font-body">
                      รายการรักษาที่ทำได้
                    </p>
                    <div className="mt-1">
                      {person.treatmentID.map((treatment, index) => (
                        <span
                          key={index}
                          className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mr-1 mb-1 font-body"
                        >
                          {typeof treatment === "object"
                            ? treatment.name
                            : `รายการ ${index + 1}`}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {/* ✅ Experience for Dentist */}
            {type === "dentist" && person.experience && (
              <div className="flex items-center space-x-3">
                <BsAward className="text-gray-400 flex-shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500 font-body">ประสบการณ์</p>
                  <p className="text-gray-900 font-body">
                    {person.experience} ปี
                  </p>
                </div>
              </div>
            )}

            {/* ✅ License Number for Dentist */}
            {type === "dentist" && person.licenseNumber && (
              <div className="flex items-center space-x-3">
                <BsFileText className="text-gray-400 flex-shrink-0" size={18} />
                <div>
                  <p className="text-sm text-gray-500 font-body">
                    เลขใบประกอบวิชาชีพ
                  </p>
                  <p className="text-gray-900 font-body">
                    {person.licenseNumber}
                  </p>
                </div>
              </div>
            )}

            {/* ✅ Specializations for Dentist */}
            {type === "dentist" &&
              person.specializations &&
              person.specializations.length > 0 && (
                <div className="flex items-start space-x-3">
                  <svg
                    className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div>
                    <p className="text-sm text-gray-500 font-body">
                      ความเชี่ยวชาญ
                    </p>
                    <div className="mt-1">
                      {person.specializations.map((spec, index) => (
                        <span
                          key={index}
                          className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full mr-1 mb-1 font-body"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            {/* ✅ Bio/Description for Dentist */}
            {type === "dentist" && person.bio && (
              <div className="flex items-start space-x-3">
                <BsImage
                  className="text-gray-400 flex-shrink-0 mt-1"
                  size={18}
                />
                <div>
                  <p className="text-sm text-gray-500 font-body">เกี่ยวกับ</p>
                  <p className="text-gray-900 font-body text-sm mt-1 leading-relaxed">
                    {person.bio}
                  </p>
                </div>
              </div>
            )}

            {/* Registration Date */}
            <div className="flex items-center space-x-3">
              <BsCalendar className="text-gray-400 flex-shrink-0" size={18} />
              <div>
                <p className="text-sm text-gray-500 font-body">
                  วันที่{type === "patient" ? "สมัครสมาชิก" : "เพิ่มข้อมูล"}
                </p>
                <p className="text-gray-900 font-body">
                  {person.createdAt ? formatDate(person.createdAt) : "-"}
                </p>
              </div>
            </div>

            {/* Treatment Plans for Patient */}
            {type === "patient" &&
              person.treatmentPlans &&
              person.treatmentPlans.length > 0 && (
                <div className="flex items-start space-x-3">
                  <BsSearch
                    className="text-gray-400 flex-shrink-0 mt-1"
                    size={18}
                  />
                  <div>
                    <p className="text-sm text-gray-500 font-body">
                      แผนการรักษา
                    </p>
                    <div className="mt-1 space-y-2">
                      {person.treatmentPlans.map((plan, index) => (
                        <div key={index} className="bg-blue-50 p-3 rounded-lg">
                          <p className="font-semibold text-blue-900 font-body text-sm">
                            {plan.type}
                          </p>
                          {plan.remainingBalance && (
                            <p className="text-xs text-blue-700 font-body mt-1">
                              ยอดคงเหลือ:{" "}
                              {plan.remainingBalance.toLocaleString()} บาท
                            </p>
                          )}
                          {plan.notes && (
                            <p className="text-xs text-gray-600 font-body mt-1">
                              {plan.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex space-x-3">
            <button
              onClick={() => {
                if (type === "patient") {
                  window.open(`/dashboard/patient/${person._id}`, "_blank");
                } else {
                  window.open(`/dashboard/dentist/${person._id}`, "_blank");
                }
              }}
              className={`flex-1 py-2 px-4 rounded-lg transition-colors font-body ${
                type === "patient"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              ดูรายละเอียดเพิ่มเติม
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors font-body"
            >
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonModal;
