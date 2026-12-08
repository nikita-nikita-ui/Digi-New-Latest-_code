import React, { useState, useEffect } from "react";
import {
  Search,
  UserPlus,
  Edit2,
  Trash2,
  X,
  Phone,
  User,
  RefreshCw,
  Eye,
  AlertCircle,
  Loader2,
  CheckCircle,
  Upload,
  Sparkles,
  Plus,
} from "lucide-react";
import {
  getAllAdminData,
  registerAdmin,
  searchAdminAPI,
  deleteAdminAPI,
  updateAdminAPI,
} from "../../auth/adminLogin";

const AllAdmin = () => {
  const [users, setUsers] = useState([]);
  const [allUsersCache, setAllUsersCache] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    gender: "male",
    profilePhoto: null,
  });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" });
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Edit Admin states
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({
    fullName: "",
    mobile: "",
    gender: "male",
    profilePhoto: null,
  });
  const [updatePhotoPreview, setUpdatePhotoPreview] = useState(null);
  const [adminToUpdateId, setAdminToUpdateId] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  const [previewImage, setPreviewImage] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const showToast = (message, type = "success") => {
    setToast({ visible: true, message, type });
    setTimeout(() => {
      setToast({ visible: false, message: "", type: "success" });
    }, 4000);
  };

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllAdminData(page, itemsPerPage);

      if (response && Array.isArray(response.admins)) {
        setUsers(response.admins);
        setAllUsersCache(response.admins);
        setTotalPages(
          response.totalPages ||
            Math.ceil((response.totalAdmins || response.admins.length) / itemsPerPage) ||
            1
        );
        setTotalItems(response.totalAdmins ?? response.admins.length);
      } else if (Array.isArray(response)) {
        setUsers(response);
        setAllUsersCache(response);
        setTotalPages(1);
        setTotalItems(response.length);
      } else {
        setUsers([]);
        setAllUsersCache([]);
        setTotalPages(1);
        setTotalItems(0);
      }
    } catch (err) {
      console.error("fetchUsers error:", err);
      setError(err?.message || "Failed to load admin data.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  // Create Modal Handlers
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file", "error");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast("Image size must be less than 5MB", "error");
        return;
      }
      setFormData((prev) => ({ ...prev, profilePhoto: file }));
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleRemovePhoto = () => {
    setFormData((prev) => ({ ...prev, profilePhoto: null }));
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
  };

  const handleCloseAddModal = () => {
    setIsModalOpen(false);
    setFormData({
      fullName: "",
      mobile: "",
      gender: "male",
      profilePhoto: null,
    });
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
      setPhotoPreview(null);
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim()) {
      showToast("Please enter full name", "error");
      return;
    }
    if (!formData.mobile.trim()) {
      showToast("Please enter mobile number", "error");
      return;
    }

    setRegLoading(true);
    try {
      const data = new FormData();
      data.append("mobile", formData.mobile.trim());
      data.append("fullName", formData.fullName.trim());
      data.append("gender", formData.gender || "male");
      if (formData.profilePhoto) {
        data.append("profilePhoto", formData.profilePhoto);
      }

      const result = await registerAdmin(data);

      if (result) {
        showToast(result.message || "Admin registered successfully!", "success");
        handleCloseAddModal();
        setCurrentPage(1);
        fetchUsers(1);
      }
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        (typeof err === "string" ? err : "Registration failed");
      showToast(errMsg, "error");
    } finally {
      setRegLoading(false);
    }
  };

  // Edit Modal Handlers
  const openUpdateModal = (user) => {
    setAdminToUpdateId(user._id || user.id);
    setUpdateFormData({
      fullName: user.fullName || user.name || "",
      mobile: user.mobile || "",
      gender: (user.gender || "male").toLowerCase(),
      profilePhoto: null,
    });
    setUpdatePhotoPreview(user.profilePhoto || null);
    setIsUpdateModalOpen(true);
  };

  const handleUpdatePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file", "error");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showToast("Image size must be less than 5MB", "error");
        return;
      }
      setUpdateFormData((prev) => ({ ...prev, profilePhoto: file }));
      setUpdatePhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleCloseUpdateModal = () => {
    setIsUpdateModalOpen(false);
    setAdminToUpdateId(null);
    setUpdateFormData({
      fullName: "",
      mobile: "",
      gender: "male",
      profilePhoto: null,
    });
    setUpdatePhotoPreview(null);
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    if (!updateFormData.fullName.trim()) {
      showToast("Please enter full name", "error");
      return;
    }
    if (!updateFormData.mobile.trim()) {
      showToast("Please enter mobile number", "error");
      return;
    }

    setUpdateLoading(true);
    try {
      const data = new FormData();
      data.append("fullName", updateFormData.fullName.trim());
      data.append("mobile", updateFormData.mobile.trim());
      data.append("gender", updateFormData.gender || "male");
      if (updateFormData.profilePhoto) {
        data.append("profilePhoto", updateFormData.profilePhoto);
      }

      const result = await updateAdminAPI(adminToUpdateId, data);

      if (result) {
        showToast(result.message || "Admin updated successfully!", "success");
        const updatedAdmin = result.admin;
        const updatedList = users.map((u) => {
          if ((u._id || u.id) === adminToUpdateId) {
            return {
              ...u,
              fullName: updatedAdmin?.fullName || updateFormData.fullName,
              mobile: updatedAdmin?.mobile || updateFormData.mobile,
              gender: updatedAdmin?.gender || updateFormData.gender,
              profilePhoto: updatedAdmin?.profilePhoto || u.profilePhoto,
            };
          }
          return u;
        });
        setUsers(updatedList);
        setAllUsersCache(updatedList);
        handleCloseUpdateModal();
      }
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        (typeof err === "string" ? err : "Update failed");
      showToast(errMsg, "error");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleSearch = async (val) => {
    setSearchQuery(val);
    const trimmed = val.trim();

    if (!trimmed) {
      if (allUsersCache.length > 0) {
        setUsers(allUsersCache);
      } else {
        fetchUsers(currentPage);
      }
      return;
    }

    try {
      const res = await searchAdminAPI(trimmed);
      if (res && Array.isArray(res.admins) && res.admins.length > 0) {
        setUsers(res.admins);
        return;
      }
    } catch {
      // Fallback to client filtering
    }

    const lower = trimmed.toLowerCase();
    const filtered = allUsersCache.filter(
      (u) =>
        (u.fullName && u.fullName.toLowerCase().includes(lower)) ||
        (u.name && u.name.toLowerCase().includes(lower)) ||
        (u.mobile && u.mobile.includes(lower)) ||
        (u.gender && u.gender.toLowerCase().includes(lower)) ||
        (u.email && u.email.toLowerCase().includes(lower))
    );
    setUsers(filtered);
  };

  const handleDeleteAdmin = async () => {
    if (!adminToDelete) return;
    setDeleteLoading(true);
    try {
      const result = await deleteAdminAPI(adminToDelete);
      if (result) {
        showToast("Admin deleted successfully!", "success");
        setUsers((prev) =>
          prev.filter((user) => (user._id || user.id) !== adminToDelete)
        );
        setAllUsersCache((prev) =>
          prev.filter((user) => (user._id || user.id) !== adminToDelete)
        );
        setTotalItems((prev) => Math.max(0, prev - 1));
        setIsDeleteModalOpen(false);
        setAdminToDelete(null);
      }
    } catch (err) {
      showToast(err.message || "Failed to delete admin", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen font-sans">
      {/* Toast Notification */}
      {toast.visible && (
        <div
          className={`fixed top-5 right-5 z-[2000] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl font-medium border text-sm transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${
            toast.type === "error"
              ? "bg-rose-600 text-white border-rose-500"
              : "bg-emerald-600 text-white border-emerald-500"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all duration-300 w-full">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Sparkles className="text-indigo-600 animate-pulse" size={28} />
            <span>All Admin</span>
            <span className="ml-2 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200/70 font-semibold text-xs rounded-full">
              {totalItems} {totalItems === 1 ? "Admin" : "Admins"}
            </span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Admin Control Hub - Manage all registered administrators on the platform.
          </p>
        </div>

        {/* Tab & Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => fetchUsers(currentPage)}
            title="Refresh Data"
            disabled={loading}
            className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-600 hover:text-blue-600 hover:bg-white hover:border-blue-200 shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={18} className={loading ? "animate-spin text-blue-600" : ""} />
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 w-full sm:w-auto text-sm cursor-pointer"
          >
            <Plus size={18} strokeWidth={3} />
            <span>Add Admin</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search by name, mobile, gender..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearch("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-500 gap-3">
            <Loader2 size={32} className="animate-spin text-blue-600" />
            <p className="text-sm font-medium">Loading admin data...</p>
          </div>
        ) : error ? (
          <div className="py-16 px-6 text-center">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <AlertCircle size={24} />
            </div>
            <p className="text-red-600 font-semibold mb-2">{error}</p>
            <button
              onClick={() => fetchUsers(currentPage)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="py-20 text-center text-gray-500">
            <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
              <User size={28} />
            </div>
            <p className="text-base font-semibold text-gray-700">No Admin Found</p>
            <p className="text-sm text-gray-400 mt-1">
              {searchQuery
                ? "No admin matched your search query."
                : "No registered administrators available."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 via-slate-50 to-gray-50 border-b border-gray-100 text-gray-500 uppercase text-xs font-semibold tracking-wider">
                  <th className="px-6 py-4">S.NO</th>
                  <th className="px-6 py-4">PROFILE PHOTO</th>
                  <th className="px-6 py-4">FULL NAME</th>
                  <th className="px-6 py-4">MOBILE NO.</th>
                  <th className="px-6 py-4">GENDER</th>
                  <th className="px-6 py-4 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user, index) => {
                  const serialNumber = indexOfFirstItem + index + 1;
                  const fullName = user.fullName || user.name || "N/A";
                  const photo = user.profilePhoto;
                  const mobile = user.mobile || "N/A";
                  const gender = (user.gender || "N/A").toLowerCase();

                  return (
                    <tr
                      key={user._id || user.id || index}
                      className="hover:bg-blue-50/30 transition-colors duration-150"
                    >
                      {/* 1. S.NO */}
                      <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                        <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-semibold">
                          {serialNumber}
                        </span>
                      </td>

                      {/* 2. PROFILE PHOTO */}
                      <td className="px-6 py-4">
                        <div
                          className="relative inline-block cursor-pointer group"
                          onClick={() => photo && setPreviewImage(photo)}
                          title={photo ? "Click to view photo" : "No photo available"}
                        >
                          {photo ? (
                            <div className="relative">
                              <img
                                src={photo}
                                alt={fullName}
                                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm ring-2 ring-gray-100 group-hover:ring-blue-400 group-hover:scale-105 transition-all duration-200"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    fullName
                                  )}&background=0D8ABC&color=fff&bold=true`;
                                }}
                              />
                              <div className="absolute inset-0 rounded-full bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Eye size={14} className="text-white" />
                              </div>
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-gray-100">
                              {fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 3. FULL NAME */}
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-800">
                          {fullName}
                        </span>
                      </td>

                      {/* 4. MOBILE NO. */}
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-2 text-sm text-gray-700 font-medium">
                          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Phone size={13} />
                          </div>
                          <span>{mobile}</span>
                        </div>
                      </td>

                      {/* 5. GENDER */}
                      <td className="px-6 py-4">
                        {gender === "male" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                            Male
                          </span>
                        ) : gender === "female" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pink-50 text-pink-700 border border-pink-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-pink-600"></span>
                            Female
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                            {user.gender || "N/A"}
                          </span>
                        )}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2.5">
                          <button
                            type="button"
                            title="Edit Admin"
                            onClick={() => openUpdateModal(user)}
                            className="w-9 h-9 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-200/70 shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            title="Delete Admin"
                            onClick={() => {
                              setAdminToDelete(user._id || user.id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200/70 shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Section */}
        {!loading && !error && users.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50 gap-4">
            <div className="text-sm text-gray-500 font-medium">
              Showing{" "}
              <span className="text-blue-600 font-bold">
                {indexOfFirstItem + 1}
              </span>{" "}
              to{" "}
              <span className="text-blue-600 font-bold">
                {Math.min(indexOfFirstItem + users.length, totalItems)}
              </span>{" "}
              of <span className="text-blue-600 font-bold">{totalItems}</span>{" "}
              entries
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1 || loading}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                className="px-3.5 py-1.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-100 bg-white border border-gray-200"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                disabled={currentPage === totalPages || loading}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                className="px-3.5 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Register New Admin (4 fields: profilePhoto, fullName, mobile, gender) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Register New Admin
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Fill in the details below to add a new administrator
                </p>
              </div>
              <button
                onClick={handleCloseAddModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddAdmin} className="p-6 space-y-4">
              {/* 1. Profile Photo (File Upload) */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-2">
                  Profile Photo
                </label>
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl border border-dashed border-gray-300 hover:border-blue-400 transition">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center border-2 border-white shadow-sm">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={28} className="text-gray-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="admin-photo-upload"
                      className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 hover:border-blue-500 rounded-lg text-xs font-semibold text-gray-700 hover:text-blue-600 shadow-sm transition"
                    >
                      <Upload size={14} />
                      <span>{formData.profilePhoto ? "Change Photo" : "Upload Photo"}</span>
                    </label>
                    <input
                      id="admin-photo-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    <p className="text-[11px] text-gray-500 mt-1 truncate">
                      {formData.profilePhoto
                        ? formData.profilePhoto.name
                        : "JPG, PNG or WEBP (Max 5MB)"}
                    </p>
                    {formData.profilePhoto && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="text-[11px] text-red-600 hover:underline mt-0.5"
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User size={16} />
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Time2Cash Admin"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* 3. Mobile Number */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Phone size={16} />
                  </span>
                  <input
                    required
                    type="tel"
                    maxLength={15}
                    placeholder="e.g. 5555555555"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                    value={formData.mobile}
                    onChange={(e) =>
                      setFormData({ ...formData, mobile: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* 4. Gender */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Gender <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["male", "female", "other"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender: g })}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                        formData.gender === g
                          ? "bg-blue-50 border-blue-500 text-blue-700 shadow-xs"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCloseAddModal}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={regLoading}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2"
                >
                  {regLoading && <Loader2 size={16} className="animate-spin" />}
                  <span>{regLoading ? "Registering..." : "Register Admin"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Admin Details (Only 4 fields: profilePhoto, fullName, mobile, gender) */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  Edit Admin Details
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Update administrator information
                </p>
              </div>
              <button
                onClick={handleCloseUpdateModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateAdmin} className="p-6 space-y-4">
              {/* 1. Profile Photo (File Upload / Preview) */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-2">
                  Profile Photo
                </label>
                <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl border border-dashed border-gray-300 hover:border-blue-400 transition">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 flex items-center justify-center border-2 border-white shadow-sm">
                    {updatePhotoPreview ? (
                      <img
                        src={updatePhotoPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            updateFormData.fullName || "Admin"
                          )}&background=0D8ABC&color=fff&bold=true`;
                        }}
                      />
                    ) : (
                      <User size={28} className="text-gray-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="admin-edit-photo-upload"
                      className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 hover:border-blue-500 rounded-lg text-xs font-semibold text-gray-700 hover:text-blue-600 shadow-sm transition"
                    >
                      <Upload size={14} />
                      <span>{updateFormData.profilePhoto ? "Change Selected" : "Upload New Photo"}</span>
                    </label>
                    <input
                      id="admin-edit-photo-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleUpdatePhotoChange}
                    />
                    <p className="text-[11px] text-gray-500 mt-1 truncate">
                      {updateFormData.profilePhoto
                        ? updateFormData.profilePhoto.name
                        : "JPG, PNG or WEBP (Leave unchanged to keep current)"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <User size={16} />
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Time2Cash Admin"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                    value={updateFormData.fullName}
                    onChange={(e) =>
                      setUpdateFormData({
                        ...updateFormData,
                        fullName: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* 3. Mobile Number */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Phone size={16} />
                  </span>
                  <input
                    required
                    type="tel"
                    maxLength={15}
                    placeholder="e.g. 5555555555"
                    className="w-full pl-10 pr-3.5 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition"
                    value={updateFormData.mobile}
                    onChange={(e) =>
                      setUpdateFormData({
                        ...updateFormData,
                        mobile: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* 4. Gender */}
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-600 mb-1.5">
                  Gender <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["male", "female", "other"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        setUpdateFormData({ ...updateFormData, gender: g })
                      }
                      className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                        updateFormData.gender === g
                          ? "bg-blue-50 border-blue-500 text-blue-700 shadow-xs"
                          : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCloseUpdateModal}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2"
                >
                  {updateLoading && <Loader2 size={16} className="animate-spin" />}
                  <span>{updateLoading ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-center mb-4">
              <div className="bg-rose-100 p-3 rounded-full text-rose-600">
                <Trash2 size={28} />
              </div>
            </div>
            <h2 className="text-lg font-bold text-gray-800 mb-1">
              Delete Admin?
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Are you sure you want to delete this administrator? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl font-semibold text-sm text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAdmin}
                disabled={deleteLoading}
                className="flex-1 px-4 py-2.5 bg-rose-600 text-white rounded-xl font-semibold text-sm hover:bg-rose-700 transition disabled:opacity-50 shadow-sm"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Profile Photo Preview */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white p-2 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full transition z-10"
            >
              <X size={18} />
            </button>
            <img
              src={previewImage}
              alt="Profile Preview"
              className="w-full h-80 object-cover rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AllAdmin;
