// src/pages/RubberColorStock.js
import React, { useState, useEffect, useRef } from "react";
import {
  BsPlus,
  BsPencil,
  BsTrash,
  BsSearch,
  BsFilter,
  BsChevronDown,
  BsX,
  BsImage,
  BsCheck,
  BsEye,
  BsBoxSeam,
  BsPalette,
  BsChevronUp,
  BsArrowUp,
  BsArrowDown,
  BsBarChart,
  BsCrop,
} from "react-icons/bs";
import apiService from "../api";
import { toast, ToastContainer } from "react-toastify";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import "react-toastify/dist/ReactToastify.css";
import AnimatedStatCard from "../components/AnimatedStatCard";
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

const RubberColorStock = () => {
  const [colors, setColors] = useState([]);
  const [topUsage, setTopUsage] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedColor, setSelectedColor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);ไฟล์ที่ Crop แล้ว
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const imgRef = useRef(null);

 State ใหม่สำหรับ Modal การ Crop
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState("");
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);

  const [colorData, setColorData] = useState({
    name: "",
    label: "",
    desc: "",
    stock: 0,
    isActive: true,
   ลบ imgUrl ออก
  });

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
        setImageSrc(reader.result.toString() || "")
      );
      reader.readAsDataURL(file);
      setIsCropperOpen(true);เปิด Modal สำหรับ Crop
    }
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const aspect = 122 / 116;
    const crop = centerCrop(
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
    setCrop(crop);
    imgRef.current = e.currentTarget;
  };

  const handleCropConfirm = async () => {
    if (completedCrop?.width && completedCrop?.height && imgRef.current) {
      const croppedImageBlob = await getCroppedImg(
        imgRef.current,
        completedCrop,
        "cropped-image.png"
      );
      setSelectedFile(croppedImageBlob);
      setPreviewUrl(URL.createObjectURL(croppedImageBlob));
      setIsCropperOpen(false);ปิด Modal Crop
      setImageSrc("");
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const [filterCriteria, setFilterCriteria] = useState({
    stockLevel: "",
    isActive: "true",
  });

  const [stats, setStats] = useState({
    totalColors: 0,
    activeColors: 0,
    totalStock: 0,
    lowStockCount: 0,
  });

 Fetch data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [colorsRes, topUsageRes] = await Promise.all([
        apiService.get("/api/rubber-color"),
        apiService.get("/api/rubber-color/top-usage"),
      ]);

      setColors(colorsRes.data);
      setTopUsage(topUsageRes.data);

     Calculate stats
      const totalColors = colorsRes.data.length;
      const activeColors = colorsRes.data.filter((c) => c.isActive).length;
      const totalStock = colorsRes.data.reduce((sum, c) => sum + c.stock, 0);
      const lowStockCount = colorsRes.data.filter((c) => c.stock <= 10).length;

      setStats({
        totalColors,
        activeColors,
        totalStock,
        lowStockCount,
      });
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

 Modal handlers
  const handleModalToggle = () => {
    if (!isModalOpen) {
      setColorData({
        name: "",
        label: "",
        desc: "",
        stock: 0,
        isActive: true,
      });
      setSelectedColor(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setIsEditMode(false);
      setIsModalOpen(true);
      setTimeout(() => setIsModalVisible(true), 10);
    } else {
      setIsModalVisible(false);
      setTimeout(() => {
        setIsModalOpen(false);
        setSelectedColor(null);
        setSelectedFile(null);
        setPreviewUrl(null);
        setIsEditMode(false);
      }, 300);
    }
  };

  const handleEdit = (color) => {
    setSelectedColor(color);
    setColorData({
      name: color.name,
      label: color.label,
      desc: color.desc,
      stock: color.stock,
      isActive: color.isActive,
    });
   ตั้งค่า preview สำหรับรูปภาพเดิม
    setPreviewUrl(color.imgUrl);
    setSelectedFile(null);
    setIsEditMode(true);
    setIsModalOpen(true);
    setTimeout(() => setIsModalVisible(true), 10);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setTimeout(() => {
      setIsModalOpen(false);
      setSelectedColor(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      setIsEditMode(false);
    }, 300);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setColorData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

 Save/Update color
  const handleSave = async () => {
    if (!colorData.name || !colorData.label || !colorData.desc) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", colorData.name);
      formData.append("label", colorData.label);
      formData.append("desc", colorData.desc);
      formData.append("stock", colorData.stock.toString());
      formData.append("isActive", colorData.isActive.toString());

     *** ใช้ selectedFile ที่เป็น Blob จากการ crop ***
      if (selectedFile) {
        formData.append(
          "colorImage",
          selectedFile,
          selectedFile.name || "cropped.png"
        );
      }

      const config = { headers: { "Content-Type": "multipart/form-data" } };

      if (isEditMode && selectedColor) {
        await apiService.put(
          `/api/rubber-color/${selectedColor._id}`,
          formData,
          config
        );
        toast.success("อัปเดตข้อมูลสีสำเร็จ");
      } else {
        await apiService.post("/api/rubber-color", formData, config);
        toast.success("เพิ่มข้อมูลสีสำเร็จ");
      }

      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error("Error saving color:", error);
      toast.error("ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

 Update stock
  const handleStockUpdate = async (colorId, delta) => {
    try {
      await apiService.put(`/api/rubber-color/${colorId}/stock`, { delta });
      toast.success(`${delta > 0 ? "เพิ่ม" : "ลด"}สต็อกสำเร็จ`);
      fetchData();
    } catch (error) {
      console.error("Error updating stock:", error);
      toast.error("ไม่สามารถอัปเดตสต็อกได้");
    }
  };

 Filter colors
  const filteredColors = colors.filter((color) => {
    const matchesSearch =
      color.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      color.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      color.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStockLevel =
      filterCriteria.stockLevel === "" ||
      (filterCriteria.stockLevel === "low" && color.stock <= 10) ||
      (filterCriteria.stockLevel === "medium" &&
        color.stock > 10 &&
        color.stock <= 50) ||
      (filterCriteria.stockLevel === "high" && color.stock > 50);

    const matchesActive =
      filterCriteria.isActive === "" ||
      color.isActive.toString() === filterCriteria.isActive;

    return matchesSearch && matchesStockLevel && matchesActive;
  });

  const getStockLevelBadge = (stock) => {
   เพิ่มเงื่อนไขใหม่: ถ้าสต็อกเป็น 0 ให้แสดงว่า "หมด" ก่อน
    if (stock === 0) {
      return (
        <span className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full text-xs font-medium">
          หมด
        </span>
      );
    }
   เงื่อนไขเดิมสำหรับสต็อกต่ำ จะทำงานเมื่อ stock อยู่ระหว่าง 1-10
    else if (stock <= 10) {
      return (
        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
          สต็อกต่ำ
        </span>
      );
    } else if (stock <= 50) {
      return (
        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
          สต็อกปานกลาง
        </span>
      );
    } else {
      return (
        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
          สต็อกเพียงพอ
        </span>
      );
    }
  };

  return (
    <>
      <div className="mt-4 grid grid-cols-12 gap-4 md:mt-6 md:gap-6 2xl:mt-7.5 2xl:gap-7.5">
        <div className="col-span-12 rounded-3xl bg-white px-8 pt-10 pb-10 shadow-2xl border border-gray-100 backdrop-blur-sm">
          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="relative">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-body">
                จัดการสต็อกสียางรัดฟัน
              </h1>
              <p className="text-gray-500 text-sm mt-2 font-body">
                จัดการสี สต็อก และติดตามการใช้งานสียางรัดฟัน
              </p>
              <div className="absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-20 animate-pulse"></div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 mb-12">
            <AnimatedStatCard
              title="สีทั้งหมด"
              value={stats.totalColors}
              subtitle={`${stats.activeColors} สีที่ใช้งาน`}
              icon={<BsPalette />}
              colorTheme="blue"
            />
            <AnimatedStatCard
              title="สต็อกรวม"
              value={stats.totalStock}
              subtitle="ชิ้น"
              icon={<BsBoxSeam />}
              colorTheme="green"
            />
            <AnimatedStatCard
              title="สต็อกต่ำ"
              value={stats.lowStockCount}
              subtitle="สี (≤ 10 ชิ้น)"
              icon={<BsArrowDown />}
              colorTheme="red"
            />
            <AnimatedStatCard
              title="ยอดนิยมเดือนนี้"
              value={topUsage.length > 0 ? topUsage[0]?.count || 0 : 0}
              subtitle={
                topUsage.length > 0
                  ? topUsage[0]?.color?.label || "ไม่มีข้อมูล"
                  : "ไม่มีข้อมูล"
              }
              icon={<BsArrowUp />}
              colorTheme="purple"
            />
          </div>

          {/* Top Usage Chart */}
          {topUsage.length > 0 && (
            <div className="mb-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center mb-4">
                <BsBarChart className="text-2xl text-purple-600 mr-3" />
                <h3 className="text-xl font-bold text-gray-800 font-body">
                  สีที่ใช้มากที่สุดเดือนนี้
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {topUsage.slice(0, 5).map((item, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <img
                        src={item.color?.imgUrl || "/images/default-color.png"}
                        alt={item.color?.label}
                        className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                      />
                      <div>
                        <div className="font-semibold text-gray-800 font-body text-sm">
                          {item.color?.label}
                        </div>
                        <div className="text-xs text-gray-500 font-body">
                          {item.color?.desc}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-purple-600 font-body">
                        {item.count}
                      </span>
                      <span className="text-xs text-gray-500 font-body ml-1">
                        ครั้ง
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Search and Filter */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <BsSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
              <input
                type="text"
                placeholder="ค้นหาสี (ชื่อ, คำอธิบาย)..."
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
                className={`absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-6 transition-all duration-300 ease-in-out origin-top-right ${
                  isFilterOpen
                    ? "transform opacity-100 scale-100"
                    : "transform opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <h3 className="font-semibold font-body text-gray-800 mb-4">
                  ตัวกรองข้อมูล
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      ระดับสต็อก
                    </label>
                    <select
                      name="stockLevel"
                      value={filterCriteria.stockLevel}
                      onChange={(e) =>
                        setFilterCriteria((prev) => ({
                          ...prev,
                          stockLevel: e.target.value,
                        }))
                      }
                      className="w-full p-3 border font-body border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="low">สต็อกต่ำ (≤ 10)</option>
                      <option value="medium">สต็อกปานกลาง (11-50)</option>
                      <option value="high">สต็อกเพียงพอ (มากกว่า 50)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-gray-700 mb-2">
                      สถานะ
                    </label>
                    <select
                      name="isActive"
                      value={filterCriteria.isActive}
                      onChange={(e) =>
                        setFilterCriteria((prev) => ({
                          ...prev,
                          isActive: e.target.value,
                        }))
                      }
                      className="w-full font-body p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">ทั้งหมด</option>
                      <option value="true">ใช้งาน</option>
                      <option value="false">ไม่ใช้งาน</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() =>
                      setFilterCriteria({ stockLevel: "", isActive: "true" })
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

            <button
              onClick={handleModalToggle}
              className="group relative overflow-hidden bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-body"
            >
              <div className="flex items-center space-x-3">
                <BsPlus
                  size={24}
                  className="transition-transform group-hover:rotate-90 duration-300"
                />
                <span>เพิ่มสีใหม่</span>
              </div>
            </button>
          </div>

          {/* Colors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading ? (
              <div className="col-span-full flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
              </div>
            ) : filteredColors.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <div className="text-gray-400 text-8xl mb-6">🎨</div>
                <h3 className="text-2xl font-semibold text-gray-600 mb-3 font-body">
                  ไม่พบข้อมูลสี
                </h3>
                <p className="text-gray-500 font-body">
                  ไม่พบสีที่ตรงกับเงื่อนไขการค้นหา
                </p>
              </div>
            ) : (
              filteredColors.map((color, index) => (
                <div
                  key={color._id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 overflow-hidden"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Color Preview */}
                  <div className="h-32 relative overflow-hidden">
                    <img
                      src={color.imgUrl || "/images/default-color.png"}
                      alt={color.label}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      {color.isActive ? (
                        <span className="px-2 py-1 bg-green-500 text-white rounded-full text-xs font-body">
                          ใช้งาน
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-500 text-white rounded-full text-xs font-body">
                          ไม่ใช้งาน
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Color Info */}
                  <div className="p-4">
                    <div className="mb-3">
                      <h3 className="font-bold text-lg text-gray-800 font-body mb-1">
                        {color.label}
                      </h3>
                      <p className="text-sm text-gray-600 font-body">
                        {color.desc}
                      </p>
                    </div>

                    {/* Stock Info */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700 font-body">
                          สต็อก
                        </span>
                        {getStockLevelBadge(color.stock)}
                      </div>
                      <div className="text-2xl font-bold text-gray-900 font-body">
                        {color.stock} ชิ้น
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mb-3">
                      <button
                        onClick={() => handleStockUpdate(color._id, -1)}
                        disabled={color.stock <= 0}
                        className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 rounded-lg transition-colors font-body text-sm"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => handleStockUpdate(color._id, 1)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition-colors font-body text-sm"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => handleStockUpdate(color._id, 10)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition-colors font-body text-sm"
                      >
                        +10
                      </button>
                    </div>

                    <button
                      onClick={() => handleEdit(color)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-body"
                    >
                      <BsPencil className="text-sm" />
                      <span>แก้ไข</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && !isCropperOpen /* เพิ่มเงื่อนไข !isCropperOpen */ && (
        <div
          className={`fixed inset-0 flex items-center justify-center z-9999 p-4 transition-opacity duration-300 ease-in-out ${
            isModalVisible
              ? "bg-black bg-opacity-60 backdrop-blur-sm opacity-100"
              : "opacity-0"
          }`}
        >
          <div
            className={`bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden transition-all duration-300 ease-in-out ${
              isModalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-600 text-white px-8 py-6 flex justify-between items-center rounded-t-3xl">
              <div>
                <h3 className="text-3xl font-bold font-body">
                  {isEditMode ? "แก้ไขข้อมูลสี" : "เพิ่มสีใหม่"}
                </h3>
                <p className="text-blue-100 font-body mt-2">
                  กรุณากรอกข้อมูลสียางรัดฟันให้ครบถ้วน
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-3 hover:bg-white hover:bg-opacity-20 rounded-full transition-all duration-300 transform hover:scale-110"
              >
                <BsX className="text-3xl" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="px-8 py-6 max-h-[calc(95vh-200px)] overflow-y-auto">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                  <h4 className="text-xl font-bold text-gray-800 font-body mb-4 flex items-center">
                    <BsPalette className="mr-3 text-blue-600" />
                    ข้อมูลพื้นฐาน
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        ชื่อสี (ภาษาอังกฤษ) *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={colorData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                        placeholder="เช่น light_pink"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        ชื่อที่แสดง *
                      </label>
                      <input
                        type="text"
                        name="label"
                        value={colorData.label}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                        placeholder="เช่น Light Pink"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        คำอธิบาย *
                      </label>
                      <input
                        type="text"
                        name="desc"
                        value={colorData.desc}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-body"
                        placeholder="เช่น ชมพูพาสเทล"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        รูปภาพสี
                      </label>

                      {/* File Upload Area */}
                      <div className="space-y-4">
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all duration-300"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                          />
                          <BsImage className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600 font-body mb-2">
                            คลิกเพื่อเลือกรูปภาพ หรือลากไฟล์มาวาง
                          </p>
                          <p className="text-xs text-gray-500 font-body">
                            อัตราส่วน 122x116 (ขนาดไม่เกิน 5MB)
                          </p>
                        </div>

                        {/* Image Preview */}
                        {previewUrl && (
                          <div className="relative inline-block">
                            <img
                              src={previewUrl}
                              alt="Preview"
                              className="w-32 h-auto rounded-lg object-cover border-2 border-gray-200 shadow-sm"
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
                    </div>
                  </div>
                </div>

                {/* Stock & Status */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-green-200">
                  <h4 className="text-xl font-bold text-gray-800 font-body mb-4 flex items-center">
                    <BsBoxSeam className="mr-3 text-green-600" />
                    สต็อกและสถานะ
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2 font-body">
                        จำนวนสต็อก
                      </label>
                      <input
                        type="number"
                        name="stock"
                        value={colorData.stock}
                        onChange={handleChange}
                        min="0"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300 font-body"
                        placeholder="0"
                      />
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center cursor-pointer font-body">
                        <input
                          type="checkbox"
                          name="isActive"
                          checked={colorData.isActive}
                          onChange={handleChange}
                          className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500 mr-3"
                        />
                        <span className="text-sm font-semibold text-gray-700">
                          ใช้งานสีนี้
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gradient-to-r from-gray-50 to-gray-100 px-8 py-6 flex justify-end gap-4 rounded-b-3xl border-t border-gray-200">
              <button
                onClick={handleCloseModal}
                className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300 font-semibold font-body"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSave}
                disabled={
                  loading ||
                  !colorData.name ||
                  !colorData.label ||
                  !colorData.desc
                }
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 shadow-lg font-body"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span className="font-semibold">กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <BsCheck className="text-lg" />
                    <span className="font-semibold">
                      {isEditMode ? "อัปเดต" : "เพิ่มสี"}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Image Cropper Modal --- */}
      {isCropperOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[10000] p-4 bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gray-100 p-4 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800 font-body flex items-center">
                <BsCrop className="mr-3 text-gray-600" />
                ตัดรูปภาพ
              </h3>
              <button
                onClick={() => setIsCropperOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-full"
              >
                <BsX className="text-2xl" />
              </button>
            </div>

            <div className="p-6 flex-grow overflow-y-auto bg-gray-50">
              {imageSrc && (
                <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={122 / 116}อัตราส่วนตามที่ต้องการ
                  minWidth={122}กำหนดขนาดขั้นต่ำ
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

export default RubberColorStock;
