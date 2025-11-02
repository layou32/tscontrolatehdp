import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  arrayUnion
} from 'firebase/firestore';
import { db } from './firebase';

export const goalsService = {
  /**
   * Add new savings goal
   */
  async addGoal(userId, goalData) {
    try {
      const docRef = await addDoc(collection(db, 'savings_goals'), {
        userId,
        name: goalData.name,
        description: goalData.description || '',
        targetAmount: parseFloat(goalData.targetAmount),
        currentAmount: 0,
        deadline: goalData.deadline ? Timestamp.fromDate(new Date(goalData.deadline)) : null,
        imageURL: goalData.imageURL || null,
        isCompleted: false,
        completedAt: null,
        contributions: [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });

      return { id: docRef.id, ...goalData };
    } catch (error) {
      console.error('Error adding goal:', error);
      throw error;
    }
  },

  /**
   * Subscribe to goals in real-time
   */
  subscribeToGoals(userId, callback) {
    const q = query(
      collection(db, 'savings_goals'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const goals = [];
      snapshot.forEach((doc) => {
        goals.push({ id: doc.id, ...doc.data() });
      });
      callback(goals);
    });
  },

  /**
   * Update goal
   */
  async updateGoal(goalId, updates) {
    try {
      const goalRef = doc(db, 'savings_goals', goalId);
      await updateDoc(goalRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating goal:', error);
      throw error;
    }
  },

  /**
   * Delete goal
   */
  async deleteGoal(goalId) {
    try {
      await deleteDoc(doc(db, 'savings_goals', goalId));
    } catch (error) {
      console.error('Error deleting goal:', error);
      throw error;
    }
  },

  /**
   * Add contribution to goal
   */
  async addContribution(goalId, amount, note = '') {
    try {
      const goalRef = doc(db, 'savings_goals', goalId);

      const contribution = {
        amount: parseFloat(amount),
        date: Timestamp.now(),
        note: note
      };

      // Get current goal data to update currentAmount
      const goalDoc = await getDoc(goalRef);
      if (!goalDoc.exists()) {
        throw new Error('Goal not found');
      }

      const currentData = goalDoc.data();
      const newCurrentAmount = (currentData.currentAmount || 0) + parseFloat(amount);
      const isCompleted = newCurrentAmount >= currentData.targetAmount;

      await updateDoc(goalRef, {
        currentAmount: newCurrentAmount,
        contributions: arrayUnion(contribution),
        isCompleted: isCompleted,
        completedAt: isCompleted && !currentData.isCompleted ? Timestamp.now() : currentData.completedAt,
        updatedAt: Timestamp.now()
      });

      return {
        newCurrentAmount,
        isCompleted
      };
    } catch (error) {
      console.error('Error adding contribution:', error);
      throw error;
    }
  },

  /**
   * Calculate goal progress
   */
  calculateProgress(goal) {
    const currentAmount = goal.currentAmount || 0;
    const targetAmount = goal.targetAmount || 0;

    const percentage = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
    const remaining = targetAmount - currentAmount;
    const isCompleted = goal.isCompleted || currentAmount >= targetAmount;

    // Calculate days to deadline
    let daysToDeadline = null;
    if (goal.deadline) {
      const deadlineDate = goal.deadline.toDate ? goal.deadline.toDate() : new Date(goal.deadline);
      const today = new Date();
      const timeDiff = deadlineDate.getTime() - today.getTime();
      daysToDeadline = Math.ceil(timeDiff / (1000 * 3600 * 24));
    }

    // Calculate suggested contribution
    let suggestedContribution = null;
    if (daysToDeadline && daysToDeadline > 0 && !isCompleted) {
      suggestedContribution = remaining / daysToDeadline;
    }

    return {
      currentAmount,
      targetAmount,
      percentage: Math.min(percentage, 100),
      remaining,
      isCompleted,
      daysToDeadline,
      suggestedContribution
    };
  },

  /**
   * Mark goal as completed
   */
  async completeGoal(goalId) {
    try {
      const goalRef = doc(db, 'savings_goals', goalId);
      await updateDoc(goalRef, {
        isCompleted: true,
        completedAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error completing goal:', error);
      throw error;
    }
  }
};
