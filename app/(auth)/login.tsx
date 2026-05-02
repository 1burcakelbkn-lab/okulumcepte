import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius } from '../../constants/Theme';
import { Ionicons } from '@expo/vector-icons';

import { userService } from '../../services/userService';

export default function LoginScreen() {
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [password, setPassword] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const router = useRouter();

  const classes = userService.getClasses();

  const handleLogin = () => {
    if (role === 'student' && !selectedClass) {
      alert('Lütfen sınıfınızı seçin!');
      return;
    }

    if (role === 'admin') {
      if (userService.validateAdmin(password)) {
        router.replace({
          pathname: '/(tabs)/admin', // Admin paneline git
          params: { userRole: 'admin' }
        });
      } else {
        alert('Yönetici şifresi hatalı! (Demo: admin)');
      }
      return;
    }

    if (role === 'teacher') {
      const staff = userService.validateTeacherCode(password);
      if (staff) {
        router.replace({
          pathname: '/(tabs)/home',
          params: { 
            userRole: staff.role === 'manager' ? 'manager' : 'teacher', 
            teacherName: staff.name, 
            teacherBranch: staff.branch 
          }
        });
      } else {
        alert('Geçersiz öğretmen veya idareci kodu!');
      }
      return;
    }
    
    // Öğrenci girişi
    router.replace({
      pathname: '/(tabs)/home',
      params: { userRole: 'student', studentClass: selectedClass }
    });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Ionicons name="school" size={60} color={Colors.primary} />
        </View>
        <Text style={styles.appName}>Okulum Cepte</Text>
        <Text style={styles.tagline}>Yönetici, Öğretmen ve Öğrenci Paneli</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Giriş Yap</Text>
        
        <View style={styles.roleContainer}>
          <TouchableOpacity 
            style={[styles.roleButton, role === 'student' && styles.roleButtonActive]}
            onPress={() => setRole('student')}
          >
            <Text style={[styles.roleText, role === 'student' && styles.roleTextActive]}>Öğrenci</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.roleButton, role === 'teacher' && styles.roleButtonActive]}
            onPress={() => setRole('teacher')}
          >
            <Text style={[styles.roleText, role === 'teacher' && styles.roleTextActive]}>Öğretmen</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.roleButton, role === 'admin' && styles.roleButtonActive]}
            onPress={() => setRole('admin')}
          >
            <Text style={[styles.roleText, role === 'admin' && styles.roleTextActive]}>Yönetici</Text>
          </TouchableOpacity>
        </View>

        {role === 'student' && (
          <View style={styles.classSelectorContainer}>
            <Text style={styles.classLabel}>Sınıfınızı Seçin</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.classScroll}>
              {classes.map((c) => (
                <TouchableOpacity 
                  key={c} 
                  style={[styles.classItem, selectedClass === c && styles.classItemActive]}
                  onPress={() => setSelectedClass(c)}
                >
                  <Text style={[styles.classItemText, selectedClass === c && styles.classItemTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {(role === 'teacher' || role === 'admin') && (
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color={Colors.textDim} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder={role === 'admin' ? "Yönetici Şifresi" : "Öğretmen Giriş Kodu"}
              placeholderTextColor={Colors.textDim}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>
        )}

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Giriş Yap</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.background} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl * 2,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
  },
  tagline: {
    fontSize: 16,
    color: Colors.textDim,
    marginTop: Spacing.xs,
  },
  form: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  roleContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    padding: 4,
  },
  roleButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  roleButtonActive: {
    backgroundColor: Colors.primary,
  },
  roleText: {
    color: Colors.textDim,
    fontWeight: '600',
  },
  roleTextActive: {
    color: Colors.background,
  },
  classSelectorContainer: {
    marginBottom: Spacing.lg,
  },
  classLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.sm,
  },
  classScroll: {
    flexDirection: 'row',
  },
  classItem: {
    paddingHorizontal: 20,
    paddingVertical: 10,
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
  },
  classItemTextActive: {
    color: Colors.background,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    height: 50,
    color: Colors.text,
  },
  loginButton: {
    backgroundColor: Colors.primary,
    height: 55,
    borderRadius: BorderRadius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  loginButtonText: {
    color: Colors.background,
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: Spacing.sm,
  },
});
