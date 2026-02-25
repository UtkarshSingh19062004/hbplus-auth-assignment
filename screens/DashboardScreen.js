import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal, TextInput, Linking, ActivityIndicator } from 'react-native';
import { signOut } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function DashboardScreen({ user, role: initialRole }) {
  const [role, setRole] = useState(initialRole || 'User');
  const [displayName, setDisplayName] = useState('');
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState('');
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    // Fetch user role and display name from Firestore
    const fetchUserData = async () => {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setRole(userData.role || 'User');
          setDisplayName(userData.displayName || '');
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      } finally {
        setIsFetching(false);
      }
    };

    fetchUserData();
  }, [user.uid]);

  useEffect(() => {
    if (initialRole) {
      setRole(initialRole);
    }
  }, [initialRole]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        displayName: newDisplayName,
      });
      setDisplayName(newDisplayName);
      setEditModalVisible(false);
      setNewDisplayName('');
    } catch (err) {
      console.error('Error updating profile:', err);
    }
  };

  const emailPrefix = user.email.split('@')[0];
  const displayGreeting = displayName || emailPrefix;

  if (isFetching) {
    return <ActivityIndicator size="large" color="#8A4735" style={{ marginTop: 100 }} />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.webContainer}>
        {/* Header Area */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.email.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.greeting}>Hi, {displayGreeting}</Text>
            <View style={[styles.roleBadge, role === 'Admin' && styles.adminBadge]}>
              <Text style={[styles.roleText, role === 'Admin' && styles.adminRoleText]}>
                {role}
              </Text>
            </View>
          </View>
        </View>

        {/* Role-Based Content */}
        {role === 'User' ? (
          <View>
            {/* Metrics Cards */}
            <View style={styles.metricsRow}>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>0</Text>
                <Text style={styles.metricLabel}>Total Sessions</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>0</Text>
                <Text style={styles.metricLabel}>Sessions Left</Text>
              </View>
            </View>

            {/* Upcoming Session Card */}
            <View style={styles.sessionCard}>
              <Text style={styles.sessionTitle}>No Upcoming Session</Text>
              <TouchableOpacity
                style={styles.scheduleButton}
                onPress={() => alert('Scheduling sessions is outside the scope of this assignment.')}
              >
               <Text style={styles.scheduleButtonText}>Schedule Session</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View>
            {/* Admin Control Panel */}
            <View style={styles.adminPanel}>
              <Text style={styles.adminPanelTitle}>Admin Control Panel</Text>
              <View style={styles.adminRow}>
                <Text style={styles.adminLabel}>System Status:</Text>
                <Text style={styles.adminValue}>Online</Text>
              </View>
              <View style={styles.adminRow}>
                <Text style={styles.adminLabel}>User Management:</Text>
                <Text style={styles.adminValue}>Active</Text>
              </View>
              <TouchableOpacity
                style={styles.manageButton}
                onPress={() => alert('User management module is outside the scope of this assignment.')}
              >
                <Text style={styles.manageButtonText}>Manage Users</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Action List */}
        <View style={styles.actionCard}>
          <TouchableOpacity style={styles.actionRow} onPress={() => setEditModalVisible(true)}>
            <Text style={styles.actionText}>Edit Profile</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.actionRow} onPress={() => Linking.openURL('https://hbplus.fit/privacy')}>
            <Text style={styles.actionText}>Privacy Policy</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.actionRow} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit Profile Modal */}
      <Modal
        visible={isEditModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Enter display name"
              value={newDisplayName}
              onChangeText={setNewDisplayName}
              autoFocus={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => {
                  setEditModalVisible(false);
                  setNewDisplayName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]} 
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  webContainer: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  avatar: {
    backgroundColor: '#8A4735',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerInfo: {
    marginLeft: 16,
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 6,
  },
  roleBadge: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  adminBadge: {
    backgroundColor: '#8A4735',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#222222',
  },
  adminRoleText: {
    color: '#FFFFFF',
  },
  metricsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  metricValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: '#777777',
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222222',
    marginBottom: 16,
  },
  scheduleButton: {
    backgroundColor: '#8A4735',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  scheduleButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  adminPanel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  adminPanelTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 16,
  },
  adminRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  adminLabel: {
    fontSize: 15,
    color: '#777777',
  },
  adminValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222222',
  },
  manageButton: {
    backgroundColor: '#8A4735',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  manageButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    marginHorizontal: 20,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  actionText: {
    fontSize: 16,
    color: '#222222',
  },
  logoutText: {
    fontSize: 16,
    color: '#D93025',
    fontWeight: '600',
  },
  chevron: {
    fontSize: 24,
    color: '#777777',
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#EEEEEE',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#222222',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 6,
  },
  cancelButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  cancelButtonText: {
    color: '#222222',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#8A4735',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
