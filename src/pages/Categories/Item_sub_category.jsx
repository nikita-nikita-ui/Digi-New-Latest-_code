import React, { useState, useEffect, useMemo } from "react";
import {
  PlusCircle,
  Edit3,
  Trash2,
  X,
  Search,
  Layers,
  FolderOpen,
  AlertTriangle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getAllItemSubCategories,
  createItemSubCategory,
  updateItemSubCategory,
  deleteItemSubCategory,
} from "../../auth/ItemSubcategorycontroller";
import { getAllItemCategories } from "../../auth/Item"; // path check kar lena

const EMPTY_ADD_FORM = { categoryId: "", subCategoryName: "" };
const EMPTY_EDIT_FORM = { categoryId: "", oldName: "", newName: "" };
const EMPTY_DELETE_TARGET = { categoryId: "", categoryName: "", subName: "" };

// Category object se subcategory array nikalne ka helper
const readSubs = (cat) =>
  Array.isArray(cat?.subCategory)
    ? cat.subCategory
    : Array.isArray(cat?.subCategories)
      ? cat.subCategories
      : null; // null = API ne subcategory field bheja hi nahi

export default function ItemSubCategory() {
  const navigate = useNavigate();
  const [type, setType] = useState("subcategory");

  // Data: har category apni subcategories ke saath
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Add modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_ADD_FORM);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  // Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_FORM);
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState("");


  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(EMPTY_DELETE_TARGET);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  // Toast
  const [toast, setToast] = useState("");

  // ---------- Fetch ----------
  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        setLoading(true);
        setError("");

        const catResult = await getAllItemCategories();
        const catList = catResult?.data || catResult || [];

        // Agar category list me subCategory already hai to extra API calls nahi chahiye.
        // Warna sirf missing wali categories ke liye fallback fetch.
        const withSubs = await Promise.all(
          catList.map(async (cat) => {
            const existing = readSubs(cat);
            if (existing) return { ...cat, subCategory: existing };
            try {
              const res = await getAllItemSubCategories(cat._id);
              return { ...cat, subCategory: res.data || [] };
            } catch {
              return { ...cat, subCategory: [] };
            }
          })
        );

        if (!cancelled) setCategories(withSubs);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong");
          setCategories([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // ---------- Derived ----------
  const totalSubs = useMemo(
    () => categories.reduce((n, c) => n + (c.subCategory?.length || 0), 0),
    [categories]
  );

  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase();

    return categories
      .filter((c) => categoryFilter === "all" || c._id === categoryFilter)
      .map((c) => {
        const subs = c.subCategory || [];
        if (!q) return { ...c, shownSubs: subs };
        const catMatches = (c.name || "").toLowerCase().includes(q);
        return {
          ...c,
          shownSubs: catMatches
            ? subs
            : subs.filter((s) => String(s).toLowerCase().includes(q)),
        };
      })
      .filter(
        (c) =>
          !q ||
          c.shownSubs.length > 0 ||
          (c.name || "").toLowerCase().includes(q)
      );
  }, [categories, search, categoryFilter]);

  // Helper: category state me updated category merge karo
  const mergeUpdatedCategory = (categoryId, updated, fallbackSubs) => {
    setCategories((prev) =>
      prev.map((c) =>
        c._id === categoryId
          ? {
            ...c,
            ...(updated || {}),
            subCategory: readSubs(updated) || fallbackSubs,
          }
          : c
      )
    );
  };

  // ---------- Add modal ----------
  const openAddModal = (presetCategoryId = "") => {
    setAddForm({ ...EMPTY_ADD_FORM, categoryId: presetCategoryId });
    setAddError("");
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    if (adding) return;
    setShowAddModal(false);
    setAddError("");
  };

  const handleAddChange = (e) => {
    const { name, value } = e.target;
    setAddForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();

    const categoryId = addForm.categoryId.trim();
    const subCategoryName = addForm.subCategoryName.trim();

    if (!categoryId || !subCategoryName) {
      setAddError("Both fields are required");
      return;
    }

    // Client-side duplicate check (same category me)
    const cat = categories.find((c) => c._id === categoryId);
    const duplicate = (cat?.subCategory || []).some(
      (s) => String(s).trim().toLowerCase() === subCategoryName.toLowerCase()
    );
    if (duplicate) {
      setAddError(`"${subCategoryName}" already exists in ${cat?.name}`);
      return;
    }

    try {
      setAdding(true);
      setAddError("");

      const res = await createItemSubCategory({ categoryId, subCategoryName });

      mergeUpdatedCategory(categoryId, res.data, [
        ...(cat?.subCategory || []),
        subCategoryName,
      ]);

      setShowAddModal(false);
      setToast(res.message || "Subcategory added successfully");
    } catch (err) {
      setAddError(err.message || "Failed to add subcategory");
    } finally {
      setAdding(false);
    }
  };

  // ---------- Edit modal ----------
  // Fields: categoryId, oldName, newName
  const openEditModal = (cat, subName) => {
    setEditForm({
      categoryId: cat._id,
      oldName: subName,
      newName: "",
    });
    setEditError("");
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    if (updating) return;
    setShowEditModal(false);
    setEditError("");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    const categoryId = editForm.categoryId.trim();
    const oldName = editForm.oldName.trim();
    const newName = editForm.newName.trim();

    if (!categoryId || !oldName || !newName) {
      setEditError("categoryId, oldName and newName are required");
      return;
    }

    if (oldName.toLowerCase() === newName.toLowerCase()) {
      setEditError("New name must be different from the old name");
      return;
    }

    const cat = categories.find((c) => c._id === categoryId);
    const duplicate = (cat?.subCategory || []).some(
      (s) => String(s).trim().toLowerCase() === newName.toLowerCase()
    );
    if (duplicate) {
      setEditError(`"${newName}" already exists in ${cat?.name}`);
      return;
    }

    try {
      setUpdating(true);
      setEditError("");

      const res = await updateItemSubCategory({ categoryId, oldName, newName });

      mergeUpdatedCategory(
        categoryId,
        res.data,
        (cat?.subCategory || []).map((s) => (s === oldName ? newName : s))
      );

      setShowEditModal(false);
      setToast(res.message || "Subcategory updated successfully");
    } catch (err) {
      setEditError(err.message || "Failed to update subcategory");
    } finally {
      setUpdating(false);
    }
  };

  const openDeleteModal = (cat, subName) => {
    setDeleteTarget({
      categoryId: cat._id,
      categoryName: cat.name,
      subName,
    });
    setDeleteError("");
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setShowDeleteModal(false);
    setDeleteError("");
  };

  const handleDeleteConfirm = async () => {
    const { categoryId, subName } = deleteTarget;

    try {
      setDeleting(true);
      setDeleteError("");

      const res = await deleteItemSubCategory({
        categoryId,
        subCategoryName: subName,
      });

      const cat = categories.find((c) => c._id === categoryId);
      mergeUpdatedCategory(
        categoryId,
        res.data,
        (cat?.subCategory || []).filter((s) => s !== subName)
      );

      setShowDeleteModal(false);
      setToast(res.message || "Subcategory deleted successfully");
    } catch (err) {
      setDeleteError(err.message || "Failed to delete subcategory");
    } finally {
      setDeleting(false);
    }
  };
  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            Item Sub Categories
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {categories.length} categories · {totalSubs} subcategories
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={type}
            onChange={(e) => {
              const value = e.target.value;
              setType(value);
              if (value === "category") navigate("/cat-item");
              if (value === "subcategory") navigate("/subcat-item");
            }}
            className="border border-gray-200 rounded-lg px-4 py-2 bg-white shadow-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
          >
            <option value="category">Category</option>
            <option value="subcategory">Subcategory</option>
          </select>

          <button
            onClick={() => openAddModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm hover:shadow-md transition"
          >
            <PlusCircle size={18} />
            Add Subcategory
          </button>
        </div>
      </div>

      {/* Toolbar: search + category filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category or subcategory..."
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-4 py-2 bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* States */}
      {loading && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-500">
          Loading...
        </div>
      )}

      {!loading && error && (
        <div className="bg-white rounded-xl border border-red-100 p-10 text-center text-red-500">
          {error}
        </div>
      )}

      {!loading && !error && visibleCategories.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-500">
          <FolderOpen className="mx-auto mb-2 text-gray-300" size={36} />
          No categories or subcategories found
        </div>
      )}

      {/* Grouped cards: har category ek card, uske andar har subcategory ki row
          (naam + edit + delete) */}
      {!loading && !error && visibleCategories.length > 0 && (
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {visibleCategories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col"
            >
              {/* Card header + Add button */}
              <div className="flex items-center gap-3 p-4 border-b border-gray-100">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-11 h-11 rounded-lg object-cover bg-gray-100"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Layers size={20} />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {cat.subCategory?.length || 0} subcategories
                  </span>
                </div>

                <button
                  onClick={() => openAddModal(cat._id)}
                  title={`Add subcategory to ${cat.name}`}
                  className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                >
                  <PlusCircle size={20} />
                </button>
              </div>

              {/* Subcategory rows: add button ke niche, har ek ke saath edit/delete */}
              <div className="p-2 min-h-[72px]">
                {cat.shownSubs.length === 0 ? (
                  <p className="text-sm text-gray-400 p-2">
                    No subcategories yet
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {cat.shownSubs.map((sub, i) => (
                      <li
                        key={`${cat._id}-${sub}-${i}`}
                        className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-gray-50 transition"
                      >
                        <span className="text-sm font-medium text-gray-700 truncate">
                          {sub}
                        </span>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditModal(cat, sub)}
                            title="Edit subcategory"
                            className="p-2 rounded-lg text-amber-500 hover:bg-amber-50 transition"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteModal(cat, sub)}
                            title="Delete subcategory"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Add Subcategory Popup ---------- */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeAddModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                Add Subcategory
              </h3>
              <button
                onClick={closeAddModal}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  name="categoryId"
                  value={addForm.categoryId}
                  onChange={handleAddChange}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-white outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategory Name
                </label>
                <input
                  type="text"
                  name="subCategoryName"
                  value={addForm.subCategoryName}
                  onChange={handleAddChange}
                  placeholder="Truck sales"
                  autoFocus
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                />
              </div>

              {addError && <p className="text-sm text-red-500">{addError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition"
                >
                  {adding ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Edit Subcategory Popup ----------
          Fields: categoryId, oldName, newName */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeEditModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                Edit Subcategory
              </h3>
              <button
                onClick={closeEditModal}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              {/* categoryId - categories list se (add popup jaisa), edit me locked */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  name="categoryId"
                  value={editForm.categoryId}
                  onChange={handleEditChange}
                  disabled
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 outline-none text-gray-500 cursor-not-allowed"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  categoryId: {editForm.categoryId}
                </p>
              </div>

              {/* oldName */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Old Name
                </label>
                <input
                  type="text"
                  name="oldName"
                  value={editForm.oldName}
                  readOnly
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 outline-none text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* newName */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Name
                </label>
                <input
                  type="text"
                  name="newName"
                  value={editForm.newName}
                  onChange={handleEditChange}
                  placeholder="Enter new subcategory name"
                  autoFocus
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                />
              </div>

              {editError && <p className="text-sm text-red-500">{editError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition"
                >
                  {updating ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Delete Subcategory Popup (dummy) ---------- */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeDeleteModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                Delete Subcategory
              </h3>
              <button
                onClick={closeDeleteModal}
                className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-start gap-3 mb-5">
              <div className="p-2 rounded-full bg-red-50 text-red-500">
                <AlertTriangle size={20} />
              </div>
              <p className="text-sm text-gray-600">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-gray-800">
                  {deleteTarget.subName}
                </span>{" "}
                from{" "}
                <span className="font-semibold text-gray-800">
                  {deleteTarget.categoryName}
                </span>
                ?
              </p>
            </div>
            {deleteError && (
              <p className="text-sm text-red-500 mb-3">{deleteError}</p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-60 transition"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-sm px-4 py-3 rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}