import apiClient from "./axiosInstance/Base_url";

/**
 * Get all admin data with pagination
 * URL: https://digiapp-node-1-t1w3.onrender.com/api/admin/all?page=1
 * @param {number} page - Current page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 */
export const getAllAdminData = async (page = 1, limit = 10) => {
  try {
    const token = localStorage.getItem("token");
    const response = await apiClient.get(`/admin/all`, {
      params: { page, limit },
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
  } catch (error) {
    console.error("getAllAdminData error:", error);
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

/**
 * Register a new admin
 * @param {Object|string} nameOrData - Admin data object or name string
 * @param {string} [email]
 * @param {string} [password]
 */
export const registerAdmin = async (adminData) => {
  try {
    const token = localStorage.getItem("token");

    let payload = adminData;
    let headers = {};

    if (adminData instanceof FormData) {
      payload = adminData;
      headers["Content-Type"] = "multipart/form-data";
    } else if (typeof adminData === "object" && adminData !== null) {
      const formData = new FormData();
      Object.keys(adminData).forEach((key) => {
        if (adminData[key] !== undefined && adminData[key] !== null) {
          formData.append(key, adminData[key]);
        }
      });
      payload = formData;
      headers["Content-Type"] = "multipart/form-data";
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await apiClient.post("/admin/register", payload, {
      headers,
    });
    return response.data;
  } catch (error) {
    console.error("registerAdmin error:", error);
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

/**
 * Search admin by query string (name, mobile, email, etc.)
 * @param {string} query
 */
export const searchAdminAPI = async (query) => {
  try {
    const token = localStorage.getItem("token");
    const response = await apiClient.get("/admin/search-admin", {
      params: { query },
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
  } catch (error) {
    console.error("searchAdminAPI error:", error);
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

/**
 * Delete admin by ID
 * @param {string} id
 */
export const deleteAdminAPI = async (id) => {
  try {
    const token = localStorage.getItem("token");
    const response = await apiClient.delete(`/admin/delete/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
  } catch (error) {
    console.error("deleteAdminAPI error:", error);
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

/**
 * Update admin details by ID
 * @param {string} id
 * @param {Object} adminData
 */
export const updateAdminAPI = async (id, adminData) => {
  try {
    const token = localStorage.getItem("token");
    const adminId =
      localStorage.getItem("id") || localStorage.getItem("userId");

    let payload = adminData;
    let headers = {};

    if (adminData instanceof FormData) {
      payload = adminData;
      if (adminId && !payload.has("updatedBy")) {
        payload.append("updatedBy", adminId);
      }
      headers["Content-Type"] = "multipart/form-data";
    } else if (typeof adminData === "object" && adminData !== null) {
      const formData = new FormData();
      Object.keys(adminData).forEach((key) => {
        if (adminData[key] !== undefined && adminData[key] !== null) {
          formData.append(key, adminData[key]);
        }
      });
      if (adminId && !formData.has("updatedBy")) {
        formData.append("updatedBy", adminId);
      }
      payload = formData;
      headers["Content-Type"] = "multipart/form-data";
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await apiClient.put(`/admin/update/${id}`, payload, {
      headers,
    });
    return response.data;
  } catch (error) {
    console.error("updateAdminAPI error:", error);
    throw error.response ? error.response.data : new Error("Network Error");
  }
};

