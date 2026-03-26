import axios from "axios";
import config from "./config";


export async function getAllActiveCourses() {
  const url = config.BASE_URL + "/course/all-active-courses";
  const response = await axios.get(url);
  return response.data;
}

export async function getAllCourses() {
  const url = config.BASE_URL + "/course/all-courses";
  const token = sessionStorage.getItem("token");
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  return response.data;
}

export async function addCourse(data) {
  const url = config.BASE_URL + "/course/add";
  const token = sessionStorage.getItem("token");
  const response = await axios.post(url, data, {
    headers: {
      token: token,
      role: "admin"
    }
  });

  return response.data;
}

export async function updateCourse(course_id, data) {
  const url = config.BASE_URL + "/course/update/" + course_id;
  const token = sessionStorage.getItem("token");
  const response = await axios.put(url, data, {
    headers: {
      token: token,
      role: "admin"
    }
  });

  return response.data;
}

export async function deleteCourse(course_id) {
  const url = config.BASE_URL + "/course/delete/" + course_id;
  const token = sessionStorage.getItem("token");
  const response = await axios.delete(url, {
    headers: {
      token: token,
      role: "admin"
    }
  });

  return response.data;
}

export async function getCourseById(courseId) {
  const url = config.BASE_URL + "/course/" + courseId;
  const response = await axios.get(url);
  return response.data;
}

/**
 * ============================
 * UPDATE COURSE IMAGE
 * ============================
 */
export async function updateCourseImage(courseId, imageUrl) {
  const url = config.BASE_URL + "/courses/update-image/" + courseId;
  const token = sessionStorage.getItem("token");
  const response = await axios.put(url, { course_image: imageUrl }, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  return response.data;
}
