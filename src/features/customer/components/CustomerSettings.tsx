import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { COLORS } from '@features/customer/data';
import { showMessage } from '@features/customer/utils';

type SettingsTab = 'payment' | 'security' | 'notifications' | 'preferences';

type PaymentMethod = {
  id: string;
  type: 'card' | 'ewallet';
  provider: string;
  title: string;
  subtitle: string;
};

const TABS: { id: SettingsTab; label: string; icon: string }[] = [
  { id: 'payment', label: 'Payment Methods', icon: 'card-outline' },
  { id: 'security', label: 'Security & Login', icon: 'shield-checkmark-outline' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications-outline' },
  { id: 'preferences', label: 'Preferences', icon: 'options-outline' },
];

export function CustomerSettings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('payment');

  const [payments, setPayments] = useState<PaymentMethod[]>([
    { id: '1', type: 'card', provider: 'Visa', title: 'Visa ending in 4242', subtitle: 'Expires 12/26' },
    { id: '2', type: 'ewallet', provider: 'GCash', title: 'GCash', subtitle: '+63 912 *** 8901' },
  ]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [newPaymentType, setNewPaymentType] = useState<'card' | 'ewallet'>('card');
  const [newPaymentProvider, setNewPaymentProvider] = useState('');
  const [newPaymentNumber, setNewPaymentNumber] = useState('');

  const [toggles, setToggles] = useState({
    twoFactor: true,
    biometrics: false,
    notifBookings: true,
    notifReminders: true,
    notifPromos: false,
    emailReceipts: true,
    emailNewsletters: false,
  });

  const toggleSwitch = (key: keyof typeof toggles) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDeletePayment = (id: string) => {
    setPayments(prev => prev.filter(p => p.id !== id));
    showMessage('Deleted', 'Payment method removed.');
  };

  const handleAddPayment = () => {
    if (!newPaymentProvider || !newPaymentNumber) {
      return showMessage('Error', 'Please fill in all fields.');
    }

    const newPayment: PaymentMethod = {
      id: Date.now().toString(),
      type: newPaymentType,
      provider: newPaymentProvider,
      title: newPaymentType === 'card' ? `${newPaymentProvider} ending in ${newPaymentNumber.slice(-4) || 'XXXX'}` : newPaymentProvider,
      subtitle: newPaymentType === 'card' ? 'Expires 12/28' : newPaymentNumber,
    };

    setPayments([...payments, newPayment]);
    setShowPaymentModal(false);
    setNewPaymentProvider('');
    setNewPaymentNumber('');
    showMessage('Success', 'Payment method added.');
  };

  const renderTabs = () => (
    <View style={styles.tabsWrapper}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Ionicons
                name={tab.icon as any}
                size={18}
                color={isActive ? COLORS.surface : COLORS.muted}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderPayment = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionHeading}>Saved Methods</Text>
      <View style={styles.cardList}>
        {payments.map((method) => (
          <View key={method.id} style={styles.paymentCard}>
            <View style={[styles.iconBox, { backgroundColor: method.type === 'card' ? '#E0F2FE' : '#DBEAFE' }]}>
              <Ionicons
                name={method.type === 'card' ? 'card' : 'phone-portrait-outline'}
                size={22}
                color={method.type === 'card' ? '#0284C7' : '#2563EB'}
              />
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuTitle}>{method.title}</Text>
              <Text style={styles.menuDesc}>{method.subtitle}</Text>
            </View>
            <Pressable onPress={() => handleDeletePayment(method.id)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </Pressable>
          </View>
        ))}

        {payments.length === 0 && (
          <Text style={styles.emptyText}>No payment methods saved.</Text>
        )}

        <Pressable style={styles.addButton} onPress={() => setShowPaymentModal(true)}>
          <Ionicons name="add" size={20} color={COLORS.primary} />
          <Text style={styles.addText}>Add New Method</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderSecurity = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionHeading}>Change Password</Text>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Current Password</Text>
        <TextInput style={styles.input} secureTextEntry placeholder="••••••••" placeholderTextColor={COLORS.subtle} />
      </View>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>New Password</Text>
        <TextInput style={styles.input} secureTextEntry placeholder="••••••••" placeholderTextColor={COLORS.subtle} />
      </View>
      <Pressable style={styles.updateButton} onPress={() => showMessage('Success', 'Password updated.')}>
        <Text style={styles.updateButtonText}>Update Password</Text>
      </Pressable>

      <Text style={[styles.sectionHeading, { marginTop: 30 }]}>Extra Security</Text>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Two-Factor Authentication</Text>
          <Text style={styles.menuDesc}>Require a code when logging in</Text>
        </View>
        <Switch value={toggles.twoFactor} onValueChange={() => toggleSwitch('twoFactor')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Biometric Login</Text>
          <Text style={styles.menuDesc}>Use Face ID or Fingerprint</Text>
        </View>
        <Switch value={toggles.biometrics} onValueChange={() => toggleSwitch('biometrics')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
    </View>
  );

  const renderNotifications = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionHeading}>Push Notifications</Text>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}><Text style={styles.menuTitle}>Booking Updates</Text></View>
        <Switch value={toggles.notifBookings} onValueChange={() => toggleSwitch('notifBookings')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}><Text style={styles.menuTitle}>Reminders</Text></View>
        <Switch value={toggles.notifReminders} onValueChange={() => toggleSwitch('notifReminders')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}><Text style={styles.menuTitle}>Promos & Offers</Text></View>
        <Switch value={toggles.notifPromos} onValueChange={() => toggleSwitch('notifPromos')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>

      <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Email Updates</Text>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}><Text style={styles.menuTitle}>Receipts</Text></View>
        <Switch value={toggles.emailReceipts} onValueChange={() => toggleSwitch('emailReceipts')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}><Text style={styles.menuTitle}>Newsletters</Text></View>
        <Switch value={toggles.emailNewsletters} onValueChange={() => toggleSwitch('emailNewsletters')} trackColor={{ false: '#E5E7EB', true: COLORS.primary }} />
      </View>
    </View>
  );

  const renderPreferences = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionHeading}>App Preferences</Text>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Language</Text>
          <Text style={styles.menuDesc}>English</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.subtle} />
      </View>
      <View style={styles.toggleRow}>
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Theme</Text>
          <Text style={styles.menuDesc}>Light Mode</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.subtle} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>App Settings</Text>
      {renderTabs()}

      <View style={styles.bodyContainer}>
        {activeTab === 'payment' && renderPayment()}
        {activeTab === 'security' && renderSecurity()}
        {activeTab === 'notifications' && renderNotifications()}
        {activeTab === 'preferences' && renderPreferences()}
      </View>

      <Modal visible={showPaymentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Payment Method</Text>
              <Pressable onPress={() => setShowPaymentModal(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </Pressable>
            </View>

            <View style={styles.typeSelector}>
              <Pressable style={[styles.typeBtn, newPaymentType === 'card' && styles.typeBtnActive]} onPress={() => setNewPaymentType('card')}>
                <Ionicons name="card" size={20} color={newPaymentType === 'card' ? COLORS.primary : COLORS.muted} />
                <Text style={[styles.typeText, newPaymentType === 'card' && styles.typeTextActive]}>Card</Text>
              </Pressable>
              <Pressable style={[styles.typeBtn, newPaymentType === 'ewallet' && styles.typeBtnActive]} onPress={() => setNewPaymentType('ewallet')}>
                <Ionicons name="phone-portrait" size={20} color={newPaymentType === 'ewallet' ? COLORS.primary : COLORS.muted} />
                <Text style={[styles.typeText, newPaymentType === 'ewallet' && styles.typeTextActive]}>E-Wallet</Text>
              </Pressable>
            </View>

            <Text style={styles.label}>{newPaymentType === 'card' ? 'Card Provider (e.g. Visa)' : 'E-Wallet (e.g. GCash)'}</Text>
            <TextInput
              style={styles.input}
              placeholder={newPaymentType === 'card' ? 'Visa / Mastercard' : 'GCash / Maya'}
              value={newPaymentProvider}
              onChangeText={setNewPaymentProvider}
            />

            <Text style={styles.label}>{newPaymentType === 'card' ? 'Card Number' : 'Mobile Number'}</Text>
            <TextInput
              style={styles.input}
              placeholder={newPaymentType === 'card' ? 'XXXX XXXX XXXX XXXX' : '+63 9XX XXX XXXX'}
              keyboardType="number-pad"
              value={newPaymentNumber}
              onChangeText={setNewPaymentNumber}
            />

            <Pressable style={styles.saveButton} onPress={handleAddPayment}>
              <Text style={styles.saveButtonText}>Save Method</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 }, 
  pageTitle: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginBottom: 16 },
  
  tabsWrapper: { marginHorizontal: -16, marginBottom: 20 },
  tabsScroll: { paddingHorizontal: 16, gap: 10 },
  tabButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border },
  tabButtonActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  tabTextActive: { color: COLORS.surface },

  bodyContainer: { flex: 1, paddingBottom: 20 }, 
  tabContent: { flex: 1 },

  sectionHeading: { fontSize: 13, fontWeight: '800', color: COLORS.subtle, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 0.5 },
  
  cardList: { gap: 12 },
  paymentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  menuText: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  menuDesc: { fontSize: 12, color: COLORS.muted },
  deleteBtn: { padding: 8 },
  emptyText: { textAlign: 'center', color: COLORS.muted, marginVertical: 10, fontSize: 14 },
  
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 16, borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', backgroundColor: '#FFF9F5', marginTop: 8, gap: 8 },
  addText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },

  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  input: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 14, color: COLORS.text, marginBottom: 16 },
  
  updateButton: { backgroundColor: COLORS.surface, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  updateButtonText: { color: COLORS.text, fontSize: 14, fontWeight: '700' },

  toggleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 },
  
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  closeBtn: { padding: 4, backgroundColor: COLORS.surface, borderRadius: 20 },
  
  typeSelector: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, gap: 8 },
  typeBtnActive: { borderColor: COLORS.primary, backgroundColor: '#FFF9F5' },
  typeText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  typeTextActive: { color: COLORS.primary },
  
  saveButton: { backgroundColor: COLORS.primary, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  saveButtonText: { color: COLORS.surface, fontSize: 15, fontWeight: '800' },
});