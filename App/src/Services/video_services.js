import axios from "axios";
import config from "./config";

// Get all videos (optionally by course_id)
export async function getAllVideos(courseId = null) {
  const url = courseId && courseId !== "" 
    ? `${config.BASE_URL}/video/all-videos/${courseId}`
    : `${config.BASE_URL}/video/all-videos/0`;
  const token = sessionStorage.getItem("token");
  
  const response = await axios.get(url, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  
  return response.data;
}

// Get all courses for dropdown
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

// Add a new video
export async function addVideo(data) {
  const url = config.BASE_URL + "/video/add";
  const token = sessionStorage.getItem("token");
  
  const response = await axios.post(url, data, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  
  return response.data;
}

// Update a video
export async function updateVideo(videoId, data) {
  const url = config.BASE_URL + "/video/update/" + videoId;
  const token = sessionStorage.getItem("token");
  
  const response = await axios.put(url, data, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  
  return response.data;
}

// Delete a video
export async function deleteVideo(videoId) {
  const url = config.BASE_URL + "/video/delete/" + videoId;
  const token = sessionStorage.getItem("token");
  
  const response = await axios.delete(url, {
    headers: {
      token: token,
      role: "admin"
    }
  });
  
  return response.data;
}
