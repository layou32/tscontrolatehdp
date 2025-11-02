import { useState, useEffect, useCallback } from 'react';
import { offlineService } from '../services/offline.service';
import { expensesService } from '../services/expenses.service';
import { budgetsService } from '../services/budgets.service';
import { goalsService } from '../services/goals.service';

/**
 * Hook to detect online/offline status and manage sync
 */
export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);

  // Update online status
  const updateOnlineStatus = useCallback(() => {
    const online = navigator.onLine;
    setIsOnline(online);

    // If back online, trigger sync
    if (online && !isSyncing) {
      syncPendingOperations();
    }
  }, [isSyncing]);

  // Update pending count
  const updatePendingCount = useCallback(async () => {
    try {
      const count = await offlineService.getPendingCount();
      setPendingCount(count);
    } catch (error) {
      console.error('Error updating pending count:', error);
    }
  }, []);

  // Sync pending operations
  const syncPendingOperations = useCallback(async () => {
    if (!navigator.onLine || isSyncing) return;

    setIsSyncing(true);
    setSyncError(null);

    try {
      const pendingOps = await offlineService.getPendingOperations();
      console.log('Syncing', pendingOps.length, 'pending operations');

      for (const operation of pendingOps) {
        try {
          await executePendingOperation(operation);
          await offlineService.deleteOperation(operation.id);
        } catch (error) {
          console.error('Error syncing operation:', operation, error);

          // Increment retry count
          const retryCount = await offlineService.incrementRetryCount(operation.id);

          // If failed too many times, mark as failed
          if (retryCount >= 3) {
            await offlineService.updateOperationStatus(operation.id, 'failed');
            setSyncError(`No se pudo sincronizar ${operation.type}`);
          }
        }
      }

      await updatePendingCount();
    } catch (error) {
      console.error('Error syncing pending operations:', error);
      setSyncError('Error al sincronizar datos');
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing]);

  // Execute a pending operation
  const executePendingOperation = async (operation) => {
    const { type, data } = operation;

    switch (type) {
      case 'addExpense':
        await expensesService.addExpense(data.userId, data.workspaceId, data.expenseData);
        break;

      case 'updateExpense':
        await expensesService.updateExpense(data.expenseId, data.updates);
        break;

      case 'deleteExpense':
        await expensesService.deleteExpense(data.expenseId);
        break;

      case 'addBudget':
        await budgetsService.addBudget(data.userId, data.workspaceId, data.budgetData);
        break;

      case 'updateBudget':
        await budgetsService.updateBudget(data.budgetId, data.updates);
        break;

      case 'deleteBudget':
        await budgetsService.deleteBudget(data.budgetId);
        break;

      case 'addGoal':
        await goalsService.createGoal(data.userId, data.goalData);
        break;

      case 'updateGoal':
        await goalsService.updateGoal(data.goalId, data.updates);
        break;

      case 'contributeToGoal':
        await goalsService.contributeToGoal(data.goalId, data.amount);
        break;

      case 'deleteGoal':
        await goalsService.deleteGoal(data.goalId);
        break;

      default:
        console.warn('Unknown operation type:', type);
    }
  };

  // Add operation to queue when offline
  const queueOperation = useCallback(async (type, data) => {
    try {
      await offlineService.addPendingOperation({ type, data });
      await updatePendingCount();
      return true;
    } catch (error) {
      console.error('Error queuing operation:', error);
      return false;
    }
  }, [updatePendingCount]);

  // Manual sync trigger
  const triggerSync = useCallback(() => {
    if (navigator.onLine && !isSyncing) {
      syncPendingOperations();
    }
  }, [isSyncing, syncPendingOperations]);

  // Setup event listeners
  useEffect(() => {
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Initial count
    updatePendingCount();

    // Cleanup
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [updateOnlineStatus, updatePendingCount]);

  // Periodic sync check (every 30 seconds when online)
  useEffect(() => {
    if (!isOnline) return;

    const interval = setInterval(() => {
      if (pendingCount > 0 && !isSyncing) {
        syncPendingOperations();
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [isOnline, pendingCount, isSyncing, syncPendingOperations]);

  return {
    isOnline,
    pendingCount,
    isSyncing,
    syncError,
    queueOperation,
    triggerSync,
    updatePendingCount
  };
}
