import { db } from './firebase';
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, query, orderBy, where, writeBatch, arrayUnion
} from 'firebase/firestore';

const MESSAGES_COLLECTION = 'messages';

export const messageService = {

  // GET MESSAGES (sınıf veya yazar filtresiyle)
  getMessages: async (filterClass, authorFilter) => {
    try {
      const q = query(collection(db, MESSAGES_COLLECTION), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      let messages = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      if (authorFilter) {
        return messages.filter(m => m.author === authorFilter);
      }

      if (filterClass) {
        const upperFilter = filterClass.toUpperCase();
        return messages.filter(m =>
          m.isGeneral ||
          (m.targetClasses && m.targetClasses.some(c => c.toUpperCase() === upperFilter)) ||
          (m.targetClass && m.targetClass.toUpperCase() === upperFilter)
        );
      }

      return messages;
    } catch (error) {
      console.error('getMessages error:', error);
      return [];
    }
  },

  // MARK AS READ (arrayUnion ile tekrar yazmaz)
  markAsRead: async (messageId, userId) => {
    try {
      const docRef = doc(db, MESSAGES_COLLECTION, messageId);
      await updateDoc(docRef, {
        readBy: arrayUnion(userId)
      });
    } catch (error) {
      console.error('markAsRead error:', error);
    }
  },

  // GET UNREAD COUNT
  getUnreadCount: async (studentClass, userId) => {
    const messages = await messageService.getMessages(studentClass);
    return messages.filter(m => !m.readBy?.includes(userId)).length;
  },

  // CREATE MESSAGE
  createMessage: async (messageData) => {
    try {
      const docRef = await addDoc(collection(db, MESSAGES_COLLECTION), {
        ...messageData,
        readBy: [],
        timestamp: Date.now()
      });
      return docRef.id;
    } catch (error) {
      console.error('createMessage error:', error);
      throw error;
    }
  },

  // UPDATE MESSAGE
  updateMessage: async (id, updatedData) => {
    try {
      const docRef = doc(db, MESSAGES_COLLECTION, id);
      await updateDoc(docRef, updatedData);
    } catch (error) {
      console.error('updateMessage error:', error);
      throw error;
    }
  },

  // DELETE SINGLE MESSAGE
  deleteMessage: async (id) => {
    try {
      await deleteDoc(doc(db, MESSAGES_COLLECTION, id));
    } catch (error) {
      console.error('deleteMessage error:', error);
      throw error;
    }
  },

  // DELETE ALL MESSAGES (batch ile)
  deleteAllMessages: async () => {
    try {
      const snapshot = await getDocs(collection(db, MESSAGES_COLLECTION));
      const batch = writeBatch(db);
      snapshot.docs.forEach(d => batch.delete(d.ref));
      await batch.commit();
    } catch (error) {
      console.error('deleteAllMessages error:', error);
      throw error;
    }
  },

  // DELETE MESSAGES BY CLASS (batch ile)
  deleteMessagesByClass: async (className) => {
    try {
      const snapshot = await getDocs(collection(db, MESSAGES_COLLECTION));
      const batch = writeBatch(db);
      const upper = className.toUpperCase();
      snapshot.docs.forEach(d => {
        const data = d.data();
        const inTargetClasses = data.targetClasses?.some(c => c.toUpperCase() === upper);
        const inTargetClass = data.targetClass?.toUpperCase() === upper;
        if (inTargetClasses || inTargetClass) {
          batch.delete(d.ref);
        }
      });
      await batch.commit();
    } catch (error) {
      console.error('deleteMessagesByClass error:', error);
      throw error;
    }
  }
};
