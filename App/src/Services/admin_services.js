import axios from "axios";
import config from "./config";

// Get enrolled students
export async function getEnrolledStudents() {
  const url = config.BASE_URL + "/admin/enrolled-student";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");

  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "admin",
      email: email
    }
  });

  return response.data;
}

// Get dashboard statistics
export async function getDashboardStats() {
  const url = config.BASE_URL + "/admin/dashboard-stats";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");

  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "admin",
      email: email
    }
  });

  return response.data;
}

// Get admin profile
export async function getAdminProfile() {
  const url = config.BASE_URL + "/admin/profile";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");

  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "admin",
      email: email
    }
  });

  return response.data;
}

// Update admin profile
export async function updateAdminProfile(data) {
  const url = config.BASE_URL + "/admin/profile";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");

  const response = await axios.put(url, data, {
    headers: {
      token: token,
      role: "admin",
      email: email
    }
  });

  return response.data;
}

// Change admin password
export async function changeAdminPassword(data) {
  const url = config.BASE_URL + "/admin/change-password";
  const token = sessionStorage.getItem("token");
  const email = sessionStorage.getItem("email");

  const response = await axios.put(url, data, {
    headers: {
      token: token,
      role: "admin",
      email: email
    }
  });

  return response.data;
}
