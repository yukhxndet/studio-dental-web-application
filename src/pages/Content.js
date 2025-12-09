// D:\Project\studio-dental-project-webapp\src\pages\Content.js
import React, { useState, useEffect, useRef } from "react";
import {
  BsPlus,
  BsFilter,
  BsSearch,
  BsEye,
  BsPencil,
  BsTrash,
  BsChevronDown,
  BsChevronUp,
  BsCalendar,
  BsFileText,
  BsNewspaper,
  BsGift,
  BsToggleOn,
  BsToggleOff,
  BsX,
  BsCloudUpload,
  BsCalendarEvent,
  BsCheck,
} from "react-icons/bs";
import { MdArticle, MdLocalOffer, MdNewspaper } from "react-icons/md";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AnimatedStatCard from "../components/AnimatedStatCard";
import moment from "moment";
import "moment/locale/th";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { BsCrop } from "react-icons/bs";เพิ่มไอคอนถ้าต้องการ

moment.locale("th");

function getCroppedImg(image, crop, fileName) {
  const canvas = document.createElement("canvas");
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext("2d");

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Canvas is empty"));
        return;
      }
      blob.name = fileName;
      resolve(blob);
    }, "image/png");
  });
}

const Content = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [isReadModalOpen, setIsReadModalOpen] = useState(false);
  const [isReadModalVisible, setIsReadModalVisible] = useState(false);
  const [readContent, setReadContent] = useState(null);
  const [imageFile, setImageFile] = useState(null);
 Stats state
  const [stats, setStats] = useState({
    totalContents: 0,
    activeContents: 0,
    promotionsThisMonth: 0,
    newsThisMonth: 0,
    articlesThisMonth: 0,
  });

 Form data for create/edit
  const [formData, setFormData] = useState({
    title: "",
    contentType: "news",
    content: "",
    coverImg: "",
    startDate: "",
    endDate: "",
    isActive: true,
  });

  const [imagePreview, setImagePreview] = useState("");
  const [croppedImageFile, setCroppedImageFile] = useState(null);state ใหม่สำหรับเก็บไฟล์ที่ crop แล้ว
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState("");
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);

  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

 Fetch all contents
 D:\Project\studio-dental-project-webapp\src\pages\Content.js
  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/api/content");
      console.log("✅ Fetched response structure:", response.data);ตรวจสอบโครงสร้าง

     **✅ การแก้ไขที่สำคัญ:** ดึงข้อมูลจาก response.data.data
      const contentData = response.data.data;

      if (!Array.isArray(contentData)) {
       หากยังไม่ใช่อาร์เรย์ ให้ Log คำเตือนและหยุดทำงาน
        console.warn(
          "⚠️ Content data is not an array (Response structure mismatch). Received:",
          contentData
        );
        setContents([]);
        calculateStats([]);ต้องส่งอาร์เรย์เปล่าไปคำนวณสถิติ
        return;
      }

      console.log("✅ Fetched contents successful. Count:", contentData.length);
      setContents(contentData);
      calculateStats(contentData);
    } catch (error) {
     ...
      console.error("Error fetching contents:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

 Calculate statistics
  const calculateStats = (contentData) => {
    if (!Array.isArray(contentData)) {
      console.error("calculateStats received non-array data:", contentData);
     รีเซ็ต stats เป็น 0 หากข้อมูลผิดพลาด
      setStats({
        totalContents: 0,
        activeContents: 0,
        promotionsThisMonth: 0,
        newsThisMonth: 0,
        articlesThisMonth: 0,
      });
      return;
    }
    const now = new Date();

    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const totalContents = contentData.length;
    const activeContents = contentData.filter((c) => c.isActive).length;
    const promotionsThisMonth = contentData.filter(
      (c) =>
        c.contentType === "promotion" &&
        new Date(c.createdAt).getMonth() === thisMonth &&
        new Date(c.createdAt).getFullYear() === thisYear
    ).length;

    const newsThisMonth = contentData.filter(
      (c) =>
        c.contentType === "news" &&
        new Date(c.createdAt).getMonth() === thisMonth &&
        new Date(c.createdAt).getFullYear() === thisYear
    ).length;

    const articlesThisMonth = contentData.filter(
      (c) =>
        c.contentType === "article" &&
        new Date(c.createdAt).getMonth() === thisMonth &&
        new Date(c.createdAt).getFullYear() === thisYear
    ).length;

    setStats({
      totalContents,
      activeContents,
      promotionsThisMonth,
      newsThisMonth,
      articlesThisMonth,
    });
  };

  useEffect(() => {
    fetchContents();
  }, []);

 Read Modal handlers
  const handleReadContent = (content) => {
    setReadContent(content);
    setIsReadModalOpen(true);
    setTimeout(() => setIsReadModalVisible(true), 10);
  };

  const handleCloseReadModal = () => {
    setIsReadModalVisible(false);
    setTimeout(() => {
      setIsReadModalOpen(false);
      setReadContent(null);
    }, 300);
  };

 Modal handlers
  const handleModalToggle = () => {
    if (!isModalOpen) {
      setSelectedContent(null);
      setIsEditMode(false);
      resetForm();
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);
    } else {
      setIsModalVisible(false);
      setTimeout(() => {
        setIsModalOpen(false);
        setSelectedContent(null);
        setIsEditMode(false);
        resetForm();
      }, 300);
    }
  };

 Reset form
  const resetForm = () => {
    setFormData({
      title: "",
      contentType: "news",
      content: "",
      coverImg: "",
      startDate: "",
      endDate: "",
      isActive: true,
    });
   ✅ แก้ไข
    setCroppedImageFile(null);
    setImagePreview("");
    setImageSrc("");
    setCrop(undefined);
  };

 Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) {
        toast.error("กรุณาเลือกไฟล์รูปภาพเท่านั้น");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("ขนาดไฟล์ไม่ควรเกิน 5MB");
        return;
      }
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        setImageSrc(reader.result?.toString() || "")
      );
      reader.readAsDataURL(file);
      setIsCropperOpen(true);เปิด Modal สำหรับ Crop
    }
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const aspect = 280 / 140;<-- อัตราส่วนที่ต้องการ (2:1)
    const newCrop = centerCrop(
      makeAspectCrop(
        {
          unit: "%",
          width: 90,
        },
        aspect,
        width,
        height
      ),
      width,
      height
    );
    setCrop(newCrop);
    imgRef.current = e.currentTarget;
  };

  const handleCropConfirm = async () => {
    if (completedCrop?.width && completedCrop?.height && imgRef.current) {
      const croppedImageBlob = await getCroppedImg(
        imgRef.current,
        completedCrop,
        "cropped-cover.png"
      );
      setCroppedImageFile(croppedImageBlob);
      setImagePreview(URL.createObjectURL(croppedImageBlob));
      setIsCropperOpen(false);ปิด Modal Crop
      setImageSrc("");
    }
  };
  const handleRemoveImage = () => {
    setCroppedImageFile(null);
    setImagePreview(isEditMode ? formData.coverImg : "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

 Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

 Handle edit content
  const handleEdit = (content) => {
   ป้องกันการเปิด modal อ่านพร้อมกัน
    if (isReadModalOpen) {
      handleCloseReadModal();
    }

    setSelectedContent(content);
    setFormData({
      title: content.title || "",
      contentType: content.contentType || "news",
      content: content.content || "",
      coverImg: content.coverImg || "",
      startDate: content.startDate
        ? moment(content.startDate).format("YYYY-MM-DD")
        : "",
      endDate: content.endDate
        ? moment(content.endDate).format("YYYY-MM-DD")
        : "",
      isActive: content.isActive !== undefined ? content.isActive : true,
    });
    setImagePreview(content.coverImg || "");
    setIsEditMode(true);
    setIsModalOpen(true);
    setTimeout(() => setIsModalVisible(true), 10);
  };

 Handle save (create/update)
 D:\Project\studio-dental-project-webapp\src\pages\Content.js

 Handle save (create/update)
  const handleSave = async () => {
   ✅ Validation ที่ถูกต้องและกระชับ
    if (!formData.title.trim()) {
      toast.error("กรุณาใส่หัวข้อ");
      return;
    }
    if (!formData.content.trim()) {
      toast.error("กรุณาใส่เนื้อหา");
      return;
    }
   ตรวจสอบรูปภาพเฉพาะตอน "สร้างใหม่" เท่านั้น และใช้ state ที่ถูกต้อง (`croppedImageFile`)
    if (!isEditMode && !croppedImageFile) {
      toast.error("กรุณาเลือกรูปภาพ");
      return;
    }

    try {
      setLoading(true);

      const submitData = new FormData();
      submitData.append("title", formData.title.trim());
      submitData.append("contentType", formData.contentType);
      submitData.append("description", "");
      submitData.append("content", formData.content.trim());
      submitData.append("isActive", formData.isActive);

      if (formData.startDate) {
        submitData.append("startDate", formData.startDate);
      }
      if (formData.endDate) {
        submitData.append("endDate", formData.endDate);
      }

     ส่วนนี้ถูกต้องแล้ว ไม่ต้องแก้ไข
      if (croppedImageFile) {
        submitData.append("coverImg", croppedImageFile, "cropped-cover.png");
      } else if (isEditMode && formData.coverImg) {
       ไม่ต้องทำอะไรถ้าเป็นการแก้ไขและไม่เปลี่ยนรูป
      }

      let response;
      if (isEditMode) {
        response = await apiService.put(
          `/api/content/${selectedContent._id}`,
          submitData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      } else {
        response = await apiService.post("/api/content", submitData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      toast.success(isEditMode ? "แก้ไขเนื้อหาสำเร็จ" : "สร้างเนื้อหาสำเร็จ");
      handleModalToggle();
      fetchContents();
    } catch (error) {
      console.error("Error saving content:", error);
      const errorMessage =
        error.response?.data?.error || "ไม่สามารถบันทึกข้อมูลได้";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

 Handle delete
  const handleDelete = async (contentId, title) => {
    if (window.confirm(`คุณต้องการลบ "${title}" ใช่หรือไม่?`)) {
      try {
        await apiService.delete(`/api/content/${contentId}`);
        toast.success("ลบเนื้อหาสำเร็จ");
        fetchContents();
      } catch (error) {
        console.error("Error deleting content:", error);
        toast.error("ไม่สามารถลบข้อมูลได้");
      }
    }
  };

 Handle toggle status
  const handleToggleStatus = async (contentId, currentStatus) => {
    try {
      await apiService.patch(`/api/content/${contentId}/toggle`);
      toast.success("เปลี่ยนสถานะสำเร็จ");
      fetchContents();
    } catch (error) {
      console.error("Error toggling status:", error);
      toast.error("ไม่สามารถเปลี่ยนสถานะได้");
    }
  };

 Get content type info
  const getContentTypeInfo = (contentType) => {
    switch (contentType) {
      case "promotion":
        return {
          title: "โปรโมชั่น",
          icon: <MdLocalOffer />,
          color: "text-green-600",
          bgColor: "bg-green-100",
        };
      case "article":
        return {
          title: "บทความ",
          icon: <MdArticle />,
          color: "text-blue-600",
          bgColor: "bg-blue-100",
        };
      case "news":
        return {
          title: "ข่าวสาร",
          icon: <MdNewspaper />,
          color: "text-orange-600",
          bgColor: "bg-orange-100",
        };
      default:
        return {
          title: "เนื้อหา",
          icon: <BsFileText />,
          color: "text-gray-600",
          bgColor: "bg-gray-100",
        };
    }
  };

 Filter contents
  const filteredContents = (contents || []).filter((content) => {
   ✅ แก้ไขตรงนี้
    const searchText = searchQuery.toLowerCase();
    const matchesSearch =
      content.title?.toLowerCase().includes(searchText) ||
      content.displayDescription?.toLowerCase().includes(searchText) ||
      content.content?.toLowerCase().includes(searchText);

    const matchesType =
      filterType === "all" || content.contentType === filterType;

    return matchesSearch && matchesType;
  });

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .content-scrollbar::-webkit-scrollbar { display: none; }
        .content-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .content-display {
          white-space: pre-wrap;
          word-wrap: break-word;
          line-height: 1.6;
        }
      `}</style>

      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Enhanced Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                จัดการเนื้อหา
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการข่าวสาร โปรโมชั่น และบทความทั้งหมดในระบบ
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-5 mb-12">
            <AnimatedStatCard
              title="เนื้อหาทั้งหมด"
              value={stats.totalContents}
              subtitle="รายการ"
              icon={<BsFileText />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="เนื้อหาที่เปิดใช้งาน"
              value={stats.activeContents}
              subtitle="รายการ"
              icon={<BsToggleOn />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="โปรโมชั่นเดือนนี้"
              value={stats.promotionsThisMonth}
              subtitle="รายการใหม่"
              icon={<BsGift />}
              colorTheme="purple"
            />
            <AnimatedStatCard
              title="ข่าวสารเดือนนี้"
              value={stats.newsThisMonth}
              subtitle="รายการใหม่"
              icon={<BsNewspaper />}
              colorTheme="orange"
            />
            <AnimatedStatCard
              title="บทความเดือนนี้"
              value={stats.articlesThisMonth}
              subtitle="รายการใหม่"
              icon={<MdArticle />}
              colorTheme="pink"
            />
          </div>

          {/* Search and Filter Section */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหาเนื้อหา (หัวข้อ, เนื้อหา)..."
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
                  className={`transition-transform ${
                    isFilterOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-6 transition-all duration-300 ease-in-out origin-top-right ${
                  isFilterOpen
                    ? "transform opacity-100 scale-100"
                    : "transform opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <h3 className="font-semibold font-body text-gray-800 mb-4">
                  ประเภทเนื้อหา
                </h3>
                <div className="space-y-2">
                  {[
                    { value: "all", label: "ทั้งหมด" },
                    { value: "news", label: "ข่าวสาร" },
                    { value: "promotion", label: "โปรโมชั่น" },
                    { value: "article", label: "บทความ" },
                  ].map((type) => (
                    <label
                      key={type.value}
                      className="flex items-center cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="contentType"
                        value={type.value}
                        checked={filterType === type.value}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="mr-3 text-blue-600"
                      />
                      <span className="font-body text-gray-700">
                        {type.label}
                      </span>
                    </label>
                  ))}
                </div>
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="w-full mt-4 px-4 py-2 font-body bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  ตกลง
                </button>
              </div>
            </div>

            <button
              onClick={handleModalToggle}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
            >
              <div className="flex items-center space-x-3">
                <BsPlus
                  size={24}
                  className="transition-transform group-hover:rotate-90 duration-300"
                />
                <span>เพิ่มเนื้อหาใหม่</span>
              </div>
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </button>
          </div>

          {/* Content Table */}
          <div className="bg-gray-50 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      เนื้อหา
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      ประเภท
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      วันที่สร้าง
                    </th>
                    <th className="px-6 py-4 text-left font-body text-sm font-semibold text-gray-700">
                      สถานะ
                    </th>
                    <th className="px-6 py-4 text-center font-body text-sm font-semibold text-gray-700">
                      จัดการ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                          <span className="ml-3 font-body text-gray-500">
                            กำลังโหลดข้อมูล...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredContents.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-12 font-body text-center text-gray-500"
                      >
                        ไม่พบข้อมูลเนื้อหา
                      </td>
                    </tr>
                  ) : (
                    filteredContents.map((content, index) => {
                      const typeInfo = getContentTypeInfo(content.contentType);
                      return (
                        <tr
                          key={content._id}
                          className="animate-fade-in-up hover:bg-gray-50 transition-colors duration-200"
                          style={{ animationDelay: `${index * 80}ms` }}
                        >
                          <td className="px-6 py-4">
                            {/* ✅ ข้อที่ 1: ทำให้รูปและข้อความกดอ่านได้ */}
                            <div
                              className="flex items-center cursor-pointer group"
                              onClick={() => handleReadContent(content)}
                            >
                              <img
                                className="w-16 h-12 rounded-lg object-cover border-2 border-gray-200 mr-4 group-hover:scale-105 transition-transform duration-300"
                                src={
                                  content.coverImg ||
                                  "/images/default-content.png"
                                }
                                alt={content.title}
                              />
                              <div>
                                <div className="text-base font-body font-semibold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors duration-300">
                                  {content.title}
                                </div>
                                <div className="text-sm font-body text-gray-500 line-clamp-2 max-w-md">
                                  {content.content
                                    ? content.content.substring(0, 100) + "..."
                                    : "ไม่มีเนื้อหา"}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${typeInfo.bgColor} ${typeInfo.color}`}
                            >
                              {typeInfo.icon}
                              {typeInfo.title}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-body text-gray-900">
                            {moment(content.createdAt).format("DD MMM YYYY")}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() =>
                                handleToggleStatus(
                                  content._id,
                                  content.isActive
                                )
                              }
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                content.isActive
                                  ? "bg-green-100 text-green-800 hover:bg-green-200"
                                  : "bg-red-100 text-red-800 hover:bg-red-200"
                              }`}
                            >
                              {content.isActive ? (
                                <BsToggleOn />
                              ) : (
                                <BsToggleOff />
                              )}
                              {content.isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {/* ✅ ข้อที่ 1: เอาปุ่มอ่านออกไป */}
                              <button
                                onClick={() => handleEdit(content)}
                                className="inline-flex items-center gap-1 px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200 font-body"
                              >
                                <BsPencil />
                                แก้ไข
                              </button>
                              <button
                                onClick={() =>
                                  handleDelete(content._id, content.title)
                                }
                                className="inline-flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200 font-body"
                              >
                                <BsTrash />
                                ลบ
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Read Content Modal */}
      {isReadModalOpen && readContent && (
        <div
          className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-opacity duration-300 ease-in-out ${
            isReadModalVisible
              ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isReadModalVisible
                ? "scale-100 opacity-100"
                : "scale-95 opacity-0"
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 via-purple-700 to-pink-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-medium">
                  {getContentTypeInfo(readContent.contentType).title}
                </span>
                <div>
                  <h3 className="text-2xl font-bold font-body">
                    {readContent.title}
                  </h3>
                  <p className="text-purple-100 font-body mt-1">
                    {moment(readContent.createdAt).format("DD MMMM YYYY")}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseReadModal}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-3xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="content-scrollbar overflow-y-auto max-h-[calc(95vh-200px)]">
              <div className="p-8">
                {readContent.coverImg && (
                  <div className="mb-8">
                    <img
                      src={readContent.coverImg}
                      alt={readContent.title}
                      className="w-full max-h-96 object-cover rounded-2xl shadow-lg"
                    />
                  </div>
                )}

                {readContent.contentType === "promotion" &&
                  (readContent.startDate || readContent.endDate) && (
                    <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                      <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
                        <BsCalendarEvent />
                        <span>ระยะเวลาโปรโมชั่น</span>
                      </div>
                      <div className="text-sm text-green-600">
                        {readContent.startDate && (
                          <span>
                            เริ่ม:{" "}
                            {moment(readContent.startDate).format(
                              "DD MMMM YYYY"
                            )}
                          </span>
                        )}
                        {readContent.startDate && readContent.endDate && (
                          <span> - </span>
                        )}
                        {readContent.endDate && (
                          <span>
                            สิ้นสุด:{" "}
                            {moment(readContent.endDate).format("DD MMMM YYYY")}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                <div className="prose max-w-none">
                  <div className="content-display text-gray-700 font-body text-base leading-relaxed">
                    {readContent.content || "ไม่มีเนื้อหา"}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">สถานะการเผยแพร่</div>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                        readContent.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {readContent.isActive ? <BsToggleOn /> : <BsToggleOff />}
                      {readContent.isActive ? "เผยแพร่แล้ว" : "ไม่เผยแพร่"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-4 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={() => handleEdit(readContent)}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-300 font-semibold font-body flex items-center gap-2"
              >
                <BsPencil />
                แก้ไข
              </button>
              <button
                onClick={handleCloseReadModal}
                className="px-6 py-2 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 font-semibold font-body"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && !isCropperOpen && (
        <div
          className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-opacity duration-300 ease-in-out ${
            isModalVisible
              ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
              <div>
                <h3 className="text-3xl font-bold font-body">
                  {isEditMode ? "แก้ไขเนื้อหา" : "เพิ่มเนื้อหาใหม่"}
                </h3>
                <p className="text-blue-100 font-body mt-2">
                  {isEditMode
                    ? "แก้ไขข้อมูลเนื้อหาให้ถูกต้อง"
                    : "สร้างเนื้อหาใหม่สำหรับผู้ป่วย"}
                </p>
              </div>
              <button
                onClick={handleModalToggle}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-3xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="content-scrollbar overflow-y-auto max-h-[calc(95vh-200px)]">
              <div className="px-8 py-6">
                <div className="grid grid-cols-1  gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Content Type Selection */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 shadow-sm">
                      <div className="flex items-center mb-6">
                        <div className="bg-blue-500 p-3 rounded-xl mr-4">
                          <BsFileText className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ประเภทเนื้อหา
                        </h4>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        {[
                          {
                            value: "news",
                            label: "ข่าวสาร",
                            icon: <BsNewspaper />,
                          },
                          {
                            value: "promotion",
                            label: "โปรโมชั่น",
                            icon: <BsGift />,
                          },
                          {
                            value: "article",
                            label: "บทความ",
                            icon: <MdArticle />,
                          },
                        ].map((type) => (
                          <label key={type.value} className="cursor-pointer">
                            <input
                              type="radio"
                              name="contentType"
                              value={type.value}
                              checked={formData.contentType === type.value}
                              onChange={handleInputChange}
                              className="sr-only"
                            />
                            {/* ✅ MODIFY THIS BLOCK */}
                            <div
                              className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center justify-center h-full ${
                                formData.contentType === type.value
                                  ? "border-blue-500 bg-blue-100 text-blue-700"
                                  : "border-gray-300 bg-white text-gray-600 hover:border-gray-400"
                              }`}
                            >
                              <div className="text-2xl mb-2">{type.icon}</div>
                              <div className="font-body text-sm font-semibold text-center">
                                {type.label}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* ✅ ข้อที่ 2: ย้ายปุ่มเผยแพร่มาไว้ตรงนี้ */}
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200 shadow-sm relative">
                      <div className="absolute top-6 right-6">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <div
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                              formData.isActive ? "bg-green-500" : "bg-gray-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                formData.isActive
                                  ? "translate-x-6"
                                  : "translate-x-1"
                              }`}
                            />
                          </div>
                          <span
                            className={`ml-3 font-body text-sm font-medium ${
                              formData.isActive
                                ? "text-green-600"
                                : "text-gray-500"
                            }`}
                          >
                            {formData.isActive ? "เผยแพร่" : "ปิด"}
                          </span>
                        </label>
                      </div>
                      <div className="flex items-center mb-6">
                        <div className="bg-green-500 p-3 rounded-xl mr-4">
                          <BsFileText className="text-white text-xl" />
                        </div>
                        <h4 className="text-2xl font-bold text-gray-800 font-body">
                          ข้อมูลและเนื้อหา
                        </h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            หัวข้อ *
                          </label>
                          <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                            placeholder="ใส่หัวข้อเนื้อหา"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            รูปปก *
                          </label>
                          <div
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-all duration-300"
                          >
                            <input
                              ref={fileInputRef}
                              type="file"
                              onChange={handleFileSelect}
                              accept="image/*"
                              className="hidden"
                            />
                            <BsCloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-600 font-body mb-2">
                              คลิกเพื่อเลือกรูปภาพ
                            </p>
                            <p className="text-xs text-gray-500 font-body">
                              อัตราส่วน 280x140 (ขนาดไม่เกิน 5MB)
                            </p>
                          </div>

                          {imagePreview && (
                            <div className="relative mt-4 w-fit">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="w-[280px] h-[140px] object-cover rounded-xl border-2 border-green-200"
                              />
                              <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                              >
                                <BsX className="text-sm" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                            เนื้อหา *
                          </label>
                          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg mb-4">
                            <div className="flex items-center">
                              <div className="text-blue-400 mr-2">💡</div>
                              <p className="text-sm text-blue-700 font-body">
                                <strong>แนะนำการเขียนโพสต์:</strong> กด Enter
                                เพื่อขึ้นบรรทัดใหม่
                              </p>
                            </div>
                          </div>
                          <textarea
                            name="content"
                            value={formData.content}
                            onChange={handleInputChange}
                            rows="10"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body leading-6"
                            placeholder="ใส่เนื้อหาของคุณที่นี่..."
                            style={{ whiteSpace: "pre-wrap" }}
                          />
                        </div>
                      </div>
                    </div>

                    {formData.contentType === "promotion" && (
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200 shadow-sm">
                        <div className="flex items-center mb-6">
                          <div className="bg-purple-500 p-3 rounded-xl mr-4">
                            <BsCalendarEvent className="text-white text-xl" />
                          </div>
                          <h4 className="text-2xl font-bold text-gray-800 font-body">
                            ช่วงเวลาโปรโมชั่น
                          </h4>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                              วันที่เริ่ม
                            </label>
                            <input
                              type="date"
                              name="startDate"
                              value={formData.startDate}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                              วันที่สิ้นสุด
                            </label>
                            <input
                              type="date"
                              name="endDate"
                              value={formData.endDate}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 font-body"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={handleModalToggle}
                className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 font-semibold font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSave}
                disabled={loading || !formData.title || !formData.content}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg font-body"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span className="font-semibold">
                      {isEditMode ? "กำลังแก้ไข..." : "กำลังสร้าง..."}
                    </span>
                  </>
                ) : (
                  <>
                    <BsPlus className="text-lg" />
                    <span className="font-semibold">
                      {isEditMode ? "บันทึกการแก้ไข" : "สร้างเนื้อหา"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {isCropperOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[10000] p-4 bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800 font-body flex items-center">
                <BsCrop className="mr-3 text-gray-600" />
                ตัดรูปภาพหน้าปก
              </h3>
              <button
                onClick={() => setIsCropperOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-full"
              >
                <BsX className="text-2xl" />
              </button>
            </div>

            <div className="p-6 flex-grow flex items-center justify-center overflow-auto bg-gray-50">
              {imageSrc && (
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={280 / 140}อัตราส่วน 2:1
                  minWidth={280}ขนาดขั้นต่ำ
                >
                  <img
                    ref={imgRef}
                    alt="Crop me"
                    src={imageSrc}
                    onLoad={onImageLoad}
                    className="max-w-full max-h-[60vh]"
                  />
                </ReactCrop>
              )}
            </div>

            <div className="bg-gray-100 px-6 py-4 flex justify-end gap-4 border-t">
              <button
                onClick={() => setIsCropperOpen(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-200 font-semibold font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleCropConfirm}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold font-body flex items-center gap-2"
              >
                <BsCheck className="text-xl" />
                ยืนยันการตัด
              </button>
            </div>
          </div>
        </div>
      )}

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

export default Content;
