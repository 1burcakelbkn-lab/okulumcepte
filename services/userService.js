import { db } from './firebase';
import {
  collection, addDoc, getDocs, deleteDoc, doc, setDoc, getDoc, updateDoc
} from 'firebase/firestore';

// =====================
// ÖĞRETMENLER
// =====================
export const userService = {

  getTeachers: async () => {
    try {
      const snapshot = await getDocs(collection(db, 'teachers'));
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (e) {
      console.error('getTeachers:', e);
      return [];
    }
  },

  addTeacher: async (teacherData) => {
    try {
      const docRef = await addDoc(collection(db, 'teachers'), teacherData);
      return { id: docRef.id, ...teacherData };
    } catch (e) {
      console.error('addTeacher:', e);
      throw e;
    }
  },

  deleteTeacher: async (id) => {
    try {
      await deleteDoc(doc(db, 'teachers', id));
    } catch (e) {
      console.error('deleteTeacher:', e);
      throw e;
    }
  },

  validateTeacherCode: async (code) => {
    try {
      const snapshot = await getDocs(collection(db, 'teachers'));
      const teachers = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      return teachers.find(t => t.code === code) || null;
    } catch (e) {
      console.error('validateTeacherCode:', e);
      return null;
    }
  },

  // =====================
  // SINIFLAR
  // =====================
  getClasses: async () => {
    try {
      const docSnap = await getDoc(doc(db, 'config', 'classes'));
      if (docSnap.exists()) return docSnap.data().list || [];
      return [];
    } catch (e) {
      console.error('getClasses:', e);
      return [];
    }
  },

  addClass: async (name) => {
    try {
      const docRef = doc(db, 'config', 'classes');
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data().list || [] : [];
      if (!current.includes(name)) {
        await setDoc(docRef, { list: [...current, name] });
      }
    } catch (e) {
      console.error('addClass:', e);
      throw e;
    }
  },

  deleteClass: async (name) => {
    try {
      const docRef = doc(db, 'config', 'classes');
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data().list || [] : [];
      await setDoc(docRef, { list: current.filter(c => c !== name) });
    } catch (e) {
      console.error('deleteClass:', e);
      throw e;
    }
  },

  // =====================
  // BRANŞLAR
  // =====================
  getBranches: async () => {
    try {
      const docSnap = await getDoc(doc(db, 'config', 'branches'));
      if (docSnap.exists()) return docSnap.data().list || [];
      return [];
    } catch (e) {
      console.error('getBranches:', e);
      return [];
    }
  },

  addBranch: async (name) => {
    try {
      const docRef = doc(db, 'config', 'branches');
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data().list || [] : [];
      if (!current.includes(name)) {
        await setDoc(docRef, { list: [...current, name] });
      }
    } catch (e) {
      console.error('addBranch:', e);
      throw e;
    }
  },

  deleteBranch: async (name) => {
    try {
      const docRef = doc(db, 'config', 'branches');
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data().list || [] : [];
      await setDoc(docRef, { list: current.filter(b => b !== name) });
    } catch (e) {
      console.error('deleteBranch:', e);
      throw e;
    }
  },

  // =====================
  // ADMİN
  // =====================
  validateAdmin: async (password) => {
    try {
      const docSnap = await getDoc(doc(db, 'config', 'admin'));
      if (docSnap.exists()) {
        return docSnap.data().password === password;
      }
      // İlk kez çalışıyorsa, varsayılan şifreyi oluştur
      await setDoc(doc(db, 'config', 'admin'), { password: 'admin123' });
      return password === 'admin123';
    } catch (e) {
      console.error('validateAdmin:', e);
      return false;
    }
  },

  // Admin şifresini değiştir
  changeAdminPassword: async (currentPassword, newPassword) => {
    try {
      const isValid = await userService.validateAdmin(currentPassword);
      if (!isValid) return { success: false, error: 'Mevcut şifre hatalı!' };
      await setDoc(doc(db, 'config', 'admin'), { password: newPassword });
      return { success: true };
    } catch (e) {
      console.error('changeAdminPassword:', e);
      return { success: false, error: 'Bağlantı hatası!' };
    }
  },

  // İnternet bağlantısı kontrol
  checkConnection: async () => {
    try {
      const docSnap = await getDoc(doc(db, 'config', 'admin'));
      return true; // Firestore'a ulaşabiliyorsa bağlantı var
    } catch (e) {
      return false;
    }
  }
};
