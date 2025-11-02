import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  updateDoc,
  doc,
  Timestamp,
  getDocs
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Notifications Service
 * Manages in-app and push notifications
 */

export const notificationsService = {
  /**
   * Create a new notification
   */
  async createNotification(userId, notificationData) {
    try {
      const docRef = await addDoc(collection(db, 'notifications'), {
        userId,
        title: notificationData.title,
        message: notificationData.message,
        type: notificationData.type || 'info', // info, warning, success, error
        category: notificationData.category || 'general', // budget, goal, achievement, reminder
        relatedId: notificationData.relatedId || null,
        actionUrl: notificationData.actionUrl || null,
        read: false,
        createdAt: Timestamp.now()
      });

      // If user has notification permission, send push notification
      if (Notification.permission === 'granted') {
        this.sendPushNotification(
          notificationData.title,
          notificationData.message,
          notificationData.actionUrl
        );
      }

      return { id: docRef.id, ...notificationData };
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  /**
   * Request notification permission
   */
  async requestPermission() {
    try {
      if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return false;
      }

      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  },

  /**
   * Send push notification
   */
  sendPushNotification(title, body, actionUrl = null) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    try {
      const options = {
        body,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [200, 100, 200],
        data: {
          url: actionUrl || '/',
          dateOfArrival: Date.now()
        },
        actions: actionUrl ? [
          {
            action: 'view',
            title: 'Ver detalles'
          },
          {
            action: 'close',
            title: 'Cerrar'
          }
        ] : []
      };

      // Use service worker if available
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, options);
        });
      } else {
        // Fallback to basic notification
        new Notification(title, options);
      }
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  },

  /**
   * Subscribe to user notifications
   */
  subscribeToNotifications(userId, callback) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return onSnapshot(q, (snapshot) => {
      const notifications = [];
      snapshot.forEach((doc) => {
        notifications.push({ id: doc.id, ...doc.data() });
      });
      callback(notifications);
    });
  },

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const notificationRef = doc(db, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        read: true,
        readAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('read', '==', false)
      );

      const snapshot = await getDocs(q);
      const promises = [];

      snapshot.forEach((document) => {
        const notificationRef = doc(db, 'notifications', document.id);
        promises.push(
          updateDoc(notificationRef, {
            read: true,
            readAt: Timestamp.now()
          })
        );
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Error marking all as read:', error);
      throw error;
    }
  },

  /**
   * Get unread count
   */
  async getUnreadCount(userId) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        where('read', '==', false)
      );

      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  },

  // Notification triggers

  /**
   * Notify when budget is approaching limit
   */
  async notifyBudgetWarning(userId, budgetName, percentage, remaining) {
    return this.createNotification(userId, {
      title: '⚠️ Alerta de Presupuesto',
      message: `Has gastado el ${percentage}% de tu presupuesto "${budgetName}". Quedan $${remaining.toFixed(2)}`,
      type: 'warning',
      category: 'budget',
      actionUrl: '/budgets'
    });
  },

  /**
   * Notify when budget is exceeded
   */
  async notifyBudgetExceeded(userId, budgetName, amount) {
    return this.createNotification(userId, {
      title: '🚨 Presupuesto Excedido',
      message: `Has excedido tu presupuesto "${budgetName}" por $${amount.toFixed(2)}`,
      type: 'error',
      category: 'budget',
      actionUrl: '/budgets'
    });
  },

  /**
   * Notify when goal is achieved
   */
  async notifyGoalAchieved(userId, goalName) {
    return this.createNotification(userId, {
      title: '🎉 ¡Meta Alcanzada!',
      message: `¡Felicidades! Has alcanzado tu meta "${goalName}"`,
      type: 'success',
      category: 'goal',
      actionUrl: '/goals'
    });
  },

  /**
   * Notify about goal progress milestone
   */
  async notifyGoalMilestone(userId, goalName, percentage) {
    return this.createNotification(userId, {
      title: '🎯 Progreso de Meta',
      message: `Has alcanzado el ${percentage}% de tu meta "${goalName}"`,
      type: 'info',
      category: 'goal',
      actionUrl: '/goals'
    });
  },

  /**
   * Notify about new achievement unlocked
   */
  async notifyAchievementUnlocked(userId, achievementName, xpEarned) {
    return this.createNotification(userId, {
      title: '🏆 Nuevo Logro Desbloqueado',
      message: `Has desbloqueado "${achievementName}" y ganado ${xpEarned} XP`,
      type: 'success',
      category: 'achievement',
      actionUrl: '/achievements'
    });
  },

  /**
   * Notify about recurring payment reminder
   */
  async notifyRecurringPayment(userId, description, amount, dueDate) {
    return this.createNotification(userId, {
      title: '💳 Recordatorio de Pago',
      message: `${description} - $${amount.toFixed(2)} vence el ${dueDate}`,
      type: 'info',
      category: 'reminder',
      actionUrl: '/expenses'
    });
  },

  /**
   * Notify about unusual spending pattern
   */
  async notifyUnusualSpending(userId, category, amount, average) {
    return this.createNotification(userId, {
      title: '📊 Gasto Inusual Detectado',
      message: `Has gastado $${amount.toFixed(2)} en ${category}, ${Math.round((amount / average - 1) * 100)}% más que tu promedio`,
      type: 'warning',
      category: 'budget',
      actionUrl: '/dashboard'
    });
  }
};
