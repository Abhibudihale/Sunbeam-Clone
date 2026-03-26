import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/footer";
import { SessionProvider } from "./Context/SessionContext";

import Home from "./pages/Home";
import Courses from "./pages/Courses";
import About from "./pages/Aboutsunbeam";
import Login from "./pages/Login";
import Register from "./pages/Students/Registercourse";

import AdminDashboard from "./pages/Admin/Admindashboard";
import ManageCourses from "./pages/Admin/Managecourses";
import ManageVideos from "./pages/Admin/Managevideos";
import ManageHomework from "./pages/Admin/Managehomework";
import EnrolledStudents from "./pages/Admin/Enrolledstudent";

import StudentDashboard from "./pages/Students/Studentdashboard";
import Mycourses from "./pages/Students/Mycourses";
import CourseVideo from "./pages/Students/CourseVideo";
import Homework from "./pages/Students/Homework";

function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/:courseId" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/manage-courses" element={<ManageCourses />} />
          <Route path="/admin/manage-videos" element={<ManageVideos />} />
          <Route path="/admin/manage-homework" element={<ManageHomework />} />
          <Route path="/admin/enrolled-students" element={<EnrolledStudents />} />

          {/* Student Routes */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/my-courses" element={<Mycourses />} />
          <Route path="/course/:courseId" element={<CourseVideo />} />
          <Route path="/student/homework" element={<Homework />} />

          {/* Fallback */}
          <Route path="*" element={<Home />} />
        </Routes>

        <Footer />
        <ToastContainer position="top-right" autoClose={2000} />
      </BrowserRouter>
    </SessionProvider>
  );
}

export default App;
