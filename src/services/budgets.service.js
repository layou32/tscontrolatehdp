import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  getDocs
} from 'firebase/firestore';
import { db } from './firebase';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay, startOfYear, endOfYear, differenceInDays } from 'date-fns';

export const budgetsService = {
  /**
   * Add new budget
   */
  async addBudget(userId, budgetData) {
    try {
      const docRef = await addDoc(collection(db, 'budgets'), {
        userId,
        workspaceId: budgetData.workspaceId || null,
        categoryId: budgetData.categoryId,
        categoryName: budgetData.categoryName,
        amount: parseFloat(budgetData.amount),
        period: budgetData.period || 'monthly',
        alertThreshold: budgetData.alertThreshold || 80,
        startDate: budgetData.startDate || Timestamp.now(),
        endDate: budgetData.endDate || null,
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      return { id: docRef.id, ...budgetData };
    } catch (error) {
      console.error('Error adding budget:', error);
      throw error;
    }
  },

  /**
   * Subscribe to budgets in real-time
   */
  subscribeToBudgets(userId, workspaceId, callback) {
    const q = query(
      collection(db, 'budgets'),
      where(workspaceId ? 'workspaceId' : 'userId', '==', workspaceId || userId),
      where('isActive', '==', true),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const budgets = [];
      snapshot.forEach((doc) => {
        budgets.push({ id: doc.id, ...doc.data() });
      });
      callback(budgets);
    });
  },

  /**
   * Update budget
   */
  async updateBudget(budgetId, updates) {
    try {
      const budgetRef = doc(db, 'budgets', budgetId);
      await updateDoc(budgetRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating budget:', error);
      throw error;
    }
  },

  /**
   * Delete budget (soft delete - set isActive to false)
   */
  async deleteBudget(budgetId) {
    try {
      const budgetRef = doc(db, 'budgets', budgetId);
      await updateDoc(budgetRef, {
        isActive: false,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error deleting budget:', error);
      throw error;
    }
  },

  /**
   * Get budget period dates
   */
  getBudgetPeriodDates(period) {
    const now = new Date();
    let start, end;

    switch (period) {
      case 'daily':
        start = startOfDay(now);
        end = endOfDay(now);
        break;
      case 'weekly':
        start = startOfWeek(now);
        end = endOfWeek(now);
        break;
      case 'monthly':
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      case 'yearly':
        start = startOfYear(now);
        end = endOfYear(now);
        break;
      default:
        start = startOfMonth(now);
        end = endOfMonth(now);
    }

    return { start, end };
  },

  /**
   * Calculate spent amount for a budget
   */
  async calculateSpentAmount(userId, categoryName, period, workspaceId = null) {
    try {
      const { start, end } = this.getBudgetPeriodDates(period);

      // Query expenses for this category in the period
      const expensesRef = collection(db, 'expenses');
      const q = query(
        expensesRef,
        where(workspaceId ? 'workspaceId' : 'userId', '==', workspaceId || userId),
        where('category', '==', categoryName),
        where('type', '==', 'expense'),
        where('date', '>=', Timestamp.fromDate(start)),
        where('date', '<=', Timestamp.fromDate(end))
      );

      const snapshot = await getDocs(q);
      let total = 0;
      snapshot.forEach((doc) => {
        total += doc.data().amount;
      });

      return total;
    } catch (error) {
      console.error('Error calculating spent amount:', error);
      return 0;
    }
  },

  /**
   * Calculate budget progress and alerts
   */
  async getBudgetProgress(budget, userId) {
    try {
      const spent = await this.calculateSpentAmount(
        userId,
        budget.categoryName,
        budget.period,
        budget.workspaceId
      );

      const percentage = (spent / budget.amount) * 100;
      const remaining = budget.amount - spent;
      const isExceeded = spent > budget.amount;
      const isWarning = percentage >= budget.alertThreshold;

      // Calculate daily burn rate and projection
      const { start, end } = this.getBudgetPeriodDates(budget.period);
      const daysInPeriod = differenceInDays(end, start) + 1;
      const daysElapsed = differenceInDays(new Date(), start) + 1;
      const daysRemaining = differenceInDays(end, new Date());

      const dailyBurnRate = spent / daysElapsed;
      const projectedTotal = dailyBurnRate * daysInPeriod;
      const willExceed = projectedTotal > budget.amount;

      let daysUntilExceeded = null;
      if (willExceed && dailyBurnRate > 0) {
        const amountUntilExceeded = budget.amount - spent;
        daysUntilExceeded = Math.ceil(amountUntilExceeded / dailyBurnRate);
      }

      return {
        spent,
        percentage: Math.min(percentage, 100),
        remaining,
        isExceeded,
        isWarning,
        dailyBurnRate,
        projectedTotal,
        willExceed,
        daysUntilExceeded,
        daysRemaining,
        daysElapsed,
        daysInPeriod
      };
    } catch (error) {
      console.error('Error getting budget progress:', error);
      return {
        spent: 0,
        percentage: 0,
        remaining: budget.amount,
        isExceeded: false,
        isWarning: false,
        dailyBurnRate: 0,
        projectedTotal: 0,
        willExceed: false,
        daysUntilExceeded: null,
        daysRemaining: 0,
        daysElapsed: 0,
        daysInPeriod: 0
      };
    }
  }
};
