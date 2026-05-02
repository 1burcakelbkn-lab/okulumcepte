import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Colors, Spacing, BorderRadius } from '../../constants/Theme';
import { Ionicons } from '@expo/vector-icons';
import { userService } from '../../services/userService';
import { useRouter } from 'expo-router';

type TabType = 'staff' | 'classes' | 'branches';

export default function AdminScreen() {
  const [activeTab, setActiveTab] = useState<TabType>('staff');
  const [data, setData] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  
  // Form states
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [code, setCode] = useState('');
  const [role, setRole] = useState<'teacher' | 'manager'>('teacher');
  const [newItemName, setNewItemName] = useState('');

  const router = useRouter();

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = () => {
    if (activeTab === 'staff') setData(userService.getTeachers());
    else if (activeTab === 'classes') setData(userService.getClasses().map((name, index) => ({ id: index.toString(), name })));
    else if (activeTab === 'branches') setData(userService.getBranches().map((name, index) => ({ id: index.toString(), name })));
  };

  const handleAdd = () => {
    if (activeTab === 'staff') {
      if (!name || !branch || !code) { alert('Tüm alanları doldurun!'); return; }
      userService.addTeacher({ name, branch, code, role });
      setName(''); setBranch(''); setCode(''); setRole('teacher');
    } else {
      if (!newItemName) { alert('İsim girin!'); return; }
      if (activeTab === 'classes') userService.addClass(newItemName);
      else userService.addBranch(newItemName);
      setNewItemName('');
    }
    setModalVisible(false);
    loadData();
  };

  const handleDelete = (id: string, name?: string) => {
    if (activeTab === 'staff') userService.deleteTeacher(id);
    else if (activeTab === 'classes') userService.deleteClass(name!);
    else if (activeTab === 'branches') userService.deleteBranch(name!);
    loadData();
  };

  const renderStaffItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardInfo}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          {item.role === 'manager' && (
            <View style={styles.managerBadge}><Text style={styles.managerBadgeText}>İdareci</Text></View>
          )}
        </View>
        <Text style={styles.cardSubtitle}>{item.branch}</Text>
        <View style={styles.codeBadge}><Text style={styles.codeText}>Kod: {item.code}</Text></View>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id)}><Ionicons name="trash-outline" size={20} color="#FF4444" /></TouchableOpacity>
    </View>
  );

  const renderSimpleItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <TouchableOpacity onPress={() => handleDelete(item.id, item.name)}><Ionicons name="trash-outline" size={20} color="#FF4444" /></TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Sistem Yönetimi</Text>
          <Text style={styles.roleText}>Okul Paneli</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={() => router.replace('/(auth)/login')}>
          <Ionicons name="log-out-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabBar}>
        {(['staff', 'classes', 'branches'] as TabType[]).map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tabItem, activeTab === tab && styles.tabItemActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'staff' ? 'Personel' : (tab === 'classes' ? 'Sınıflar' : 'Branşlar')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={activeTab === 'staff' ? renderStaffItem : renderSimpleItem}
        ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>Henüz kayıt yok.</Text></View>}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={30} color={Colors.background} />
      </TouchableOpacity>

      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {activeTab === 'staff' ? 'Personel Ekle' : (activeTab === 'classes' ? 'Sınıf Ekle' : 'Branş Ekle')}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}><Ionicons name="close" size={24} color={Colors.text} /></TouchableOpacity>
            </View>

            {activeTab === 'staff' ? (
              <View>
                <View style={styles.roleSelectorModal}>
                  <TouchableOpacity style={[styles.roleBtn, role === 'teacher' && styles.roleBtnActive]} onPress={() => setRole('teacher')}>
                    <Text style={[styles.roleBtnText, role === 'teacher' && styles.roleBtnTextActive]}>Öğretmen</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.roleBtn, role === 'manager' && styles.roleBtnActive]} onPress={() => setRole('manager')}>
                    <Text style={[styles.roleBtnText, role === 'manager' && styles.roleBtnTextActive]}>İdareci</Text>
                  </TouchableOpacity>
                </View>
                <TextInput style={styles.input} placeholder="Ad Soyad" placeholderTextColor={Colors.textDim} value={name} onChangeText={setName} />
                
                <Text style={styles.label}>Branş Seçin</Text>
                <View style={styles.comboboxContainer}>
                  <ScrollView style={styles.comboboxScroll} nestedScrollEnabled={true}>
                    {userService.getBranches().map((b) => (
                      <TouchableOpacity 
                        key={b} 
                        style={[styles.comboboxItem, branch === b && styles.comboboxItemActive]}
                        onPress={() => setBranch(b)}
                      >
                        <Text style={[styles.comboboxText, branch === b && styles.comboboxTextActive]}>{b}</Text>
                        {branch === b && <Ionicons name="checkmark" size={18} color={Colors.background} />}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <TextInput style={styles.input} placeholder="Giriş Kodu" placeholderTextColor={Colors.textDim} value={code} onChangeText={setCode} />
              </View>
            ) : (
              <TextInput 
                style={styles.input} 
                placeholder={activeTab === 'classes' ? "Sınıf Adı (Örn: 9-A)" : "Branş Adı (Örn: Matematik)"} 
                placeholderTextColor={Colors.textDim} 
                value={newItemName} 
                onChangeText={setNewItemName} 
              />
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleAdd}>
              <Text style={styles.saveButtonText}>Kaydet</Text>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, paddingTop: Spacing.xl },
  welcome: { fontSize: 14, color: Colors.textDim },
  roleText: { fontSize: 24, fontWeight: 'bold', color: Colors.text },
  logoutButton: { width: 45, height: 45, borderRadius: 23, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  tabBar: { flexDirection: 'row', paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  tabItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabItemActive: { borderBottomColor: Colors.primary },
  tabText: { color: Colors.textDim, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  listContent: { padding: Spacing.md },
  card: { backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: Colors.border },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.text },
  cardSubtitle: { fontSize: 14, color: Colors.primary, marginTop: 2 },
  managerBadge: { backgroundColor: '#FFD700', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, marginLeft: 8 },
  managerBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#000' },
  codeBadge: { backgroundColor: Colors.background, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginTop: 6, borderWidth: 1, borderColor: Colors.border },
  codeText: { fontSize: 12, color: Colors.textDim, fontWeight: '600' },
  fab: { position: 'absolute', right: Spacing.lg, bottom: Spacing.lg, width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text },
  roleSelectorModal: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: BorderRadius.md, padding: 4, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  roleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: BorderRadius.sm },
  roleBtnActive: { backgroundColor: Colors.primary },
  roleBtnText: { color: Colors.textDim, fontWeight: '600' },
  roleBtnTextActive: { color: Colors.background },
  input: { backgroundColor: Colors.background, height: 55, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, color: Colors.text, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  label: { color: Colors.text, fontSize: 14, fontWeight: '600', marginBottom: 8 },
  comboboxContainer: {
    maxHeight: 150,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  comboboxScroll: {
    width: '100%',
  },
  comboboxItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  comboboxItemActive: {
    backgroundColor: Colors.primary,
  },
  comboboxText: {
    color: Colors.textDim,
    fontSize: 14,
    fontWeight: '500',
  },
  comboboxTextActive: {
    color: Colors.background,
    fontWeight: 'bold',
  },
  saveButton: { backgroundColor: Colors.primary, height: 55, borderRadius: BorderRadius.md, justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: Colors.background, fontSize: 18, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: Colors.textDim }
});
