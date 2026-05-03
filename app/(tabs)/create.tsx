import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius } from '../../constants/Theme';
import { messageService } from '../../services/messageService';
import { userService } from '../../services/userService';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../../components/ConfirmModal';
import { notificationService } from '../../services/notificationService';

export default function CreateMessageScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'Duyuru' | 'Ödev' | 'Genel Duyuru'>('Duyuru');
  const [targetClasses, setTargetClasses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [confirmModal, setConfirmModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [errorModal, setErrorModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [classes, setClasses] = useState<string[]>([]);
  const isManager = params.userRole === 'manager';

  useEffect(() => {
    userService.getClasses().then(setClasses);
    userService.getBranches(); // ön yükleme
  }, []);

  useEffect(() => {
    if (params.editMode === 'true') {
      setTitle(params.title as string);
      setContent(params.content as string);
      setType(params.type as 'Duyuru' | 'Ödev' | 'Genel Duyuru');
      setTargetClasses(Array.isArray(params.targetClasses) ? params.targetClasses : [params.targetClass as string]);
    }
  }, [params]);

  const toggleClass = (className: string) => {
    setTargetClasses(prev => 
      prev.includes(className) 
        ? prev.filter(c => c !== className) 
        : [...prev, className]
    );
  };

  const selectGrade = (grade: string) => {
    const gradeClasses = classes.filter(c => c.startsWith(grade));
    setTargetClasses(prev => {
      const allSelected = gradeClasses.every(c => prev.includes(c));
      if (allSelected) {
        return prev.filter(c => !gradeClasses.includes(c));
      } else {
        return Array.from(new Set([...prev, ...gradeClasses]));
      }
    });
  };

  const handleSavePress = () => {
    if (!title || !content || (type !== 'Genel Duyuru' && targetClasses.length === 0)) {
      setErrorModal(true);
      return;
    }
    setConfirmModal(true);
  };

  const handleConfirmed = async () => {
    setConfirmModal(false);
    setLoading(true);
    try {
      const messageData = {
        title,
        content,
        type,
        targetClasses: type === 'Genel Duyuru' ? ['Hepsi'] : targetClasses,
        author: (params.teacherName as string) || (params.author as string) || 'Öğretmen',
        isGeneral: type === 'Genel Duyuru'
      };

      if (params.editMode === 'true') {
        await messageService.updateMessage(params.messageId as string, messageData);
        setSuccessMsg('Mesaj başarıyla güncellendi.');
      } else {
        await messageService.createMessage(messageData);
        
        // Eğer Genel Duyuru ise tüm cihazlara PUSH gönder
        if (type === 'Genel Duyuru') {
          await notificationService.sendPushToAll(title, content);
        }

        setSuccessMsg(type === 'Genel Duyuru'
          ? 'Tüm öğrencilere genel duyuru iletildi.'
          : 'Mesaj başarıyla paylaşıldı.');
      }
      setSuccessModal(true);
    } catch (error) {
      setErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {params.editMode === 'true' ? 'Mesajı Düzenle' : 'Yeni Mesaj'}
          </Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Mesaj Türü</Text>
          <View style={styles.typeSelector}>
            <TouchableOpacity 
              style={[styles.typeButton, type === 'Duyuru' && styles.typeButtonActive]}
              onPress={() => setType('Duyuru')}
            >
              <Text style={[styles.typeText, type === 'Duyuru' && styles.typeTextActive]}>Duyuru</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.typeButton, type === 'Ödev' && styles.typeButtonActive]}
              onPress={() => setType('Ödev')}
            >
              <Text style={[styles.typeText, type === 'Ödev' && styles.typeTextActive]}>Ödev</Text>
            </TouchableOpacity>
            {isManager && (
              <TouchableOpacity 
                style={[styles.typeButton, type === 'Genel Duyuru' && styles.typeButtonActive, { backgroundColor: type === 'Genel Duyuru' ? '#FFD700' : 'transparent' }]}
                onPress={() => setType('Genel Duyuru')}
              >
                <Text style={[styles.typeText, type === 'Genel Duyuru' && { color: '#000' }]}>Genel</Text>
              </TouchableOpacity>
            )}
          </View>

          {type !== 'Genel Duyuru' && (
            <View>
              <Text style={styles.label}>Hedef Sınıflar</Text>
              
              <View style={styles.gradeButtons}>
                {['9', '10', '11', '12'].map((grade) => (
                  <TouchableOpacity 
                    key={grade} 
                    style={[styles.gradeBtn, targetClasses.some(c => c.startsWith(grade)) && styles.gradeBtnActive]}
                    onPress={() => selectGrade(grade)}
                  >
                    <Text style={[styles.gradeBtnText, targetClasses.some(c => c.startsWith(grade)) && styles.gradeBtnTextActive]}>
                      Tüm {grade}'lar
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.classScroll}>
                {classes.map((c) => (
                  <TouchableOpacity 
                    key={c} 
                    style={[styles.classItem, targetClasses.includes(c) && styles.classItemActive]}
                    onPress={() => toggleClass(c)}
                  >
                    <Ionicons 
                      name={targetClasses.includes(c) ? "checkbox" : "square-outline"} 
                      size={18} 
                      color={targetClasses.includes(c) ? Colors.background : Colors.textDim} 
                      style={{ marginRight: 6 }}
                    />
                    <Text style={[styles.classItemText, targetClasses.includes(c) && styles.classItemTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.selectionInfo}>
                {targetClasses.length > 0 ? `${targetClasses.length} sınıf seçildi` : 'Lütfen sınıf seçin'}
              </Text>
            </View>
          )}

          <Text style={styles.label}>Başlık</Text>
          <TextInput
            style={styles.input}
            placeholder="Mesaj başlığını girin..."
            placeholderTextColor={Colors.textDim}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>İçerik</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mesaj içeriğini buraya yazın..."
            placeholderTextColor={Colors.textDim}
            multiline
            numberOfLines={10}
            textAlignVertical="top"
            value={content}
            onChangeText={setContent}
          />

          <TouchableOpacity 
            style={[styles.saveButton, loading && { opacity: 0.7 }]} 
            onPress={handleSavePress}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'İşleniyor...' : (params.editMode === 'true' ? 'Güncelle' : 'Paylaş')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Paylaşım onayı */}
      <ConfirmModal
        visible={confirmModal}
        title={params.editMode === 'true' ? 'Güncelleme Onayı' : 'Paylaşım Onayı'}
        message={params.editMode === 'true'
          ? 'Bu mesajı güncellemek istiyor musunuz?'
          : type === 'Genel Duyuru'
            ? 'Tüm sınıflara genel duyuru gönderilecektir.'
            : `Seçilen sınıflar:\n${targetClasses.join(', ')}\n\nBu sınıflara mesaj paylaşmak istiyor musunuz?`}
        confirmText={params.editMode === 'true' ? 'Güncelle' : 'Paylaş'}
        cancelText="İptal"
        onCancel={() => setConfirmModal(false)}
        onConfirm={handleConfirmed}
      />

      {/* Başarı */}
      <ConfirmModal
        visible={successModal}
        title="Başarılı ✓"
        message={successMsg}
        confirmText="Tamam"
        cancelText=""
        onCancel={() => { setSuccessModal(false); router.back(); }}
        onConfirm={() => { setSuccessModal(false); router.back(); }}
      />

      {/* Hata */}
      <ConfirmModal
        visible={errorModal}
        title="Hata"
        message="Lütfen tüm alanları doldurun ve en az bir sınıf seçin."
        confirmText="Tamam"
        cancelText=""
        onCancel={() => setErrorModal(false)}
        onConfirm={() => setErrorModal(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    marginTop: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  form: {
    marginTop: Spacing.md,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  typeButtonActive: {
    backgroundColor: Colors.primary,
  },
  typeText: {
    color: Colors.textDim,
    fontWeight: '600',
  },
  typeTextActive: {
    color: Colors.background,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    height: 200,
    paddingTop: Spacing.md,
  },
  saveButton: {
    backgroundColor: Colors.success,
    height: 55,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xl,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  saveButtonText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  classScroll: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  classItem: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 10,
    backgroundColor: Colors.surface,
  },
  classItemActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  classItemText: {
    color: Colors.textDim,
    fontWeight: '600',
    fontSize: 14,
  },
  classItemTextActive: {
    color: Colors.background,
    fontWeight: 'bold',
  },
  gradeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.sm,
  },
  gradeBtn: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  gradeBtnActive: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  gradeBtnText: {
    color: Colors.textDim,
    fontSize: 12,
    fontWeight: '600',
  },
  gradeBtnTextActive: {
    color: Colors.text,
  },
  selectionInfo: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: -Spacing.xs,
    marginBottom: Spacing.md,
  },
});
