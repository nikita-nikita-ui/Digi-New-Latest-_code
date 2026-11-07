import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  PlusCircle,
  Eye,
  Layers,
  X,
  Trash2,
  Edit2,
  ArrowUpLeft,
  Search,
  ArrowRight,
  AlertTriangle,
  Tag,
} from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  getAllCategoriesAPI,
  getAllSubCategoriesAPI,
  createSubCategory,
  updateSubCategoryAPI,
  deleteSubCategory,
} from "../../auth/category";

/* ----------------------------- Reusable bits ----------------------------- */

const Modal = ({ onClose, children, maxW = "max-w-md" }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`bg-white rounded-3xl w-full ${maxW} shadow-2xl border border-slate-100 max-h-[90vh] overflow-hidden flex flex-col`}
      >
        {children}
      </div>
    </div>
  );
};

const ModalHeader = ({ icon: Icon, title, subtitle, gradient, onClose }) => (
  <div className={`${gradient} px-6 py-5 text-white relative flex-shrink-0`}>
    <button
      type="button"
      onClick={onClose}
      className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
      aria-label="Close"
    >
      <X size={16} />
    </button>
    <div className="flex items-center gap-3">
      <div className="p-2 bg-white/15 rounded-xl">
        <Icon size={20} />
      </div>
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-xs text-white/80 mt-0.5">{subtitle}</p>
      </div>
    </div>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
    {children}
  </label>
);

const selectCls =
  "w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-4 py-3 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all cursor-pointer";
const inputCls =
  "w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all text-sm font-medium placeholder-slate-400";

/* ------------------------------ Main component ----------------------------- */

const SubCategoryShop = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categoryData, setCategoryData] = useState(null); // { _id, name, type, image, status, subCategory[] }
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  // Add modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ categoryId: "", subCategory: "" });

  // Edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState({
    oldSubCategory: "",
    newSubCategory: "",
  });

  // Delete modal (holds the sub-category name to delete)
  const [deleteTarget, setDeleteTarget] = useState(null);

  // View modal
  const [isViewOpen, setIsViewOpen] = useState(false);

  const subList = categoryData?.subCategory || [];

  const filteredSubs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subList;
    return subList.filter((s) => s.toLowerCase().includes(q));
  }, [subList, search]);

  /* ------------------------------- Data loading ------------------------------ */

  const fetchCategories = async () => {
    try {
      const response = await getAllCategoriesAPI();
      setCategories(response.data || []);
    } catch (error) {
      toast.error("Failed to load categories");
    }
  };

 const fetchSubCategories = useCallback(async (categoryId) => {
  if (!categoryId) return;
  try {
    setLoading(true);
    const response = await getAllSubCategoriesAPI(categoryId);
    const cat = categories.find((c) => c._id === categoryId);

    setCategoryData({
      _id: categoryId,
      name: response.categoryName,
      type: cat?.type || "Business",
      image: cat?.image || "",
      subCategory: response.subCategories || [],
      status: cat?.status ?? true,
    });
  } catch (error) {
    console.error(error);
    toast.error("Failed to load sub-categories");
  } finally {
    setLoading(false);
  }
}, [categories]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
  setSearch("");
  if (selectedCategory) fetchSubCategories(selectedCategory);
  else setCategoryData(null);
}, [selectedCategory, fetchSubCategories]);

  /* --------------------------------- Handlers -------------------------------- */

  const openAdd = () => {
    setAddForm({ categoryId: selectedCategory, subCategory: "" });
    setIsAddOpen(true);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const name = addForm.subCategory.trim();
    if (!addForm.categoryId) return toast.error("Please select a category");
    if (!name) return toast.error("Please enter a sub-category name");
    if (
      addForm.categoryId === selectedCategory &&
      subList.some((s) => s.toLowerCase() === name.toLowerCase())
    ) {
      return toast.error("This sub-category already exists");
    }

    try {
      setSaving(true);
      await createSubCategory(addForm.categoryId, name);
      setIsAddOpen(false);
      if (addForm.categoryId === selectedCategory) {
        await fetchSubCategories(selectedCategory);
      } else {
        setSelectedCategory(addForm.categoryId); // switch view to the category we added to
      }
      toast.success("Sub-Category Added Successfully");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to Add Sub-Category");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (sub = "") => {
    const first = sub || subList[0] || "";
    setEditData({ oldSubCategory: first, newSubCategory: first });
    setIsEditOpen(true);
  };

  const pickEditItem = (sub) =>
    setEditData({ oldSubCategory: sub, newSubCategory: sub });

  const editNewName = editData.newSubCategory.trim();
  const editUnchanged = editNewName === editData.oldSubCategory;
  const editDuplicate =
    !editUnchanged &&
    subList.some(
      (s) =>
        s !== editData.oldSubCategory &&
        s.toLowerCase() === editNewName.toLowerCase(),
    );

  const handleUpdate = async (e) => {
    e?.preventDefault();
    if (!editNewName) return toast.error("Please enter the new name");
    if (editUnchanged) return toast.info("Name is unchanged");
    if (editDuplicate) return toast.error("This sub-category already exists");

    try {
      setSaving(true);
      const response = await updateSubCategoryAPI({
        categoryId: selectedCategory,
        oldSubCategory: editData.oldSubCategory,
        newSubCategory: editNewName,
      });
      await fetchSubCategories(selectedCategory);
      setIsEditOpen(false);
      toast.success(response?.message || "Sub-Category Updated Successfully");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to Update Sub-Category");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setSaving(true);
      await deleteSubCategory(selectedCategory, deleteTarget);
      await fetchSubCategories(selectedCategory);
      setDeleteTarget(null);
      toast.success("Sub-Category Deleted Successfully");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to Delete Sub-Category");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------- Render --------------------------------- */

  return (
    <div className="p-4 md:p-8 bg-slate-50/50 min-h-screen w-full font-sans overflow-x-hidden">
      {/* ------------------------------- Top bar ------------------------------- */}
      <div className="w-full mb-8 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pb-6 border-b border-slate-200/60">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 w-full lg:w-auto">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Sub-Categories Management
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Pick a category, then add, rename or remove its sub-categories.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <Label>Choose Category</Label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={selectCls}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="w-full sm:w-40">
            <select
              value="sub"
              onChange={(e) => e.target.value === "cat" && navigate("/cat-shop")}
              className={selectCls}
            >
              <option value="cat">Category</option>
              <option value="sub">Sub-Category</option>
            </select>
          </div>
          <button
            onClick={openAdd}
            className="bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white px-5 py-3 rounded-2xl text-sm font-semibold shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <PlusCircle size={18} />
            Add Sub-Category
          </button>
        </div>
      </div>

      {/* -------------------------------- Content ------------------------------- */}
      {!selectedCategory ? (
        <div className="flex min-h-[45vh] items-center justify-center">
          <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-white px-5 py-4 text-sm font-semibold text-slate-700 shadow-lg shadow-indigo-100/50">
            <ArrowUpLeft
              size={24}
              className="shrink-0 text-indigo-900 animate-bounce"
              aria-hidden="true"
            />
            <span>Please select a category to view sub-categories.</span>
          </div>
        </div>
      ) : loading && !categoryData ? (
        <div className="flex min-h-[45vh] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-14 h-14">
              <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
            </div>
            <p className="text-sm font-semibold text-slate-500 animate-pulse">
              Loading Sub-Categories...
            </p>
          </div>
        </div>
      ) : categoryData ? (
        <div
          className={`w-full max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}
        >
          {/* Category banner */}
          <div className="relative h-32 bg-slate-100 overflow-hidden">
            <img
              src={categoryData.image}
              alt={categoryData.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
              <div>
                <span className="bg-white/95 text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider inline-flex items-center gap-1.5">
                  <Layers size={11} className="text-indigo-600" />
                  {categoryData.type}
                </span>
                <h2 className="text-xl font-bold text-white mt-2">
                  {categoryData.name}
                </h2>
              </div>
              <span
                className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 ${categoryData.status ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${categoryData.status ? "bg-emerald-500" : "bg-rose-500"}`}
                />
                {categoryData.status ? "ACTIVE" : "INACTIVE"}
              </span>
            </div>
          </div>

          {/* Toolbar */}
          <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider">
                Sub-Categories
              </h3>
              <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-xs font-bold">
                {subList.length}
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {subList.length > 0 && (
                <div className="relative flex-1 sm:w-56">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search sub-category"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500"
                  />
                </div>
              )}
              <button
                onClick={() => setIsViewOpen(true)}
                className="bg-slate-50 hover:bg-slate-100 text-slate-700 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Eye size={14} /> View
              </button>
              {subList.length > 0 && (
                <button
                  onClick={() => openEdit()}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-indigo-100 flex items-center gap-1.5 transition-colors"
                >
                  <Edit2 size={14} /> Edit
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="p-5">
            {subList.length === 0 ? (
              <div className="py-12 flex flex-col items-center text-center gap-3">
                <div className="p-4 rounded-full bg-indigo-50 text-indigo-500">
                  <Tag size={26} />
                </div>
                <p className="font-bold text-slate-700">
                  No sub-categories yet
                </p>
                <p className="text-sm text-slate-400">
                  Add the first sub-category for {categoryData.name}.
                </p>
                <button
                  onClick={openAdd}
                  className="mt-1 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
                >
                  <PlusCircle size={16} /> Add Sub-Category
                </button>
              </div>
            ) : filteredSubs.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                No sub-category matches “{search}”.
              </p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredSubs.map((sub, index) => (
                  <li
                    key={`${sub}-${index}`}
                    className="group flex items-center justify-between gap-3 bg-slate-50/70 hover:bg-indigo-50/60 border border-slate-200/70 hover:border-indigo-200 rounded-2xl px-4 py-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 shrink-0 rounded-xl bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span
                        className="text-sm font-semibold text-slate-800 truncate"
                        title={sub}
                      >
                        {sub}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEdit(sub)}
                        title="Rename"
                        className="p-2 rounded-lg bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(sub)}
                        title="Delete"
                        className="p-2 rounded-lg bg-white border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      {/* ------------------------------ Add modal ------------------------------ */}
      {isAddOpen && (
        <Modal onClose={() => setIsAddOpen(false)}>
          <ModalHeader
            icon={PlusCircle}
            title="New Sub-Category"
            subtitle="Add a sub-category under a category"
            gradient="bg-gradient-to-r from-indigo-600 to-violet-600"
            onClose={() => setIsAddOpen(false)}
          />
          <form onSubmit={handleAdd} className="p-6 space-y-5 overflow-y-auto">
            <div>
              <Label>Category</Label>
              <select
                value={addForm.categoryId}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, categoryId: e.target.value }))
                }
                className={selectCls}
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
              <Label>Sub-Category Name</Label>
              <input
                type="text"
                autoFocus
                value={addForm.subCategory}
                onChange={(e) =>
                  setAddForm((p) => ({ ...p, subCategory: e.target.value }))
                }
                className={inputCls}
                placeholder="e.g. Plumbing"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-sm font-bold transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 transition-all"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ------------------------------ Edit modal ----------------------------- */}
      {isEditOpen && (
        <Modal onClose={() => setIsEditOpen(false)} maxW="max-w-lg">
          <ModalHeader
            icon={Edit2}
            title="Rename Sub-Category"
            subtitle={`In ${categoryData?.name || "category"}`}
            gradient="bg-gradient-to-r from-blue-600 to-indigo-600"
            onClose={() => setIsEditOpen(false)}
          />
          <form
            onSubmit={handleUpdate}
            className="p-6 space-y-6 overflow-y-auto"
          >
            {/* Step 1 */}
            <div>
              <Label>Step 1 · Select the one to rename</Label>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1">
                {subList.map((sub, i) => {
                  const active = editData.oldSubCategory === sub;
                  return (
                    <button
                      type="button"
                      key={`${sub}-${i}`}
                      onClick={() => pickEditItem(sub)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all ${active ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20" : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50"}`}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 */}
            <div>
              <Label>Step 2 · Type the new name</Label>
              <input
                type="text"
                autoFocus
                value={editData.newSubCategory}
                onChange={(e) =>
                  setEditData((p) => ({ ...p, newSubCategory: e.target.value }))
                }
                className={inputCls}
                placeholder="Enter new sub-category name"
              />
              {editDuplicate && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">
                  This name already exists in this category.
                </p>
              )}
            </div>

            {/* Preview */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm">
              <span className="font-semibold text-slate-500 line-through truncate">
                {editData.oldSubCategory || "—"}
              </span>
              <ArrowRight size={16} className="text-slate-400 shrink-0" />
              <span className="font-bold text-blue-700 truncate">
                {editNewName || "—"}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-sm font-bold transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  saving ||
                  !editData.oldSubCategory ||
                  !editNewName ||
                  editUnchanged ||
                  editDuplicate
                }
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 text-white py-3 rounded-xl text-sm font-bold transition-all"
              >
                {saving ? "Updating..." : "Update"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ----------------------------- Delete modal ---------------------------- */}
      {deleteTarget && (
        <Modal onClose={() => setDeleteTarget(null)}>
          <div className="p-8 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-4">
              <AlertTriangle size={26} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              Delete sub-category?
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              <span className="font-bold text-slate-800">“{deleteTarget}”</span>{" "}
              will be removed from{" "}
              <span className="font-semibold text-slate-700">
                {categoryData?.name}
              </span>
              . This cannot be undone.
            </p>
            <div className="flex gap-3 mt-7">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-sm font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={saving}
                className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white py-3 rounded-xl text-sm font-bold transition-all"
              >
                {saving ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ------------------------------ View modal ----------------------------- */}
      {isViewOpen && categoryData && (
        <Modal onClose={() => setIsViewOpen(false)}>
          <button
            onClick={() => setIsViewOpen(false)}
            className="absolute top-4 right-4 text-slate-800 bg-white/95 p-2 rounded-full shadow-md z-10"
            aria-label="Close"
          >
            <X size={16} />
          </button>
          <div className="relative aspect-[16/8] bg-slate-100 shrink-0">
            <img
              src={categoryData.image}
              alt={categoryData.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent flex items-end p-6">
              <div>
                <span className="text-[9px] bg-indigo-600 text-white font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider mb-2 inline-block">
                  {categoryData.type}
                </span>
                <h2 className="text-xl font-bold text-white">
                  {categoryData.name}
                </h2>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-5 overflow-y-auto">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Status
              </span>
              {categoryData.status ? (
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> Active
                </span>
              ) : (
                <span className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                  <XCircle size={14} /> Inactive
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                Sub-Categories ({subList.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {subList.length > 0 ? (
                  subList.map((sub, i) => (
                    <span
                      key={i}
                      className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-xl border border-indigo-100"
                    >
                      {sub}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-slate-400">
                    No subcategories listed
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsViewOpen(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl text-sm font-bold transition-all"
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SubCategoryShop;