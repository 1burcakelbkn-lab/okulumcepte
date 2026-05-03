import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Colors, Spacing } from '../../constants/Theme';
import MessageCard from '../../components/MessageCard';
import { messageService } from '../../services/messageService';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../../components/ConfirmModal';
import { notificationService } from '../../services/notificationService';

export default function HomeScreen() {
  const { userRole, teacherName, teacherBranch, studentClass } = useLocalSearchParams<{ 
    userRole: string; 
    teacherName?: string; 
    teacherBranch?: string;
    studentClass?: string;
  }>();

  const [messages, setMessages] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [newMsgModal, setNewMsgModal] = useState(false);
  const [newMsgCount, setNewMsgCount] = useState(0);

  const router = useRouter();
  const isFirstLoad = useRef(true);
  // Önceki okunmamış sayısını hafızada tut
  const prevUnreadCount = useRef<number | null>(null);

  const isTeacher = userRole === 'teacher';
  const isManager = userRole === 'manager';
  const isStudent = userRole === 'student';
  const canCreate = isTeacher || isManager;
  const userId = isStudent ? `student_${studentClass}` : `staff_${teacherName}`;

  const fetchMessages = async (isReturn = false) => {
    setRefreshing(true);
    const authorFilter = isTeacher ? teacherName : undefined;
    const data = await messageService.getMessages(studentClass, authorFilter);
    setMessages(data);

    if (isStudent) {
      const count = data.filter(m => !m.readBy?.includes(userId)).length;
      setUnreadCount(count);

      // Daha önce sayfaya girilmişse ve yeni okunmamış mesaj varsa uyar
      if (!isFirstLoad.current && prevUnreadCount.current !== null && count > prevUnreadCount.current) {
        const diff = count - prevUnreadCount.current;
        setNewMsgCount(diff);
        setNewMsgModal(true);
      }

      prevUnreadCount.current = count;
      isFirstLoad.current = false;
    }

    setRefreshing(false);
  };
  useEffect(() => {
    fetchMessages();
    // Bildirim kaydı
    if (userId) {
      notificationService.registerForPushNotificationsAsync(userId);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchMessages(true);
    }, [])
  );

  const handleMarkAsRead = async (messageId: string) => {
    if (isStudent) {
      // Zaten okunmuşsa tekrar işlem yapma
      const msg = messages.find(m => m.id === messageId);
      if (msg?.readBy?.includes(userId)) return;

      await messageService.markAsRead(messageId, userId);
      setMessages(prev => prev.map(m => 
        m.id === messageId ? { ...m, readBy: [...(m.readBy || []), userId] } : m
      ));
      setUnreadCount(prev => {
        const newCount = Math.max(0, prev - 1);
        prevUnreadCount.current = newCount;
        return newCount;
      });
    }
  };

  const handleDeletePress = (id: string) => {
    setPendingDeleteId(id);
    setDeleteModal(true);
  };

  const handleDeleteConfirmed = async () => {
    if (pendingDeleteId) {
      setDeleteModal(false);
      await messageService.deleteMessage(pendingDeleteId);
      setPendingDeleteId(null);
      fetchMessages();
    }
  };

  const handleEdit = (message: any) => {
    router.push({
      pathname: '/(tabs)/create',
      params: { editMode: 'true', messageId: message.id, teacherName, userRole, ...message }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.welcome}>Merhaba, {canCreate ? teacherName : 'Öğrenci'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.roleText} numberOfLines={1}>
              {isManager ? 'İdareci Paneli' : (isTeacher ? `${teacherBranch} Öğretmeni` : `${studentClass?.toUpperCase()} SINIFI`)}
            </Text>
            {isStudent && unreadCount > 0 && (
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={() => router.replace('/(auth)/login')}>
          <Ionicons name="log-out-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => handleMarkAsRead(item.id)}
          >
            <MessageCard 
              message={item} 
              isTeacher={isTeacher || isManager}
              onDelete={handleDeletePress}
              onEdit={handleEdit}
              isRead={item.readBy?.includes(userId)}
            />
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchMessages()} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={60} color={Colors.surfaceLight} />
            <Text style={styles.emptyText}>Henüz mesaj bulunmuyor.</Text>
          </View>
        }
      />

      {canCreate && (
        <TouchableOpacity 
          style={styles.fab}
          onPress={() => router.push({
            pathname: '/(tabs)/create',
            params: { teacherName, userRole }
          })}
        >
          <Ionicons name="add" size={30} color={Colors.background} />
        </TouchableOpacity>
      )}

      {/* Silme onayı */}
      <ConfirmModal
        visible={deleteModal}
        title="Mesajı Sil"
        message="Bu mesajı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmText="Sil"
        cancelText="İptal"
        isDestructive={true}
        onCancel={() => { setDeleteModal(false); setPendingDeleteId(null); }}
        onConfirm={handleDeleteConfirmed}
      />

      {/* Yeni mesaj bildirimi */}
      <ConfirmModal
        visible={newMsgModal}
        title="🔔 Yeni Mesaj Geldi!"
        message={`${studentClass?.toUpperCase()} sınıfına ${newMsgCount} yeni mesaj geldi. Görüntülemek ister misiniz?`}
        confirmText="Gör"
        cancelText="Sonra"
        onCancel={() => setNewMsgModal(false)}
        onConfirm={() => setNewMsgModal(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  welcome: {
    fontSize: 14,
    color: Colors.textDim,
  },
  roleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listContent: {
    padding: Spacing.md,
    paddingBottom: 100,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: Colors.textDim,
    marginTop: Spacing.md,
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing.lg,
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  headerBadge: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 10,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  }
});
