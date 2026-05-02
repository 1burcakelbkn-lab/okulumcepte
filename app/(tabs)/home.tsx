import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { Colors, Spacing } from '../../constants/Theme';
import MessageCard from '../../components/MessageCard';
import { messageService } from '../../services/messageService';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const { userRole, teacherName, teacherBranch, studentClass } = useLocalSearchParams<{ 
    userRole: string; 
    teacherName?: string; 
    teacherBranch?: string;
    studentClass?: string;
  }>();
  const [messages, setMessages] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const isTeacher = userRole === 'teacher';
  const isManager = userRole === 'manager';
  const canCreate = isTeacher || isManager;

  const fetchMessages = async () => {
    setRefreshing(true);
    // İdareci her şeyi görür, öğretmen sadece kendi mesajlarını görür, öğrenci sınıfına göre görür
    const authorFilter = isTeacher ? teacherName : undefined;
    const data = await messageService.getMessages(studentClass, authorFilter);
    setMessages(data);
    setRefreshing(false);
  };

  // Sayfaya her geri dönüldüğünde (odaklanıldığında) verileri yenile
  useFocusEffect(
    React.useCallback(() => {
      fetchMessages();
    }, [])
  );

  const handleDelete = async (id: string) => {
    await messageService.deleteMessage(id);
    fetchMessages();
  };

  const handleEdit = (message: any) => {
    // Navigate to create/edit screen with message data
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
          <Text style={styles.roleText} numberOfLines={1}>
            {isManager ? 'İdareci Paneli' : (isTeacher ? `${teacherBranch} Öğretmeni` : 'Okulum Cepte')}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileButton} onPress={() => router.replace('/(auth)/login')}>
          <Ionicons name="log-out-outline" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageCard 
            message={item} 
            isTeacher={isTeacher} 
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchMessages} tintColor={Colors.primary} />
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
  }
});
