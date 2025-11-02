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
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from './firebase';

export const workspacesService = {
  /**
   * Create new workspace
   */
  async createWorkspace(userId, workspaceData) {
    try {
      const docRef = await addDoc(collection(db, 'workspaces'), {
        name: workspaceData.name,
        description: workspaceData.description || '',
        createdBy: userId,
        createdAt: Timestamp.now(),
        members: [userId], // Array of userIds for Firestore rules
        memberDetails: {
          [userId]: {
            email: workspaceData.creatorEmail,
            role: 'admin',
            joinedAt: Timestamp.now()
          }
        },
        settings: {
          currency: workspaceData.currency || 'MXN',
          splitMethod: workspaceData.splitMethod || 'equal'
        }
      });

      return { id: docRef.id, ...workspaceData };
    } catch (error) {
      console.error('Error creating workspace:', error);
      throw error;
    }
  },

  /**
   * Subscribe to user's workspaces in real-time
   */
  subscribeToWorkspaces(userId, callback) {
    // Now we can use array-contains since members is an array of strings
    const q = query(
      collection(db, 'workspaces'),
      where('members', 'array-contains', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const workspaces = [];
      snapshot.forEach((doc) => {
        workspaces.push({ id: doc.id, ...doc.data() });
      });
      callback(workspaces);
    });
  },

  /**
   * Get workspace by ID
   */
  async getWorkspace(workspaceId) {
    try {
      const workspaceRef = doc(db, 'workspaces', workspaceId);
      const workspaceDoc = await getDoc(workspaceRef);

      if (workspaceDoc.exists()) {
        return { id: workspaceDoc.id, ...workspaceDoc.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting workspace:', error);
      throw error;
    }
  },

  /**
   * Update workspace
   */
  async updateWorkspace(workspaceId, updates) {
    try {
      const workspaceRef = doc(db, 'workspaces', workspaceId);
      await updateDoc(workspaceRef, {
        ...updates,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating workspace:', error);
      throw error;
    }
  },

  /**
   * Delete workspace
   */
  async deleteWorkspace(workspaceId) {
    try {
      await deleteDoc(doc(db, 'workspaces', workspaceId));
    } catch (error) {
      console.error('Error deleting workspace:', error);
      throw error;
    }
  },

  /**
   * Invite member to workspace
   */
  async inviteMember(workspaceId, memberEmail, invitedBy, memberUserId) {
    try {
      // In a real app, you would:
      // 1. Check if user exists in the system
      // 2. Send email notification
      // 3. Create pending invitation
      // For now, we'll just add them directly if they exist

      const workspaceRef = doc(db, 'workspaces', workspaceId);

      // Add userId to members array
      await updateDoc(workspaceRef, {
        members: arrayUnion(memberUserId),
        [`memberDetails.${memberUserId}`]: {
          email: memberEmail,
          role: 'member',
          joinedAt: Timestamp.now()
        }
      });

      return {
        userId: memberUserId,
        email: memberEmail,
        role: 'member'
      };
    } catch (error) {
      console.error('Error inviting member:', error);
      throw error;
    }
  },

  /**
   * Remove member from workspace
   */
  async removeMember(workspaceId, userId) {
    try {
      const workspaceRef = doc(db, 'workspaces', workspaceId);

      // Remove userId from members array
      await updateDoc(workspaceRef, {
        members: arrayRemove(userId),
        [`memberDetails.${userId}`]: null // Remove member details
      });
    } catch (error) {
      console.error('Error removing member:', error);
      throw error;
    }
  },

  /**
   * Leave workspace
   */
  async leaveWorkspace(workspaceId, userId) {
    try {
      await this.removeMember(workspaceId, userId);
    } catch (error) {
      console.error('Error leaving workspace:', error);
      throw error;
    }
  },

  /**
   * Get workspace expenses
   */
  subscribeToWorkspaceExpenses(workspaceId, callback) {
    const q = query(
      collection(db, 'expenses'),
      where('workspaceId', '==', workspaceId),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const expenses = [];
      snapshot.forEach((doc) => {
        expenses.push({ id: doc.id, ...doc.data() });
      });
      callback(expenses);
    });
  }
};
