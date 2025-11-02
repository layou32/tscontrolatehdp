import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { defaultCategories } from '../data/defaultCategories';

export const categoriesService = {
  /**
   * Get all categories (default + user custom)
   */
  async getAllCategories(userId) {
    try {
      // Get user custom categories
      const userCategoriesRef = collection(db, `user_categories/${userId}/categories`);
      const snapshot = await getDocs(userCategoriesRef);

      const userCategories = [];
      snapshot.forEach((doc) => {
        userCategories.push({ id: doc.id, ...doc.data() });
      });

      // Merge with default categories, avoiding duplicates
      const categoryMap = new Map();

      // First add default categories
      defaultCategories.forEach(cat => {
        categoryMap.set(cat.id, cat);
      });

      // Then add user categories (only custom ones, not defaults)
      userCategories.forEach(cat => {
        if (!cat.isDefault) {
          categoryMap.set(cat.id, cat);
        }
      });

      return Array.from(categoryMap.values());
    } catch (error) {
      console.error('Error getting categories:', error);
      // Return at least default categories on error
      return defaultCategories;
    }
  },

  /**
   * Get user's custom categories only
   */
  async getUserCategories(userId) {
    try {
      const userCategoriesRef = collection(db, `user_categories/${userId}/categories`);
      const snapshot = await getDocs(userCategoriesRef);

      const userCategories = [];
      snapshot.forEach((doc) => {
        userCategories.push({ id: doc.id, ...doc.data() });
      });

      return userCategories;
    } catch (error) {
      console.error('Error getting user categories:', error);
      return [];
    }
  },

  /**
   * Subscribe to categories in real-time
   */
  subscribeToCategories(userId, callback) {
    const userCategoriesRef = collection(db, `user_categories/${userId}/categories`);

    return onSnapshot(userCategoriesRef, (snapshot) => {
      const userCategories = [];
      snapshot.forEach((doc) => {
        userCategories.push({ id: doc.id, ...doc.data() });
      });

      // Merge with default categories, avoiding duplicates
      // Create a map to track unique category IDs
      const categoryMap = new Map();

      // First add default categories
      defaultCategories.forEach(cat => {
        categoryMap.set(cat.id, cat);
      });

      // Then add user categories (will overwrite defaults if same ID)
      userCategories.forEach(cat => {
        // Only add user categories that don't conflict with defaults
        // or if they are actual custom categories (not marked as default)
        if (!cat.isDefault) {
          categoryMap.set(cat.id, cat);
        }
      });

      const allCategories = Array.from(categoryMap.values());
      callback(allCategories);
    });
  },

  /**
   * Add new custom category
   */
  async addCategory(userId, categoryData) {
    try {
      const categoriesRef = collection(db, `user_categories/${userId}/categories`);

      const docRef = await addDoc(categoriesRef, {
        name: categoryData.name,
        icon: categoryData.icon || 'Category',
        color: categoryData.color || '#757575',
        type: categoryData.type || 'expense',
        isDefault: false,
        subcategories: categoryData.subcategories || [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      return { id: docRef.id, ...categoryData };
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  },

  /**
   * Update category
   */
  async updateCategory(userId, categoryId, updates) {
    try {
      const categoryRef = doc(db, `user_categories/${userId}/categories`, categoryId);

      await updateDoc(categoryRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  /**
   * Delete custom category
   */
  async deleteCategory(userId, categoryId) {
    try {
      const categoryRef = doc(db, `user_categories/${userId}/categories`, categoryId);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },

  /**
   * Get categories by type
   */
  async getCategoriesByType(userId, type) {
    try {
      const allCategories = await this.getAllCategories(userId);
      return allCategories.filter(cat => cat.type === type || cat.type === 'both');
    } catch (error) {
      console.error('Error getting categories by type:', error);
      return defaultCategories.filter(cat => cat.type === type || cat.type === 'both');
    }
  }
};
