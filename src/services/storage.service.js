import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

export const storageService = {
  /**
   * Upload receipt image to Firebase Storage
   */
  async uploadReceipt(userId, file, expenseId = null) {
    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const storageRef = ref(storage, `receipts/${userId}/${expenseId || 'temp'}/${fileName}`);

      // Upload file
      const snapshot = await uploadBytes(storageRef, file);

      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);

      return {
        url: downloadURL,
        path: snapshot.ref.fullPath,
        fileName
      };
    } catch (error) {
      console.error('Error uploading receipt:', error);
      throw error;
    }
  },

  /**
   * Delete receipt image from Firebase Storage
   */
  async deleteReceipt(filePath) {
    try {
      const storageRef = ref(storage, filePath);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Error deleting receipt:', error);
      throw error;
    }
  },

  /**
   * Upload profile avatar
   */
  async uploadAvatar(userId, file) {
    try {
      const storageRef = ref(storage, `avatars/${userId}/profile.jpg`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      return {
        url: downloadURL,
        path: snapshot.ref.fullPath
      };
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }
};
