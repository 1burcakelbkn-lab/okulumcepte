import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius } from '../../constants/Theme';
import { messageService } from '../../services/messageService';
import { Ionicons } from '@expo/vector-icons';

export default function CreateMessageScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'Duyuru' | 'Ödev' | 'Genel Duyuru'>('Duyuru');
  const [targetClass, setTargetClass] = useState('');
  const [loading, setLoading] = useState(false);

  const classes = userService.getClasses();
  const isManager = params.userRole === 'manager';

  useEffect(() => {
    if (params.editMode === 'true') {
      setTitle(params.title as string);
      setContent(params.content as string);
      setType(params.type as 'Duyuru' | 'Ödev' | 'Genel Duyuru');
      setTargetClass(params.targetClass as string);
    }
  }, [params]);

  const handleSave = async () => {
    if (!title || !content || (type !== 'Genel Duyuru' && !targetClass)) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      const messageData = {
        title,
        content,
        type,
        targetClass: type === 'Genel Duyuru' ? 'Hepsi' : targetClass,
        author: (params.teacherName as string) || (params.author as string) || 'Öğretmen',
        isGeneral: type === 'Genel Duyuru'
      };

      if (params.editMode === 'true') {
        await messageService.updateMessage(params.messageId as string, messageData);
        Alert.alert('Başarılı', 'Mesaj güncellendi.');
      } else {
        await messageService.createMessage(messageData);
        if (type === 'Genel Duyuru') {
          Alert.alert('Bildirim Gönderildi', 'Tüm öğrencilere genel duyuru bildirimi iletildi.');
        } else {
          Alert.alert('Başarılı', 'Mesaj paylaşıldı.');
        }
      }
      
      router.back();
    } catch (error) {
      Alert.alert('Hata', 'İşlem sırasında bir sorun oluştu.');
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
              <Text style={styles.label}>Hedef Sınıf</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.classScroll}>
                {classes.map((c) => (
                  <TouchableOpacity 
                    key={c} 
                    style={[styles.classItem, targetClass === c && styles.classItemActive]}
                    onPress={() => setTargetClass(c)}
                  >
                    <Text style={[styles.classItemText, targetClass === c && styles.classItemTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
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
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'İşleniyor...' : (params.editMode === 'true' ? 'Güncelle' : 'Paylaş')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
});
