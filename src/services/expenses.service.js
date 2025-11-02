import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  getDocs,
  limit
} from 'firebase/firestore';
import { db } from './firebase';
import { offlineService } from './offline.service';

export const expensesService = {
  // Agregar gasto (con soporte offline)
  async addExpense(userId, workspaceId, expenseData) {
    try {
      // Check if online
      if (!navigator.onLine) {
        // Queue operation for later sync
        await offlineService.addPendingOperation({
          type: 'addExpense',
          data: { userId, workspaceId, expenseData }
        });

        // Return temporary ID
        return {
          id: `temp_${Date.now()}`,
          ...expenseData,
          _isOffline: true
        };
      }

      const docRef = await addDoc(collection(db, 'expenses'), {
        userId,
        workspaceId: workspaceId || null,
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        subcategory: expenseData.subcategory || null,
        description: expenseData.description,
        date: expenseData.date || Timestamp.now(),
        type: expenseData.type || 'expense',
        isRecurring: expenseData.isRecurring || false,
        recurringConfig: expenseData.recurringConfig || null,
        isShared: expenseData.isShared || false,
        sharedWith: expenseData.sharedWith || [],
        splitAmount: expenseData.splitAmount || {},
        paymentMethod: expenseData.paymentMethod || null,
        tags: expenseData.tags || [],
        receiptURL: expenseData.receiptURL || null,
        location: expenseData.location || null,
        notes: expenseData.notes || '',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      return { id: docRef.id, ...expenseData };
    } catch (error) {
      console.error('Error adding expense:', error);

      // If network error, queue for offline
      if (error.code === 'unavailable' || !navigator.onLine) {
        await offlineService.addPendingOperation({
          type: 'addExpense',
          data: { userId, workspaceId, expenseData }
        });

        return {
          id: `temp_${Date.now()}`,
          ...expenseData,
          _isOffline: true
        };
      }

      throw error;
    }
  },

  // Obtener gastos en tiempo real
  subscribeToExpenses(userId, workspaceId, callback) {
    const q = query(
      collection(db, 'expenses'),
      where(workspaceId ? 'workspaceId' : 'userId', '==', workspaceId || userId),
      orderBy('date', 'desc'),
      limit(100)
    );

    return onSnapshot(q, (snapshot) => {
      const expenses = [];
      snapshot.forEach((doc) => {
        expenses.push({ id: doc.id, ...doc.data() });
      });
      callback(expenses);
    });
  },

  // Actualizar gasto (con soporte offline)
  async updateExpense(expenseId, updates) {
    try {
      // Check if online
      if (!navigator.onLine) {
        await offlineService.addPendingOperation({
          type: 'updateExpense',
          data: { expenseId, updates }
        });
        return;
      }

      const expenseRef = doc(db, 'expenses', expenseId);
      await updateDoc(expenseRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating expense:', error);

      // If network error, queue for offline
      if (error.code === 'unavailable' || !navigator.onLine) {
        await offlineService.addPendingOperation({
          type: 'updateExpense',
          data: { expenseId, updates }
        });
        return;
      }

      throw error;
    }
  },

  // Eliminar gasto (con soporte offline)
  async deleteExpense(expenseId) {
    try {
      // Check if online
      if (!navigator.onLine) {
        await offlineService.addPendingOperation({
          type: 'deleteExpense',
          data: { expenseId }
        });
        return;
      }

      await deleteDoc(doc(db, 'expenses', expenseId));
    } catch (error) {
      console.error('Error deleting expense:', error);

      // If network error, queue for offline
      if (error.code === 'unavailable' || !navigator.onLine) {
        await offlineService.addPendingOperation({
          type: 'deleteExpense',
          data: { expenseId }
        });
        return;
      }

      throw error;
    }
  },

  // Obtener estadísticas
  async getExpenseStats(userId, workspaceId, startDate, endDate) {
    try {
      const q = query(
        collection(db, 'expenses'),
        where(workspaceId ? 'workspaceId' : 'userId', '==', workspaceId || userId),
        where('date', '>=', startDate),
        where('date', '<=', endDate)
      );

      const snapshot = await getDocs(q);
      const expenses = [];
      snapshot.forEach((doc) => {
        expenses.push({ id: doc.id, ...doc.data() });
      });

      // Calcular totales
      const totalExpenses = expenses
        .filter(e => e.type === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);

      const totalIncome = expenses
        .filter(e => e.type === 'income')
        .reduce((sum, e) => sum + e.amount, 0);

      // Agrupar por categoría
      const byCategory = expenses
        .filter(e => e.type === 'expense')
        .reduce((acc, e) => {
          if (!acc[e.category]) {
            acc[e.category] = { total: 0, count: 0 };
          }
          acc[e.category].total += e.amount;
          acc[e.category].count += 1;
          return acc;
        }, {});

      return {
        totalExpenses,
        totalIncome,
        balance: totalIncome - totalExpenses,
        byCategory,
        count: expenses.length,
        expenses
      };
    } catch (error) {
      console.error('Error getting stats:', error);
      throw error;
    }
  }
};
