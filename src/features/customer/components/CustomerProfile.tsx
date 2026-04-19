import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, SafeAreaView } from 'react-native';

import { COLORS, STORAGE_KEYS } from '@features/customer/data';
import { showMessage } from '@features/customer/utils';

type CustomerProfileProps = {
  visible: boolean;
  onClose: () => void;
};

export function CustomerProfile({ visible, onClose }: CustomerProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'vehicles' | 'activity'>('info');

  const [profileData, setProfileData] = useState({
    name: 'Guest User',
    email: 'customer@email.com',
    phone: '+63 912 345 6789',
    address: 'Quezon City, Metro Manila',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const vehicles = [
    { brand: 'Toyota', model: 'Vios', color: 'Silver', plateNumber: 'ABC 1234', type: 'sedan' },
    { brand: 'Honda', model: 'Civic', color: 'Black', plateNumber: 'XYZ 7890', type: 'sedan' },
  ];

  const activities = [
    { action: 'Booked a spot at Ayala Center', time: '2 hours ago', icon: 'location' },
    { action: 'Completed booking at SM North EDSA', time: '1 day ago', icon: 'checkmark-circle' },
    { action: 'Added new vehicle: Honda Civic', time: '3 days ago', icon: 'car' },
    { action: 'Updated profile information', time: '5 days ago', icon: 'person' },
  ];

  useEffect(() => {
    if (visible) {
      const loadProfile = async () => {
        const savedName = await AsyncStorage.getItem(STORAGE_KEYS.profileName);
        const savedPic = await AsyncStorage.getItem(STORAGE_KEYS.profilePicture);
        if (savedName) setProfileData((prev) => ({ ...prev, name: savedName }));
        if (savedPic) setProfilePicture(savedPic);
      };
      loadProfile();
    }
  }, [visible]);

  const userInitials = profileData.name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2);

  const handleSaveProfile = async () => {
    setIsEditing(false);
    await AsyncStorage.setItem(STORAGE_KEYS.profileName, profileData.name);
    showMessage('Success', 'Profile updated successfully!');
  };

  const handleProfilePictureUpload = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showMessage('Permission Denied', 'We need access to your photos to update your avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].base64 ? `data:image/jpeg;base64,${result.assets[0].base64}` : result.assets[0].uri;
      setProfilePicture(uri);
      await AsyncStorage.setItem(STORAGE_KEYS.profilePicture, uri);
      showMessage('Success', 'Profile picture updated!');
    }
  };

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      return showMessage('Error', 'Please fill in all password fields.');
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return showMessage('Error', 'New passwords do not match.');
    }
    if (passwordData.newPassword.length < 8) {
      return showMessage('Error', 'Password must be at least 8 characters long.');
    }
    showMessage('Success', 'Password changed successfully!');
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setShowPasswordModal(false);
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Log Out', 
        style: 'destructive', 
        onPress: () => {
          showMessage('Signed Out', 'You have been logged out.');
          onClose(); // Close the modal after logging out
        } 
      },
    ]);
  };

  const renderInfoTab = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Personal Information</Text>
        <Pressable 
          onPress={() => isEditing ? handleSaveProfile() : setIsEditing(true)}
          style={[styles.editBtn, isEditing && styles.editBtnActive]}
        >
          <Ionicons name={isEditing ? "save" : "pencil"} size={14} color={isEditing ? COLORS.surface : COLORS.primary} />
          <Text style={[styles.editBtnText, isEditing && styles.editBtnTextActive]}>
            {isEditing ? 'Save' : 'Edit'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.cardBody}>
        {[
          { label: 'Full Name', icon: 'person', key: 'name', keyboard: 'default' },
          { label: 'Email Address', icon: 'mail', key: 'email', keyboard: 'email-address' },
          { label: 'Phone Number', icon: 'call', key: 'phone', keyboard: 'phone-pad' },
          { label: 'Address', icon: 'location', key: 'address', keyboard: 'default' },
        ].map((field) => (
          <View key={field.key} style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Ionicons name={field.icon as any} size={14} color={COLORS.muted} />
              <Text style={styles.label}>{field.label}</Text>
            </View>
            <TextInput
              style={[styles.input, !isEditing && styles.inputDisabled]}
              value={(profileData as any)[field.key]}
              onChangeText={(val) => setProfileData({ ...profileData, [field.key]: val })}
              editable={isEditing}
              keyboardType={field.keyboard as any}
            />
          </View>
        ))}

        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Ionicons name="lock-closed" size={14} color={COLORS.muted} />
            <Text style={styles.label}>Password</Text>
            <Pressable onPress={() => setShowPasswordModal(true)} style={{ marginLeft: 'auto' }}>
              <Text style={styles.resetText}>Reset Password</Text>
            </Pressable>
          </View>
          <TextInput style={[styles.input, styles.inputDisabled]} value="••••••••••" editable={false} secureTextEntry />
        </View>

        <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          <Text style={styles.signOutText}>Sign Out of Account</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderVehiclesTab = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>My Vehicles</Text>
      </View>
      <View style={styles.cardBody}>
        {vehicles.map((car, index) => (
          <View key={index} style={styles.vehicleRow}>
            <View style={styles.vehicleIcon}>
              <Ionicons name="car" size={24} color={COLORS.navy} />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{car.brand} {car.model}</Text>
              <Text style={styles.vehicleMeta}>{car.color} • {car.plateNumber}</Text>
            </View>
            <View style={styles.vehicleBadge}>
              <Text style={styles.vehicleBadgeText}>{car.type}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderActivityTab = () => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Recent Activity</Text>
      </View>
      <View style={styles.cardBody}>
        {activities.map((activity, index) => (
          <View key={index} style={styles.activityRow}>
            <View style={styles.activityIcon}>
              <Ionicons name={activity.icon as any} size={18} color={COLORS.navy} />
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityAction}>{activity.action}</Text>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={12} color={COLORS.muted} />
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerBar}>
          <Pressable onPress={onClose} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.navy} />
          </Pressable>
          <Text style={styles.headerTitle}>My Profile</Text>
          <View style={{ width: 40 }} /> 
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View style={styles.avatarContainer}>
                {profilePicture ? (
                  <Image source={{ uri: profilePicture }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarInitials}>{userInitials}</Text>
                  </View>
                )}
                <Pressable style={styles.cameraBtn} onPress={handleProfilePictureUpload}>
                  <Ionicons name="camera" size={16} color={COLORS.surface} />
                </Pressable>
              </View>

              <View style={styles.heroInfo}>
                <Text style={styles.heroName}>{profileData.name}</Text>
                <Text style={styles.heroEmail}>{profileData.email}</Text>
                <View style={styles.badgesRow}>
                  <View style={styles.roleBadge}>
                    <Ionicons name="person" size={12} color={COLORS.primary} />
                    <Text style={styles.roleBadgeText}>Customer</Text>
                  </View>
                  <View style={styles.locationBadge}>
                    <Ionicons name="location" size={12} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.locationBadgeText}>Metro Manila</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.statsGrid}>
              {[
              { value: '24', top: 'Total', bottom: 'Bookings' },
              { value: '1', top: 'Active', bottom: 'Bookings' },
              { value: '2', top: '', bottom: 'Vehicles' },
              { value: 'Jan\n2025', top: 'Member', bottom: 'Since' },
            ].map((stat, i) => (
              <View key={i} style={styles.statBox}>
                <Text style={styles.statValue}>{stat.value}</Text>
                {!!stat.top && <Text style={styles.statLabelTop}>{stat.top}</Text>}
                <Text style={styles.statLabelBottom}>{stat.bottom}</Text>
              </View>
            ))}
            </View>
          </View>

          <View style={styles.tabNav}>
            {[
              { id: 'info', label: 'Personal Info' },
              { id: 'vehicles', label: 'My Vehicles' },
              { id: 'activity', label: 'Activity' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <Pressable key={tab.id} onPress={() => setActiveTab(tab.id as any)} style={[styles.tabBtn, isActive && styles.tabBtnActive]}>
                  <Text style={[styles.tabBtnText, isActive && styles.tabBtnTextActive]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {activeTab === 'info' && renderInfoTab()}
          {activeTab === 'vehicles' && renderVehiclesTab()}
          {activeTab === 'activity' && renderActivityTab()}

        </ScrollView>

        <Modal visible={showPasswordModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={styles.modalIconBox}>
                  <Ionicons name="lock-closed" size={20} color={COLORS.surface} />
                </View>
                <View>
                  <Text style={styles.modalTitle}>Change Password</Text>
                  <Text style={styles.modalSubtitle}>Must be 8+ characters.</Text>
                </View>
                <Pressable onPress={() => setShowPasswordModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={COLORS.surface} />
                </Pressable>
              </View>

              <View style={styles.modalBody}>
                {[
                  { label: 'Current Password', key: 'currentPassword', show: showCurrentPassword, toggle: () => setShowCurrentPassword(!showCurrentPassword) },
                  { label: 'New Password', key: 'newPassword', show: showNewPassword, toggle: () => setShowNewPassword(!showNewPassword) },
                  { label: 'Confirm New Password', key: 'confirmPassword', show: showConfirmPassword, toggle: () => setShowConfirmPassword(!showConfirmPassword) },
                ].map((field) => (
                  <View key={field.key} style={styles.inputGroup}>
                    <Text style={styles.label}>{field.label}</Text>
                    <View style={styles.passwordInputWrapper}>
                      <TextInput
                        style={styles.passwordInput}
                        secureTextEntry={!field.show}
                        value={(passwordData as any)[field.key]}
                        onChangeText={(val) => setPasswordData({ ...passwordData, [field.key]: val })}
                      />
                      <Pressable onPress={field.toggle} style={styles.eyeIcon}>
                        <Ionicons name={field.show ? 'eye-off' : 'eye'} size={20} color={COLORS.muted} />
                      </Pressable>
                    </View>
                  </View>
                ))}

                <View style={styles.modalActions}>
                  <Pressable onPress={() => setShowPasswordModal(false)} style={styles.modalCancelBtn}>
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable onPress={handleChangePassword} style={styles.modalSaveBtn}>
                    <Text style={styles.modalSaveText}>Change</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16, backgroundColor: COLORS.background, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  
  scrollContent: { padding: 16, paddingBottom: 40 },

  heroCard: { backgroundColor: COLORS.navy, borderRadius: 24, padding: 20, marginBottom: 20 },
  heroTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatarContainer: { position: 'relative', marginRight: 16 },
  avatarImage: { width: 80, height: 80, borderRadius: 24, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  avatarInitials: { fontSize: 28, fontWeight: '900', color: COLORS.surface },
  cameraBtn: { position: 'absolute', bottom: -5, right: -5, width: 30, height: 30, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.navy },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 22, fontWeight: '800', color: COLORS.surface, marginBottom: 2 },
  heroEmail: { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 8 },
  badgesRow: { flexDirection: 'row', gap: 8 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(238, 107, 32, 0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(238, 107, 32, 0.3)' },
  roleBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  locationBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  locationBadgeText: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.7)' },
  statsGrid: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  gap: 8,
},

statBox: {
  flex: 1,
  minHeight: 92,
  backgroundColor: 'rgba(255,255,255,0.08)',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.1)',
  alignItems: 'center',
  justifyContent: 'center',
  paddingHorizontal: 6,
  paddingVertical: 10,
},

statValue: {
  fontSize: 18,
  fontWeight: '900',
  color: COLORS.surface,
  textAlign: 'center',
  lineHeight: 22,
  marginBottom: 4,
},

statLabelTop: {
  fontSize: 9,
  fontWeight: '700',
  color: 'rgba(255,255,255,0.55)',
  textTransform: 'uppercase',
  textAlign: 'center',
  lineHeight: 11,
},

statLabelBottom: {
  fontSize: 9,
  fontWeight: '700',
  color: 'rgba(255,255,255,0.55)',
  textTransform: 'uppercase',
  textAlign: 'center',
  lineHeight: 11,
},

  tabNav: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: 4, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabBtnActive: { backgroundColor: COLORS.navy },
  tabBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.muted },
  tabBtnTextActive: { color: COLORS.surface },

  card: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF3EA', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  editBtnActive: { backgroundColor: COLORS.primary },
  editBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  editBtnTextActive: { color: COLORS.surface },
  cardBody: { padding: 16 },

  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  label: { fontSize: 10, fontWeight: '800', color: COLORS.navy, textTransform: 'uppercase', letterSpacing: 0.5 },
  resetText: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  input: { height: 48, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 16, fontSize: 14, color: COLORS.navy, fontWeight: '500' },
  inputDisabled: { backgroundColor: '#F8FAFC', color: COLORS.muted },

  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FEF2F2', paddingVertical: 14, borderRadius: 14, borderWidth: 1, borderColor: '#FEE2E2', marginTop: 10 },
  signOutText: { fontSize: 14, fontWeight: '800', color: COLORS.danger },

  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16, marginBottom: 10 },
  vehicleIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(30, 61, 90, 0.08)', alignItems: 'center', justifyContent: 'center' },
  vehicleInfo: { flex: 1 },
  vehicleName: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  vehicleMeta: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  vehicleBadge: { backgroundColor: '#FFF3EA', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  vehicleBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.primary, textTransform: 'capitalize' },

  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#F8FAFC', padding: 12, borderRadius: 16, marginBottom: 10 },
  activityIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(30, 61, 90, 0.08)', alignItems: 'center', justifyContent: 'center' },
  activityInfo: { flex: 1 },
  activityAction: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  activityTime: { fontSize: 10, fontWeight: '700', color: COLORS.muted },

  // Password Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(30, 61, 90, 0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: COLORS.surface, borderRadius: 24, overflow: 'hidden' },
  modalHeader: { backgroundColor: COLORS.navy, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  modalIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.surface },
  modalSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  closeBtn: { marginLeft: 'auto', padding: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12 },
  modalBody: { padding: 20 },
  passwordInputWrapper: { position: 'relative', justifyContent: 'center' },
  passwordInput: { height: 48, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingHorizontal: 16, paddingRight: 40, fontSize: 14, color: COLORS.navy },
  eyeIcon: { position: 'absolute', right: 14 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalCancelBtn: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { fontSize: 13, fontWeight: '800', color: COLORS.muted },
  modalSaveBtn: { flex: 1, height: 48, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  modalSaveText: { fontSize: 13, fontWeight: '800', color: COLORS.surface },
});