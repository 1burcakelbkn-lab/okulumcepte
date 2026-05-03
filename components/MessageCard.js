import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, BorderRadius } from '../constants/Theme';
import { Ionicons } from '@expo/vector-icons';

const MessageCard = ({ message, onEdit, onDelete, isTeacher, isRead }) => {
  const date = new Date(message.timestamp).toLocaleDateString('tr-TR');
  const isGeneral = message.type === 'Genel Duyuru';
  const isUnread = !isRead && !isTeacher;

  let badgeColor = message.type === 'Ödev' ? Colors.accent : Colors.secondary;
  if (isGeneral) badgeColor = '#FFD700';

  return (
    <View style={[
      styles.card,
      isUnread && styles.cardUnread,
      isGeneral && { borderColor: '#FFD700', borderWidth: 2 },
    ]}>
      {/* Okunmamış sol kenar çizgisi */}
      {isUnread && <View style={styles.unreadBar} />}

      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={[styles.badgeText, isGeneral && { color: '#000' }]}>
              {isGeneral && <Ionicons name="notifications" size={12} color="#000" />} {message.type}
            </Text>
          </View>
          {isUnread && (
            <View style={styles.unreadDot}>
              <Text style={styles.unreadText}>YENİ</Text>
            </View>
          )}
        </View>
        <Text style={styles.date}>{date}</Text>
      </View>

      <Text style={[styles.title, isUnread && styles.titleUnread]}>{message.title}</Text>
      <Text style={[styles.content, isUnread && styles.contentUnread]} numberOfLines={3}>
        {message.content}
      </Text>

      <View style={styles.footer}>
        <View style={styles.authorContainer}>
          <Ionicons
            name="person-circle-outline"
            size={16}
            color={isUnread ? Colors.primary : Colors.textDim}
          />
          <Text style={[styles.author, isUnread && { color: Colors.primary }]}>
            {message.author}
          </Text>
        </View>

        {isTeacher && (
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => onEdit(message)} style={styles.actionButton}>
              <Ionicons name="create-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete(message.id)} style={styles.actionButton}>
              <Ionicons name="trash-outline" size={20} color={Colors.error} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
  },
  // Okunmamış kart: daha parlak arka plan + primary renk kenarlık
  cardUnread: {
    backgroundColor: '#1a2f4a',       // biraz daha mavi tonlu
    borderColor: Colors.primary,
    borderWidth: 1.5,
    shadowColor: Colors.primary,
    shadowOpacity: 0.25,
    elevation: 8,
  },
  // Sol tarafta dikey vurgu çizgisi
  unreadBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.primary,
    borderTopLeftRadius: BorderRadius.md,
    borderBottomLeftRadius: BorderRadius.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  badgeText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
  date: {
    color: Colors.textDim,
    fontSize: 12,
  },
  title: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  titleUnread: {
    color: '#FFFFFF',       // tam beyaz — okunmamışta daha parlak
    fontWeight: '900',
  },
  content: {
    color: Colors.textDim,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  contentUnread: {
    color: '#94c7e8',       // hafif mavi-gri — okunmamışta daha okunabilir
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  author: {
    color: Colors.textDim,
    fontSize: 12,
    marginLeft: 4,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: Spacing.md,
  },
  unreadDot: {
    backgroundColor: '#FF4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  unreadText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: 'bold',
  }
});

export default MessageCard;
