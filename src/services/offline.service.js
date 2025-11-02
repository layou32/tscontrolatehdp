/**
 * Offline Sync Service using IndexedDB
 * Stores pending operations when offline and syncs when back online
 */

const DB_NAME = 'controlatehdp_offline';
const DB_VERSION = 1;
const STORE_NAME = 'pending_operations';

class OfflineService {
  constructor() {
    this.db = null;
    this.init();
  }

  /**
   * Initialize IndexedDB
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('Error opening IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('IndexedDB initialized successfully');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Create store if it doesn't exist
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, {
            keyPath: 'id',
            autoIncrement: true
          });

          // Create indexes
          objectStore.createIndex('timestamp', 'timestamp', { unique: false });
          objectStore.createIndex('type', 'type', { unique: false });
          objectStore.createIndex('status', 'status', { unique: false });
        }
      };
    });
  }

  /**
   * Add a pending operation to IndexedDB
   */
  async addPendingOperation(operation) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      const operationData = {
        ...operation,
        timestamp: Date.now(),
        status: 'pending',
        retryCount: 0
      };

      const request = store.add(operationData);

      request.onsuccess = () => {
        console.log('Operation saved offline:', request.result);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('Error saving operation:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get all pending operations
   */
  async getPendingOperations() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('status');
      const request = index.getAll('pending');

      request.onsuccess = () => {
        resolve(request.result || []);
      };

      request.onerror = () => {
        console.error('Error getting pending operations:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Update operation status
   */
  async updateOperationStatus(id, status) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const data = request.result;
        if (data) {
          data.status = status;
          data.updatedAt = Date.now();

          const updateRequest = store.put(data);

          updateRequest.onsuccess = () => resolve(true);
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          reject(new Error('Operation not found'));
        }
      };

      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Delete operation from IndexedDB
   */
  async deleteOperation(id) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log('Operation deleted:', id);
        resolve(true);
      };

      request.onerror = () => {
        console.error('Error deleting operation:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Get count of pending operations
   */
  async getPendingCount() {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('status');
      const request = index.count('pending');

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('Error counting pending operations:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Clear all completed operations older than specified days
   */
  async clearOldOperations(daysOld = 7) {
    if (!this.db) await this.init();

    const maxAge = Date.now() - (daysOld * 24 * 60 * 60 * 1000);

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('timestamp');
      const request = index.openCursor();

      let deletedCount = 0;

      request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          const operation = cursor.value;
          if (operation.timestamp < maxAge && operation.status === 'completed') {
            cursor.delete();
            deletedCount++;
          }
          cursor.continue();
        } else {
          console.log(`Deleted ${deletedCount} old operations`);
          resolve(deletedCount);
        }
      };

      request.onerror = () => {
        console.error('Error clearing old operations:', request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Increment retry count for an operation
   */
  async incrementRetryCount(id) {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const data = request.result;
        if (data) {
          data.retryCount = (data.retryCount || 0) + 1;
          data.lastRetryAt = Date.now();

          const updateRequest = store.put(data);

          updateRequest.onsuccess = () => resolve(data.retryCount);
          updateRequest.onerror = () => reject(updateRequest.error);
        } else {
          reject(new Error('Operation not found'));
        }
      };

      request.onerror = () => reject(request.error);
    });
  }
}

export const offlineService = new OfflineService();
