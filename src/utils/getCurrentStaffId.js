export function getCurrentStaffId() {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
   ถอด JWT ได้ส่วน payload
    const payload = JSON.parse(atob(token.split(".")[1]));
   ปกติ key จะชื่อ 'userId', 'id' หรือที่ backend set
    return payload.userId || payload.id;
  } catch {
    return null;
  }
}
