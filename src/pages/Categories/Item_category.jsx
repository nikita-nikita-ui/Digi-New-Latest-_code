import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  getAllItemCategories,
  searchItemCategory,
  deleteItemCategory,
  createItemCategory,
  updateItemCategory,
} from "../../auth/Item";
import {
  FaEye,
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaTimes,
  FaLayerGroup,
  FaCheckCircle,
  FaTags,
  FaChevronDown,
  FaCloudUploadAlt,
  FaExclamationTriangle,
  FaImage,
} from "react-icons/fa";

const getErrMsg = (error, fallback = "Something went wrong") => {
  if (typeof error === "string") return error;
  return error?.response?.data?.message || error?.message || fallback;
};

const ItemCategory = () => {
  const navigate = useNavigate();

  // ---------- STATES ----------
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [categoryDropdown, setCategoryDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // view
  const [viewItem, setViewItem] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  // delete
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // add
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", image: null });
  const [previewImage, setPreviewImage] = useState(null);

  // edit
  const [showEditModal, setShowEditModal] = useState(false);
  const [editCategory, setEditCategory] = useState({
    id: "",
    name: "",
    image: null,
    status: true,
  });
  const [previewEditImage, setPreviewEditImage] = useState(null);

  // ---------- API ----------
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await getAllItemCategories();
      setCategories(res.data || []);
    } catch (error) {
      console.error(error);
      toast.error(getErrMsg(error, "Failed to load categories"));
    } finally {
      setLoading(false);
    }
  };

  // Search with debounce (also handles the initial load when searchTerm is empty)
  useEffect(() => {
    const handleSearch = async () => {
      if (searchTerm.trim() === "") {
        fetchCategories();
      } else {
        try {
          setLoading(true);
          const res = await searchItemCategory(searchTerm);
          setCategories(res.data || []);
        } catch (error) {
          console.error("Search failed:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    const delayDebounce = setTimeout(handleSearch, 500);
    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCategoryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ---------- HELPERS ----------
  const totalCount = categories.length;
  const activeCount = categories.filter((c) => c.status).length;
  const inactiveCount = totalCount - activeCount;

  const closeAddModal = () => {
    setShowAddModal(false);
    setNewCategory({ name: "", image: null });
    setPreviewImage(null);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setPreviewEditImage(null);
  };

  const handleAddSave = async () => {
    if (!newCategory.name.trim()) {
      toast.error("Please enter category name");
      return;
    }
    if (!newCategory.image) {
      toast.error("Please choose a category image");
      return;
    }
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", newCategory.name);
      formData.append("image", newCategory.image);

      await createItemCategory(formData);

      toast.success("Category created successfully");
      closeAddModal();
      fetchCategories();
    } catch (error) {
      toast.error(getErrMsg(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!editCategory.name.trim()) {
      toast.error("Category name cannot be empty");
      return;
    }
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", editCategory.name);
      formData.append("status", editCategory.status);

      if (editCategory.image instanceof File) {
        formData.append("image", editCategory.image);
      }

      await updateItemCategory(editCategory.id, formData);

      toast.success("Category updated successfully");
      closeEditModal();
      fetchCategories();
    } catch (error) {
      toast.error(getErrMsg(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      await deleteItemCategory(selectedItem._id);

      setCategories((prev) =>
        prev.filter((item) => item._id !== selectedItem._id),
      );

      setShowDeleteModal(false);
      setSelectedItem(null);
      toast.success("Category deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error(getErrMsg(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/40 p-4 sm:p-8">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-300/50">
              <FaLayerGroup size={20} />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                Item Category
              </h2>
              <p className="text-slate-500 text-sm mt-0.5">
                Manage your store's items, item categories, subcategories, and
                availability status.
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Dropdown */}
        <div className="relative w-full sm:w-56" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setCategoryDropdown(!categoryDropdown)}
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center justify-between font-semibold text-slate-700 shadow-sm hover:border-indigo-400 hover:shadow-md transition-all"
          >
            <span className="flex items-center gap-2">
              <FaTags className="text-indigo-500" />
              Category
            </span>
            <FaChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-300 ${
                categoryDropdown ? "rotate-180" : ""
              }`}
            />
          </button>

          {categoryDropdown && (
            <div className="absolute top-full right-0 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl z-40 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  navigate("/cat-item");
                  setCategoryDropdown(false);
                }}
                className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition flex items-center gap-2"
              >
                <FaLayerGroup size={13} /> Category
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate("/subcat-item");
                  setCategoryDropdown(false);
                }}
                className="w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition flex items-center gap-2 border-t border-slate-100"
              >
                <FaTags size={13} /> Subcategory
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ================= STAT CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <FaLayerGroup size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Total Categories
            </p>
            <p className="text-2xl font-bold text-slate-800">{totalCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <FaCheckCircle size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Active</p>
            <p className="text-2xl font-bold text-slate-800">{activeCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition">
          <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <FaTimes size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Inactive</p>
            <p className="text-2xl font-bold text-slate-800">
              {inactiveCount}
            </p>
          </div>
        </div>
      </div>

      {/* ================= TOOLBAR ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div className="relative w-full sm:w-80">
          <FaSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={14}
          />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm transition"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <FaTimes size={13} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg shadow-indigo-300/50 hover:from-indigo-700 hover:to-purple-700 hover:-translate-y-0.5 active:translate-y-0 transition-all"
        >
          <FaPlus size={13} /> Add Category
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wider">
                <th className="p-4 font-semibold">Image</th>
                <th className="p-4 font-semibold">Name</th>
                <th className="p-4 font-semibold">Sub Categories</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-center">Action</th>
              </tr>
            </thead>

            <tbody className="text-slate-700">
              {/* Loading skeleton */}
              {loading &&
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    <td className="p-4">
                      <div className="w-14 h-14 rounded-xl bg-slate-200 animate-pulse" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-48 rounded bg-slate-200 animate-pulse" />
                    </td>
                    <td className="p-4">
                      <div className="h-6 w-16 rounded-full bg-slate-200 animate-pulse" />
                    </td>
                    <td className="p-4">
                      <div className="h-8 w-28 mx-auto rounded bg-slate-200 animate-pulse" />
                    </td>
                  </tr>
                ))}

              {/* Empty state */}
              {!loading && categories.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-300 mb-4">
                        <FaImage size={32} />
                      </div>
                      <p className="text-lg font-semibold text-slate-700">
                        No categories found
                      </p>
                      <p className="text-sm text-slate-400 mt-1">
                        {searchTerm
                          ? "Try a different search term."
                          : "Click on 'Add Category' to create your first one."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {/* Rows */}
              {!loading &&
                categories.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t border-slate-100 hover:bg-indigo-50/40 transition-colors"
                  >
                    <td className="p-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover ring-2 ring-white shadow-md"
                      />
                    </td>

                    <td className="p-4 font-semibold text-slate-800">
                      {item.name}
                    </td>

                    <td className="p-4">
                      {item.subCategory?.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {item.subCategory.map((sub, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs font-medium rounded-full"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-sm italic">
                          No subcategories
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          item.status
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.status ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {item.status ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          title="View"
                          onClick={() => {
                            setViewItem(item);
                            setShowViewModal(true);
                          }}
                          className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white hover:shadow-md transition-all"
                        >
                          <FaEye />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => {
                            setEditCategory({
                              id: item._id,
                              name: item.name,
                              image: item.image,
                              status: item.status,
                            });
                            setPreviewEditImage(item.image);
                            setShowEditModal(true);
                          }}
                          className="p-2.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-500 hover:text-white hover:shadow-md transition-all"
                        >
                          <FaEdit />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => {
                            setSelectedItem(item);
                            setShowDeleteModal(true);
                          }}
                          className="p-2.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white hover:shadow-md transition-all"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= DELETE MODAL ================= */}
      {showDeleteModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-slate-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <FaExclamationTriangle size={26} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Confirm Delete
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-700">
                {selectedItem?.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedItem(null);
                }}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={submitting}
                className="flex-1 py-2.5 bg-rose-600 text-white font-semibold rounded-xl hover:bg-rose-700 shadow-lg shadow-rose-200 transition disabled:opacity-60"
              >
                {submitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADD MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 backdrop-blur-md bg-slate-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Add New Category</h3>
              <button
                onClick={closeAddModal}
                className="text-white/80 hover:text-white transition"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-8">
              {/* Category Name */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="Enter Category Name"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  value={newCategory.name}
                  onChange={(e) =>
                    setNewCategory({ ...newCategory, name: e.target.value })
                  }
                />
              </div>

              {/* Category Image */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Category Image
                </label>

                {!previewImage ? (
                  <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer bg-slate-50 hover:bg-indigo-50 hover:border-indigo-400 transition">
                    <FaCloudUploadAlt className="text-indigo-500" size={30} />
                    <span className="text-indigo-600 font-semibold mt-2">
                      Choose File
                    </span>
                    <span className="text-slate-400 text-xs mt-1">
                      PNG, JPG up to 5MB
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            toast.error("Image must be smaller than 5MB");
                            return;
                          }
                          setNewCategory({ ...newCategory, image: file });
                          setPreviewImage(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>
                ) : (
                  <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => {
                        setPreviewImage(null);
                        setNewCategory({ ...newCategory, image: null });
                      }}
                      className="absolute top-2 right-2 bg-rose-500 text-white p-2 rounded-full hover:bg-rose-600 shadow-md transition"
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={closeAddModal}
                  className="px-6 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSave}
                  disabled={submitting}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200 transition disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save Category"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      {showEditModal && (
        <div className="fixed inset-0 backdrop-blur-md bg-slate-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Edit Category</h3>
              <button
                onClick={closeEditModal}
                className="text-white/80 hover:text-white transition"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-8">
              {/* Name */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Category Name
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                  value={editCategory.name}
                  onChange={(e) =>
                    setEditCategory({ ...editCategory, name: e.target.value })
                  }
                />
              </div>

              {/* Status */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Status
                </label>
                <select
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white transition"
                  value={String(editCategory.status)}
                  onChange={(e) =>
                    setEditCategory({
                      ...editCategory,
                      status: e.target.value === "true",
                    })
                  }
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              {/* Image Upload */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Category Image
                </label>

                <div className="flex items-center gap-4">
                  {previewEditImage ? (
                    <img
                      src={previewEditImage}
                      className="w-20 h-20 rounded-xl object-cover ring-2 ring-slate-100 shadow-md"
                      alt="Preview"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300">
                      <FaImage size={24} />
                    </div>
                  )}

                  <label className="flex-1 flex items-center justify-center gap-2 py-3 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-amber-50 hover:border-amber-400 transition text-sm font-semibold text-slate-600">
                    <FaCloudUploadAlt className="text-amber-500" size={18} />
                    Change Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            toast.error("Image must be smaller than 5MB");
                            return;
                          }
                          setEditCategory({ ...editCategory, image: file });
                          setPreviewEditImage(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={closeEditModal}
                  className="px-6 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={submitting}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-200 transition disabled:opacity-60"
                >
                  {submitting ? "Updating..." : "Update"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= VIEW MODAL ================= */}
      {showViewModal && viewItem && (
        <div className="fixed inset-0 backdrop-blur-md bg-slate-900/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Category Details</h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-white/80 hover:text-white transition"
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center">
                <img
                  src={viewItem.image}
                  alt={viewItem.name}
                  className="w-32 h-32 rounded-2xl object-cover mb-4 ring-4 ring-indigo-50 shadow-lg"
                />
                <h4 className="text-xl font-bold text-slate-800">
                  {viewItem.name}
                </h4>
                <span
                  className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    viewItem.status
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      viewItem.status ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {viewItem.status ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-700 mb-2">
                  Sub Categories
                </p>
                {viewItem.subCategory?.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {viewItem.subCategory.map((sub, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs font-medium rounded-full"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm italic">
                    No subcategories
                  </p>
                )}
              </div>

              <button
                onClick={() => setShowViewModal(false)}
                className="w-full mt-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemCategory;