import apiClient from "./axiosInstance/Base_url";

export const getAllItemSubCategories = async (categoryId) => {
  try {
    const response = await apiClient.get(
      `/admin/itemCategories/getAllSubCategories?categoryId=${encodeURIComponent(
        categoryId
      )}`
    );
 
    const result = response.data;
 
    if (!result.success) {
      throw new Error(result.message || "Failed to fetch subcategories");
    }
 
    return result;
  } catch (error) {
    console.error("getAllItemSubCategories error:", error);
    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "Failed to fetch subcategories"
    );
  }
};


export const createItemSubCategory = async ({ categoryId, subCategoryName }) => {
  try {
    const response = await apiClient.post(
      "/admin/itemCategories/create-subcategory",
      {
        categoryId: String(categoryId).trim(),
        subCategoryName: String(subCategoryName).trim(),
      }
    );
 
    const result = response.data;
 
    if (!result.success) {
      throw new Error(result.message || "Failed to create subcategory");
    }
 
    return result;
  } catch (error) {
    console.error("createItemSubCategory API error:", error);
    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "Failed to create sub-category"
    );
  }
};
 

export const updateItemSubCategory = async ({
  categoryId,
  oldName,
  newName,
}) => {
  try {
    const response = await apiClient.put(
      "/admin/itemCategories/update-subcategory",
      {
        categoryId: String(categoryId).trim(),
        oldName: String(oldName).trim(),
        newName: String(newName).trim(),
      }
    );
 
    const result = response.data;
 
    if (!result.success) {
      throw new Error(result.message || "Failed to update subcategory");
    }
 
    return result;
  } catch (error) {
    console.error("updateItemSubCategory API error:", error);
    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "Failed to update sub-category"
    );
  }
};


export const deleteItemSubCategory = async ({ categoryId, subCategoryName }) => {
  try {
    const response = await apiClient.delete(
      "/admin/itemCategories/delete-subcategory",
      {
        // axios me DELETE ke body ko `data` key me bhejna padta hai
        data: {
          categoryId: String(categoryId).trim(),
          subCategoryName: String(subCategoryName).trim(),
        },
      }
    );

    const result = response.data;

    if (!result.success) {
      throw new Error(result.message || "Failed to delete subcategory");
    }

    return result;
  } catch (error) {
    console.error("deleteItemSubCategory API error:", error);
    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "Failed to delete sub-category"
    );
  }
};