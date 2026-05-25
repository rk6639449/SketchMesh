import axios from "axios";

// AUTH SERVER → port 5001
const API = axios.create({
  baseURL: "http://localhost:5001/api/auth",
  headers: {
    "Content-Type": "application/json",
  },
});

// LOGIN API
export const loginUser = async (data) => {
  return await API.post(
    "/login",
    data
  );
};

// REGISTER API
export const registerUser =
  async (data) => {
    return await API.post(
      "/register",
      data
    );
  };