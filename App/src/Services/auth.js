import axios from "axios";
import config from "./config";

export const loginUser = async (email, password) => {
  try {
    const url = config.BASE_URL + "/user/signin";

    const response = await axios.post(url, {
      email,
      password,
    });

    return response.data; // backend response
  } catch (error) {
    return {
      status: "error",
      error: "Server error. Please try again",
    };
  }
};