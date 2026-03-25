import axios from "axios";

export const API_BASE_URL = "http://10.177.48.177:8000/api";
// export const API_BASE_URL = "http://172.20.10.2:8000/api";

export const PAYMENT_CREATE_ORDER_URL = `${API_BASE_URL}/alns-payment/create-order`;
export const PAYMENT_VERIFY_URL = `${API_BASE_URL}/alns-payment/verify`;

const API = axios.create({
  // baseURL: "http://localhost:8000/api",
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// // 🔐 Attach token
// API.interceptors.request.use((config) => {
//   const token = localStorage.getItem("access_token");

//   if (token) {
//     config.headers.Authorization = token;
//   }

//   return config;
// });

// // 🔄 Auto refresh token
// API.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;

//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         const refreshToken = localStorage.getItem("refresh_token");

//         const res = await axios.post(
//           "http://10.177.48.177:8000/api/refresh-token",
//           {
//             refresh_token: refreshToken,
//           }
//         );

//         const newAccessToken = res.data.access_token;

//         // Save new token
//         localStorage.setItem("access_token", newAccessToken);

//         // Retry original request
//         originalRequest.headers.Authorization = newAccessToken;

//         return API(originalRequest);
//       } catch (err) {
//         console.log("Refresh failed");

//         localStorage.clear();
//         window.location.href = "/"; // or login page

//         return Promise.reject(err);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

export default API;