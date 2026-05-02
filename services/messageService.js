import { db } from './firebase';
// import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

// Mock Data for initial testing
let mockMessages = [
  {
    id: '1',
    title: 'Matematik Ödevi',
    content: 'Sayfa 45-50 arası çözülecek.',
    type: 'Ödev',
    author: 'Ahmet Yılmaz',
    timestamp: new Date().getTime(),
  },
  {
    id: '2',
    title: 'Bilim Fuarı Duyurusu',
    content: 'Proje başvuruları Cuma gününe kadar tamamlanmalıdır.',
    type: 'Duyuru',
    author: 'Ayşe Demir',
    timestamp: new Date().getTime() - 100000,
  }
];

export const messageService = {
  // GET ALL MESSAGES
  getMessages: async (filterClass?: string, authorFilter?: string) => {
    // Real Firebase implementation:
    // const q = query(collection(db, "messages"), orderBy("timestamp", "desc"));
    // const querySnapshot = await getDocs(q);
    // return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const sorted = [...mockMessages].sort((a, b) => b.timestamp - a.timestamp);
    
    // Eğer öğretmen/idareci kendi mesajlarını görmek istiyorsa
    if (authorFilter) {
      return sorted.filter(m => m.author === authorFilter);
    }

    // Öğrenci için sınıf filtresi
    if (filterClass) {
      return sorted.filter(m => 
        m.isGeneral || 
        (m.targetClasses && m.targetClasses.includes(filterClass)) ||
        m.targetClass === filterClass
      );
    }
    
    return sorted;
  },

  // CREATE MESSAGE
  createMessage: async (messageData) => {
    const newMessage = {
      id: Math.random().toString(36).substr(2, 9),
      targetClasses: messageData.targetClasses || [],
      ...messageData,
      timestamp: new Date().getTime()
    };
    mockMessages.push(newMessage);
    return newMessage.id;
  },

  // UPDATE MESSAGE
  updateMessage: async (id, updatedData) => {
    // const docRef = doc(db, "messages", id);
    // await updateDoc(docRef, updatedData);

    const index = mockMessages.findIndex(m => m.id === id);
    if (index !== -1) {
      mockMessages[index] = { ...mockMessages[index], ...updatedData };
    }
  },

  // DELETE MESSAGE
  deleteMessage: async (id) => {
    // await deleteDoc(doc(db, "messages", id));

    mockMessages = mockMessages.filter(m => m.id !== id);
  }
};
