import apiService from "../api";

export async function signInService({ email, password, platform }) {
  try {
    const response = await apiService({
     ไม่ต้อง await 2 รอบ
      method: "POST",
      url: "/login",ควรมี / นำหน้า
      data: { email, password, platform },
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error in signInService:", error);
   โยน error ออกไปเพื่อให้ catch ที่ Login.js ทำงานและแสดง toast
    throw error;
  }
}
