// src/pages/HelpStaff.js

import React from "react";
import { BsChevronLeft, BsEnvelope, BsTelephone } from "react-icons/bs";

export default function HelpStaff() {
  return (
    <div className="min-h-screen">
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center">
          <button
            onClick={() => window.history.back()}
            className="mr-3 text-gray-500 hover:text-blue-600 px-2 py-1"
          >
            <BsChevronLeft className="inline w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-body">
              ศูนย์ช่วยเหลือเจ้าหน้าที่
            </h1>
            <p className="text-gray-500 text-sm mt-1 font-body">
              สอบถามข้อมูลระบบ แจ้งปัญหา หรือติดต่อฝ่าย IT
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-3 font-body">
            คู่มือการใช้งานระบบสำหรับเจ้าหน้าที่
          </h2>
          <a
            href="/manual/admin-user-manual.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline font-body"
          >
            ดาวน์โหลดคู่มือ (PDF)
          </a>

          <h2 className="text-lg font-semibold mt-6 mb-2 font-body">
            ติดต่อทีม IT/ฝ่ายดูแลระบบ
          </h2>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 font-body">
              <BsEnvelope /> อีเมล: it@studiodental.com
            </div>
            <div className="flex items-center gap-2 font-body">
              <BsTelephone /> เบอร์: 02-123-4567 ต่อ 99 (เวลางาน)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
