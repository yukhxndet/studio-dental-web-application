// D:\Project\studio-dental-project-webapp\src\App.js (เวอร์ชันที่ถูกต้อง)

import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DefaultLayout from "./layout/DefaultLayout";
import "./index.css";
import "./global.css"; // Path ถูกต้องแล้ว เพราะ App.js กับ global.css อยู่ในโฟลเดอร์ src เดียวกัน
import Appointment from "./pages/Appointment";
import Queue from "./pages/Queue";
import Patient from "./pages/Patient";
import Dentist from "./pages/Dentist";
import PatientDetail from "./pages/PatientDetail";
import AppointmentCalendarPage from "./pages/AppointmentCalendarPage";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import HelpStaff from "./pages/HelpStaff";
import Notifications from "./pages/Notifications";
import DentistSchedule from "./pages/DentistSchedule";
import Staff from "./pages/Staff";
import Treatments from "./pages/Treatment";
import RoleBasedRoute from "./components/RoleBasedRoute";
import RubberColorStock from "./pages/RubberColorsStock";
import Content from "./pages/Content";

const ROLES = {
  DENTIST: "1",
  STAFF: "2",
  ADMIN: "5",
};

function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<HelpStaff />} />
        <Route element={<DefaultLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/patient" element={<Patient />} />
          <Route path="/dashboard/notifications" element={<Notifications />} />
          <Route
            element={
              <RoleBasedRoute allowedRoles={[ROLES.STAFF, ROLES.ADMIN]} />
            }
          >
            <Route path="/dashboard/appointment" element={<Appointment />} />
            <Route path="/dashboard/queue" element={<Queue />} />
            <Route
              path="/dashboard/rubber-colors"
              element={<RubberColorStock />}
            />

            <Route
              path="/dashboard/calendar"
              element={<AppointmentCalendarPage />}
            />
            <Route path="/dashboard/content" element={<Content />} />
          </Route>
          <Route
            element={
              <RoleBasedRoute
                allowedRoles={[ROLES.DENTIST, ROLES.STAFF, ROLES.ADMIN]}
              />
            }
          >
            <Route path="/dashboard/dentist" element={<Dentist />} />
            <Route
              path="/dashboard/dentist-schedule"
              element={<DentistSchedule />}
            />
          </Route>
          <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/dashboard/staff" element={<Staff />} />
            <Route path="/dashboard/treatments" element={<Treatments />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
