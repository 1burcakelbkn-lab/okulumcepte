// Bu servis öğretmenlerin ve adminlerin verilerini yönetir
// Şimdilik mock veri kullanıyoruz, Firebase entegrasyonunda Firestore'a dönecek

let teachers = [
  { id: '1', name: 'Ahmet Yılmaz', branch: 'Matematik', code: 'mat101', role: 'teacher' },
  { id: '2', name: 'Ayşe Demir', branch: 'İdareci', code: 'idare1', role: 'manager' }
];

let classes = ['9-A', '10-B', '11-C', '12-D'];
let branches = ['Matematik', 'Türkçe', 'Fizik', 'Kimya', 'Biyoloji', 'İdareci'];

const ADMIN_PASSWORD = 'admin'; // Admin paneli şifresi

export const userService = {
  // Branşları yönet
  getBranches: () => [...branches],
  addBranch: (name) => {
    if (!branches.includes(name)) branches.push(name);
  },
  deleteBranch: (name) => {
    branches = branches.filter(b => b !== name);
  },

  // Sınıfları yönet
  getClasses: () => [...classes],
  addClass: (name) => {
    if (!classes.includes(name)) classes.push(name);
  },
  deleteClass: (name) => {
    classes = classes.filter(c => c !== name);
  },

  // Öğretmenleri getir
  getTeachers: () => {
    return [...teachers];
  },

  // Yeni öğretmen ekle
  addTeacher: (teacherData) => {
    const newTeacher = {
      id: Date.now().toString(),
      ...teacherData
    };
    teachers.push(newTeacher);
    return newTeacher;
  },

  // Öğretmen sil
  deleteTeacher: (id) => {
    teachers = teachers.filter(t => t.id !== id);
  },

  // Öğretmen kodunu doğrula (Giriş için)
  validateTeacherCode: (code) => {
    return teachers.find(t => t.code === code);
  },

  // Admin şifresini doğrula
  validateAdmin: (password) => {
    return password === ADMIN_PASSWORD;
  }
};
