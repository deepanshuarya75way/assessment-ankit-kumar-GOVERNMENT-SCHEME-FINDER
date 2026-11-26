
// import axios from 'axios';

// const API_URL =
//   import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Attach JWT token to every protected request
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Handle API errors
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     console.log('Failed API:', error.config?.url);
//     console.log('Status:', error.response?.status);
//     console.log('Response:', error.response?.data);

//     if (error.response?.status === 401) {
//       console.log('Authentication failed');
//     }

//     return Promise.reject(error);
//   }
// );

// export const authAPI = {
//   register: (userData) => api.post('/auth/register', userData),
//   login: (credentials) => api.post('/auth/login', credentials),

//   googleAuth: () => {
//     window.location.href = `${API_URL}/auth/google`;
//   },
// };

// export const schemeAPI = {
//   getAllSchemes: (params) => api.get('/schemes', { params }),
//   getSchemeById: (id) => api.get(`/schemes/${id}`),
//   getEligibleSchemes: () => api.get('/schemes/user/eligible'),
//   compareSchemes: (schemeId1, schemeId2) =>
//     api.post('/schemes/compare', { schemeId1, schemeId2 }),
// };

// export const userAPI = {
//   getProfile: () => api.get('/user/profile'),
//   updateProfile: (data) => api.put('/user/profile', data),
//   saveScheme: (schemeId) => api.post(`/user/save-scheme/${schemeId}`),
//   unsaveScheme: (schemeId) => api.delete(`/user/save-scheme/${schemeId}`),
// };

// export default api;

import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    console.log('API Request:', config.url);
    console.log('Token exists:', !!token);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Log API errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API Error:', error.response?.status);
    console.log('Error Details:', error.response?.data);
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),

  googleAuth: () => {
    window.location.href = `${API_URL}/auth/google`;
  },
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  saveScheme: (schemeId) => api.post(`/user/save-scheme/${schemeId}`),
  unsaveScheme: (schemeId) => api.delete(`/user/save-scheme/${schemeId}`),
};

export const schemeAPI = {
  getAllSchemes: (params) => api.get('/schemes', { params }),
  getSchemeById: (id) => api.get(`/schemes/${id}`),
  getEligibleSchemes: () => api.get('/schemes/user/eligible'),
  compareSchemes: (schemeId1, schemeId2) =>
    api.post('/schemes/compare', { schemeId1, schemeId2 }),
};

export default api;