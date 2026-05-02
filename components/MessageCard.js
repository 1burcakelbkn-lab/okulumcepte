import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Spacing, BorderRadius } from '../constants/Theme';
import { Ionicons } from '@expo/vector-icons';

const MessageCard = ({ message, onEdit, onDelete, isTeacher }) => {
  const date = new Date(message.timestamp).toLocaleDateString('tr-TR');
  const isGeneral = message.type === 'Genel Duyuru';
  
  let badgeColor = message.type === 'Ödev' ? Colors.accent : Colors.secondary;
  if (isGeneral) badgeColor = '#FFD700'; // Gold for General Announcements

  return (
    <View style={[styles.card, isGeneral && { borderColor: '#FFD700', borderWidth: 2 }]}>
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={[styles.badgeText, isGeneral && { color: '#000' }]}>
            {isGeneral && <Ionicons name="notifications" size={12} color="#000" />} {message.type}
          </Text>
        </View>
        <Text style={styles.date}>{date}</Text>
      </View>

      <Text style={styles.title}>{message.title}</Text>
      <Text style={styles.content} numberOfLines={3}>{message.content}</Text>
      
      <View style={styles.footer}>
        <View style={styles.authorContainer}>
          <Ionicons name="person-circle-outline" size={16} color={Colors.textDim} />
          <Text style={styles.author}>{message.author}</Text>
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
  content: {
    color: Colors.textDim,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Spacing.md,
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
  }
});

export default MessageCard;
