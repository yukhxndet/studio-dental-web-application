// D:\Project\studio-dental-project-webapp\src\pages\Login.js (เวอร์ชันอัปเดต)

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "../api";
import "../global.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { signInService } from "../services";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

 State สำหรับจัดการ Animation
  const [loginStatus, setLoginStatus] = useState("idle");
  const [welcomeName, setWelcomeName] = useState("");
  const [welcomeProfilePic, setWelcomeProfilePic] = useState("");✅ 1. เพิ่ม State สำหรับเก็บ URL รูปโปรไฟล์
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    try {
      const platform = "web";
      const data = await signInService({ email, password, platform });

      if (data && data.status === "ok") {
        localStorage.setItem("token", data.token);

        const userResponse = await apiService.post("/userdata", {
          token: data.token,
        });
        if (userResponse.data && userResponse.data.user) {
          const user = userResponse.data.user;
          const profilePicUrl =
            user.profilePic || "/images/defaultProfilePic.png";

         เก็บข้อมูลใน LocalStorage
          localStorage.setItem("userName", user.name || "");
          localStorage.setItem("status", String(user.status ?? ""));
          localStorage.setItem("profilePic", profilePicUrl);

         Trigger Animation และส่งข้อมูล
          setWelcomeName(user.name || "ผู้ใช้งาน");
          setWelcomeProfilePic(profilePicUrl);✅ 2. อัปเดต State รูปโปรไฟล์
          setLoginStatus("success");

          setTimeout(() => {
            navigate("/dashboard");
          }, 5000);หน่วงเวลา 2.5 วินาที
        } else {
          throw new Error("Invalid user data received.");
        }
      } else {
        toast.error(data?.error || "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Login error: ", error);
      toast.error("การเข้าสู่ระบบล้มเหลว โปรดลองอีกครั้ง");
      setIsLoading(false);
    }
  };

 ✅ 3. อัปเดต Component Animation ให้รับ prop รูปโปรไฟล์
  const WelcomeAnimation = ({ name, profilePic }) => {
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
     หน่วงเวลาเล็กน้อยเพื่อให้แน่ใจว่า component render แล้วก่อนเริ่ม animation
      const timer = setTimeout(() => setIsAnimating(true), 100);
      return () => clearTimeout(timer);
    }, []);

    return (
      <div className="absolute inset-0 flex -mt-20 flex-col items-center justify-center z-20 overflow-hidden">
        {/* Effect พื้นหลังแบบเบลอและหมุน */}
        <div
          className={`absolute w-[500px] h-[500px] rounded-full blur-3xl transition-all duration-[2000ms] ease-out ${
            isAnimating ? "opacity-30 scale-110" : "opacity-0 scale-100"
          }`}
        ></div>

        {/* ส่วนของโลโก้ */}
        <div
          className={`flex flex-col items-center text-white transform transition-all duration-1000 ease-in-out ${
            isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-90"
          }`}
        >
          <img
            className="w-52 h-52 -my-10 drop-shadow-lg"เพิ่มเงา
            src="/images/logoWhite.png"
            alt="Studio Dental Logo"
          />
          <div className="flex flex-row">
            <h1 className="mb-3 font-medium font-body text-5xl drop-shadow-md">
              STUDIO
            </h1>
            <h1 className="mb-3 font-light font-body text-5xl drop-shadow-md">
              DENTAL
            </h1>
          </div>
        </div>

        {/* ส่วนของโปรไฟล์และข้อความต้อนรับ */}
        <div
          className={`mt-6 flex flex-col items-center transition-all duration-1000 ease-out ${
            isAnimating
              ? "opacity-100 translate-y-0 delay-[1000ms]"หน่วงเวลาให้โลโก้แสดงเสร็จก่อน
              : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative mb-4">
            <img
              src={profilePic}
              alt={`Profile of ${name}`}
              className="w-40 h-40 rounded-full object-cover border-4 border-white shadow-2xl"
            />
          </div>

          <div className="text-white text-3xl font-body drop-shadow-lg bg-black/20 backdrop-blur-sm px-4 py-2 rounded-lg">
            ยินดีต้อนรับ, {name}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="h-screen overflow-hidden flex items-center justify-center"
      style={{ background: "#edf2f7" }}
    >
      <ToastContainer />
      <div
        className="bg-no-repeat bg-cover bg-center relative w-full h-full"
        style={{ backgroundImage: "url(/images/bg.jpeg)" }}
      >
        <div className="absolute bg-gradient-to-b from-sky-900 to-sky-800 opacity-75 inset-0 z-0"></div>

        {/* ✅ 5. ส่ง prop รูปโปรไฟล์ไปยัง Component */}
        {loginStatus === "success" ? (
          <WelcomeAnimation name={welcomeName} profilePic={welcomeProfilePic} />
        ) : (
          <div className="min-h-screen sm:flex sm:flex-row mx-0 justify-center">
            {/* ... ส่วนของฟอร์ม Login ทั้งหมด (เหมือนเดิม) ... */}
            <div className="flex-col flex self-center p-10 sm:max-w-5xl xl:max-w-2xl z-10">
              <div className="self-start hidden lg:flex flex-col text-white">
                <img
                  className="w-52 h-52 -my-10 ml-13"
                  src="/images/logoWhite.png"
                  alt="Studio Dental Logo"
                />
                <div className="flex flex-row">
                  <h1 className="mb-3 font-medium font-body text-5xl">
                    STUDIO
                  </h1>
                  <h1 className="mb-3 font-light font-body text-5xl">DENTAL</h1>
                </div>
                <p className="pr-3 font-normal font-body">
                  คลินิกเฉพาะทางด้านทันตกรรมจัดฟันและทันตกรรมเพื่อความสวยงาม
                  ให้การรักษาและให้คำปรึกษาด้านการจัดฟันทุกรูปแบบ
                </p>
              </div>
            </div>
            <div className="flex justify-center self-center z-10">
              <div className="p-12 bg-white mx-auto rounded-2xl w-100">
                <form onSubmit={handleSubmit}>
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-sm font-body font-medium text-gray-700 tracking-wide">
                        เบอร์โทรศัพท์ หรือ อีเมล
                      </label>
                      <input
                        className="w-full text-base px-4 py-2 border border-gray-300 tracking-wide rounded-lg focus:outline-none focus:border-sky-800"
                        type="email"
                        placeholder="y@studiodental.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="mb-5 text-sm font-medium font-body text-gray-700 tracking-wide">
                        รหัสผ่าน
                      </label>
                      <input
                        className="w-full content-center text-base px-4 py-2 border border-gray-300 rounded-lg font-body font-light focus:outline-none focus:border-sky-800"
                        type="password"
                        placeholder="โปรดระบุรหัสผ่านของคุณ"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <button
                          type="button"
                          className="font-body textAppColor"
                        >
                          ลืมรหัสผ่าน?
                        </button>
                      </div>
                    </div>
                    <div>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full font-body bgAppColor flex justify-center text-gray-100 p-3 rounded-lg tracking-wide font-semibold shadow-lg cursor-pointer transition ease-in duration-300 ${
                          isLoading
                            ? "opacity-50 cursor-not-allowed"
                            : "hover:bg-sky-700"
                        }`}
                      >
                        {isLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
