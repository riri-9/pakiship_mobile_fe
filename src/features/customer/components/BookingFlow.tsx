import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@features/customer/data';
import type { Vehicle } from '@features/customer/types';

type Step = 'datetime' | 'payment' | 'confirmation';

const ALL_SLOTS = Array.from({ length: 12 }, (_, i) => `${String(i + 11).padStart(2, '0')}:00`);

function formatHour(t: string) {
  if (!t) return '';
  const h = parseInt(t.split(':')[0] || '0', 10);
  return h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
}

// Generate the next 14 days for the calendar safely
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const generateDates = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push({
      id: `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`,
      displayDay: DAYS[d.getDay()],
      displayDate: d.getDate().toString(),
      fullDisplay: `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
    });
  }
  return dates;
};

const UPCOMING_DATES = generateDates();

type BookingFlowProps = {
  location: string;
  address: string; // <-- Added this prop
  cars: Vehicle[];
  onBack: () => void;
  onConfirm: (bookingDetails: any) => void;
};

export function BookingFlow({ location, address, cars, onBack, onConfirm }: BookingFlowProps) {
  const [step, setStep] = useState<Step>('datetime');
  
  const [selectedDate, setSelectedDate] = useState(UPCOMING_DATES[0]);
  const [startTime, setStartTime] = useState<string | null>(null);
  const [endTime, setEndTime] = useState<string | null>(null);
  const [selectedCar, setSelectedCar] = useState<Vehicle | null>(cars[0] || null);
  const [paymentMethod, setPaymentMethod] = useState('gcash');

  const calculateHours = () => {
    if (!startTime || !endTime) return 0;
    const startHour = parseInt((startTime || '0').split(':')[0] || '0', 10);
    const endHour = parseInt((endTime || '0').split(':')[0] || '0', 10);
    return Math.max(1, endHour - startHour);
  };

  const totalAmount = calculateHours() * 50;

  const handleNext = () => {
    if (step === 'datetime') {
      if (!startTime || !endTime) {
        alert('Please select a start and end time');
        return;
      }
      if (parseInt(startTime.split(':')[0] || '0') >= parseInt(endTime.split(':')[0] || '0')) {
        alert('End time must be after start time');
        return;
      }
      setStep('payment');
    } else if (step === 'payment') {
      setStep('confirmation');
    }
  };

  const handleFinish = () => {
    const safeStart = startTime || '10:00';
    const safeEnd = endTime || '12:00';
    
    onConfirm({
      location,
      address: address || `${location} Area`, // <-- Now uses the real address
      spot: `P-${Math.floor(Math.random() * 90) + 10}`,
      date: selectedDate?.fullDisplay || 'Today',
      time: `${formatHour(safeStart)} - ${formatHour(safeEnd)}`,
      vehicle: selectedCar ? `${selectedCar.brand} ${selectedCar.model} (${selectedCar.plateNumber})` : 'Unknown Vehicle',
      type: 'Fixed',
      price: `P${totalAmount}`, 
      amount: totalAmount,
    });
  };

  const renderDateTimeStep = () => (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>1. Select Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScroll}>
        {UPCOMING_DATES.map((d) => {
          const isActive = selectedDate?.id === d.id;
          return (
            <Pressable 
              key={d.id} 
              style={[styles.dateChip, isActive && styles.activeDateChip]}
              onPress={() => setSelectedDate(d)}
            >
              <Text style={[styles.dateDay, isActive && styles.activeDateText]}>{d.displayDay}</Text>
              <Text style={[styles.dateNum, isActive && styles.activeDateText]}>{d.displayDate}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>2. Select Time</Text>
      <View style={styles.timeContainer}>
        <View style={styles.timeCol}>
          <Text style={styles.timeLabel}>Start Time</Text>
          <View style={styles.timeGrid}>
            {ALL_SLOTS.slice(0, 8).map(slot => (
              <Pressable key={`start-${slot}`} onPress={() => setStartTime(slot)} style={[styles.timeSlot, startTime === slot && styles.activeTimeSlot]}>
                <Text style={[styles.timeText, startTime === slot && styles.activeTimeText]}>{formatHour(slot)}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.timeCol}>
          <Text style={styles.timeLabel}>End Time</Text>
          <View style={styles.timeGrid}>
            {ALL_SLOTS.slice(1, 9).map(slot => (
              <Pressable key={`end-${slot}`} onPress={() => setEndTime(slot)} style={[styles.timeSlot, endTime === slot && styles.activeTimeSlot]}>
                <Text style={[styles.timeText, endTime === slot && styles.activeTimeText]}>{formatHour(slot)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>3. Select Vehicle</Text>
      {cars.map((car) => (
        <Pressable
          key={car.plateNumber}
          style={[styles.vehicleCard, selectedCar?.plateNumber === car.plateNumber && styles.vehicleCardActive]}
          onPress={() => setSelectedCar(car)}
        >
          <MaterialCommunityIcons name="car" size={24} color={selectedCar?.plateNumber === car.plateNumber ? COLORS.primary : COLORS.muted} />
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleName}>{car.brand} {car.model}</Text>
            <Text style={styles.vehiclePlate}>{car.plateNumber}</Text>
          </View>
          {selectedCar?.plateNumber === car.plateNumber && <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />}
        </Pressable>
      ))}
    </ScrollView>
  );

  const renderPaymentStep = () => (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Booking Summary</Text>
        <Text style={styles.summaryDetail}>📍 {location}</Text>
        <Text style={styles.summaryDetail}>🗓️ {selectedDate?.fullDisplay} | {formatHour(startTime || '10:00')} - {formatHour(endTime || '12:00')}</Text>
        <Text style={styles.summaryDetail}>⏳ {calculateHours()} Hours Reserved</Text>
        <Text style={styles.summaryTotal}>Total: ₱{totalAmount}.00</Text>
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Payment Method</Text>
      {['gcash', 'maya', 'bank', 'cash'].map((method) => (
        <Pressable
          key={method}
          style={[styles.paymentCard, paymentMethod === method && styles.paymentCardActive]}
          onPress={() => setPaymentMethod(method)}
        >
          <Ionicons 
            name={method === 'cash' ? 'cash-outline' : 'card-outline'} 
            size={24} 
            color={paymentMethod === method ? COLORS.primary : COLORS.text} 
          />
          <Text style={styles.paymentText}>{method.toUpperCase()}</Text>
          <View style={styles.radio}>
            {paymentMethod === method && <View style={styles.radioInner} />}
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );

  const renderConfirmationStep = () => (
    <View style={styles.confirmContainer}>
      <Ionicons name="checkmark-circle" size={100} color="#10B981" style={{ marginBottom: 20 }} />
      <Text style={styles.confirmTitle}>Booking Confirmed!</Text>
      <Text style={styles.confirmSub}>Your spot at {location} has been successfully reserved.</Text>
      <View style={styles.confirmDetails}>
        <Text style={styles.confirmDetailText}>Date: {selectedDate?.fullDisplay}</Text>
        <Text style={styles.confirmDetailText}>Time: {formatHour(startTime || '10:00')} - {formatHour(endTime || '12:00')}</Text>
        <Text style={styles.confirmDetailText}>Vehicle: {selectedCar?.plateNumber}</Text>
        <Text style={styles.confirmDetailText}>Amount Paid: ₱{totalAmount}.00</Text>
      </View>
      <Pressable style={styles.homeButton} onPress={handleFinish}>
        <Text style={styles.homeButtonText}>View My Bookings</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={styles.container}>
      {step !== 'confirmation' && (
        <View style={styles.header}>
          <Pressable onPress={() => step === 'payment' ? setStep('datetime') : onBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </Pressable>
          <View>
            <Text style={styles.headerTitle}>{step === 'datetime' ? 'Date & Time' : 'Payment'}</Text>
            <Text style={styles.headerSubtitle}>{location}</Text>
          </View>
        </View>
      )}

      {step === 'datetime' && renderDateTimeStep()}
      {step === 'payment' && renderPaymentStep()}
      {step === 'confirmation' && renderConfirmationStep()}

      {step !== 'confirmation' && (
        <View style={styles.footer}>
          <Pressable style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>
              {step === 'datetime' ? 'Continue to Payment' : `Pay ₱${totalAmount}.00`}
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15, gap: 16 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  headerSubtitle: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: COLORS.subtle, textTransform: 'uppercase', marginBottom: 12 },
  
  // Rolling Date Picker
  dateScroll: { flexDirection: 'row', gap: 10, paddingBottom: 10 },
  dateChip: { width: 62, height: 72, backgroundColor: COLORS.surface, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  activeDateChip: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  dateDay: { fontSize: 11, fontWeight: '700', color: COLORS.muted, marginBottom: 4, textTransform: 'uppercase' },
  dateNum: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  activeDateText: { color: COLORS.surface },

  timeContainer: { flexDirection: 'row', gap: 15 },
  timeCol: { flex: 1 },
  timeLabel: { fontSize: 11, fontWeight: '700', color: COLORS.muted, marginBottom: 8 },
  timeGrid: { gap: 8 },
  timeSlot: { paddingVertical: 12, backgroundColor: COLORS.surface, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  activeTimeSlot: { backgroundColor: '#FFF3EA', borderColor: COLORS.primary },
  timeText: { fontWeight: '600', color: COLORS.text },
  activeTimeText: { color: COLORS.primary, fontWeight: '800' },
  vehicleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 16, borderRadius: 16, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
  vehicleCardActive: { borderColor: COLORS.primary, backgroundColor: '#FFF9F5' },
  vehicleInfo: { flex: 1, marginLeft: 12 },
  vehicleName: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  vehiclePlate: { fontSize: 12, color: COLORS.muted },
  summaryCard: { backgroundColor: COLORS.navy, padding: 20, borderRadius: 16 },
  summaryTitle: { color: COLORS.surface, fontSize: 18, fontWeight: '800', marginBottom: 15 },
  summaryDetail: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8, fontWeight: '500' },
  summaryTotal: { color: COLORS.surface, fontSize: 24, fontWeight: '800', marginTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 10 },
  paymentCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 18, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  paymentCardActive: { borderColor: COLORS.primary },
  paymentText: { flex: 1, marginLeft: 15, fontSize: 16, fontWeight: '700', color: COLORS.text },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: COLORS.muted, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  confirmContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  confirmTitle: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  confirmSub: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginBottom: 30 },
  confirmDetails: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 16, width: '100%', borderWidth: 1, borderColor: COLORS.border, marginBottom: 30 },
  confirmDetailText: { fontSize: 15, color: COLORS.text, fontWeight: '600', marginBottom: 10 },
  homeButton: { backgroundColor: COLORS.primary, width: '100%', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  homeButtonText: { color: COLORS.surface, fontSize: 16, fontWeight: '800' },
  footer: { padding: 20, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  nextButton: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  nextButtonText: { color: COLORS.surface, fontSize: 16, fontWeight: '800' },
});