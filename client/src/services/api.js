import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.response?.status === 401) {
    return "Please sign in to continue.";
  }

  if (error.response?.status === 403) {
    return "You do not have permission to do that.";
  }

  if (error.response?.status === 404) {
    return "The requested information could not be found.";
  }

  if (!error.response) {
    return "Could not reach ServiceConnect. Check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
};
