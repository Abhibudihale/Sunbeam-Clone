import axios from "axios";
import config from "./config.js";

export const registerUser = async (name, email, password, courseId, mobileNo) => {
  try {
    const url = config.BASE_URL + "/student/register-course";
    const response = await axios.post(url, {
      name,
      email,
      password,
      course_id: courseId,
      mobile_no: mobileNo
    });
    return response.data;
  } catch (error) {
    console.error("Registration error:", error);
    const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || "Server error. Please try again";
    return { status: "error", error: errorMessage };
  }
};

/**
 * ============================
 * GET MY COURSES (STUDENT)
 * ============================
 * Backend: GET /students/my-courses
 */
export async function getMyCourses(data) {
  const url = config.BASE_URL + "/student/my-courses";
  const token = sessionStorage.getItem("token");
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "student",
      email: data.email
    }
  });

  return response.data;
}

/**
 * ============================
 * GET STUDENT PROFILE
 * ============================
 * Backend: GET /student/profile
 */
export async function getStudentProfile() {
  const url = config.BASE_URL + "/student/profile";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "student",
      email: email
    }
  });

  return response.data;
}

/**
 * ============================
 * UPDATE STUDENT PROFILE
 * ============================
 * Backend: PUT /student/profile
 */
export async function updateStudentProfile(data) {
  const url = config.BASE_URL + "/student/profile";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.put(url, {
    ...data,
    email: email
  }, {
    headers: {
      token: token,
      role: "student",
      email: email
    }
  });

  return response.data;
}

/**
 * ============================
 * CHANGE PASSWORD (STUDENT)
 * ============================
 * Backend: PUT /students/change-password
 */
export async function changeStudentPassword(data) {
  const url = config.BASE_URL + "/student/change-password";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.put(url, {
    oldPassword: data.current_password,
    newPassword: data.new_password
  }, {
    headers: {
      token: token,
      role: "student",
      email: email
    }
  });

  return response.data;
}

/**
 * ============================
 * UPDATE PROGRESS (STUDENT)
 * ============================
 * Backend: PUT /students/update-progress
 */
export async function updateProgress(data) {
  const url = config.BASE_URL + "/student/update-progress";
  const token = sessionStorage.getItem("token");
  const response = await axios.put(url, data, {
    headers: {
      token: token,
      role: "student",
      email: data.email
    }
  });

  return response.data;
}

/**
 * ============================
 * GET COURSE VIDEOS
 * ============================
 * Backend: GET /student/course-videos/:courseId
 */
export async function getCourseVideos(courseId) {
  const url = config.BASE_URL + "/student/course-videos/" + courseId;
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  console.log("API Call - URL:", url);
  console.log("API Call - Token:", token ? "present" : "missing");
  console.log("API Call - Email:", email);
  
  try {
    const response = await axios.get(url, {
      headers: {
        token: token,
        role: "student",
        email: email
      }
    });
    
    console.log("API Response:", response.data);
    return response.data;
  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);
    // Handle error response safely
    let errorMsg = "Server error";
    if (error.response?.data) {
      if (typeof error.response.data === "string") {
        errorMsg = error.response.data;
      } else if (error.response.data.error) {
        errorMsg = typeof error.response.data.error === "string" ? error.response.data.error : JSON.stringify(error.response.data.error);
      } else if (error.response.data.message) {
        errorMsg = typeof error.response.data.message === "string" ? error.response.data.message : JSON.stringify(error.response.data.message);
      }
    } else if (error.message) {
      errorMsg = error.message;
    }
    return { 
      status: "error", 
      error: errorMsg 
    };
  }
}

/**
 * ============================
 * MARK VIDEO AS WATCHED
 * ============================
 * Backend: POST /student/mark-video-watched
 */
export async function markVideoWatched(data) {
  const url = config.BASE_URL + "/student/mark-video-watched";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.post(url, {
    ...data,
    email: email
  }, {
    headers: {
      token: token,
      role: "student"
    }
  });

  return response.data;
}

/**
 * ============================
 * GET CERTIFICATE
 * ============================
 * Backend: GET /student/certificate/:courseId
 */
export async function getCertificate(courseId) {
  const url = config.BASE_URL + "/student/certificate/" + courseId;
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "student",
      email: email
    }
  });

  return response.data;
}

/**
 * ============================
 * DOWNLOAD CERTIFICATE PDF
 * ============================
 * Backend: GET /student/certificate-pdf/:courseId
 */
export async function downloadCertificatePDF(courseId) {
  const url = config.BASE_URL + "/student/certificate-pdf/" + courseId;
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");
  
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "student",
      email: email
    },
    responseType: 'blob'
  });

  return response;
}
