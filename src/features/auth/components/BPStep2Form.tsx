import { Feather } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { loginColors, loginShadows } from './LoginStyles';

const uploads = [
  { key: 'permit', title: 'Business Permit', desc: 'Current LGU permit', icon: 'upload' },
  { key: 'registration', title: 'DTI or SEC Cert', desc: 'Registration doc', icon: 'file-text' },
  { key: 'ownership', title: 'Proof of Ownership', desc: 'Deed or lease', icon: 'camera' },
];

export function BPStep2Form({
  onSubmit,
  onBack,
}: {
  onSubmit: () => void;
  onBack: () => void;
}) {
  return (
    <View style={styles.root}>
      <View style={styles.banner}>
        <View style={styles.bannerHeader}>
          <Feather name="check-circle" size={16} color="#10B981" />
          <Text style={styles.bannerTitle}>Requirements</Text>
          <Text style={styles.bannerTag}>Max 5MB</Text>
        </View>
        <Text style={styles.bannerCopy}>Valid Business Permit</Text>
        <Text style={styles.bannerCopy}>DTI or SEC Certificate</Text>
        <Text style={styles.bannerCopy}>Proof of ownership or lease agreement</Text>
      </View>

      <View style={styles.uploadList}>
        {uploads.map((upload) => (
          <Pressable
            key={upload.key}
            style={styles.uploadCard}
            onPress={() => {
              Alert.alert('Upload unavailable', `${upload.title} upload is not connected yet.`);
            }}
          >
            <View style={styles.uploadIcon}>
              <Feather name={upload.icon as never} size={15} color="#9AAABD" />
            </View>
            <View style={styles.uploadCopy}>
              <Text style={styles.uploadTitle}>{upload.title}</Text>
              <Text style={styles.uploadDesc}>{upload.desc}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.buttonRow}>
        <Pressable style={styles.backButton} onPress={onBack}>
          <Feather name="arrow-left" size={16} color="#8492A6" />
        </Pressable>
        <Pressable style={[styles.primaryButton, loginShadows.button]} onPress={onSubmit}>
          <Text style={styles.primaryButtonText}>Submit Application {'>'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  banner: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#BFE6D4',
    backgroundColor: '#F0FDF8',
    padding: 14,
    gap: 5,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  bannerTitle: {
    color: '#047857',
    fontSize: 14,
    fontWeight: '700',
  },
  bannerTag: {
    marginLeft: 'auto',
    color: '#059669',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  bannerCopy: {
    color: '#047857',
    fontSize: 11,
  },
  uploadList: {
    gap: 8,
  },
  uploadCard: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D7E1EC',
    backgroundColor: '#F8FBFF',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  uploadIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadCopy: {
    flex: 1,
    gap: 1,
    justifyContent: 'center',
  },
  uploadTitle: {
    color: loginColors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  uploadDesc: {
    color: '#8A9AAF',
    fontSize: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  backButton: {
    width: 44,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#DDE5EE',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: '#EE6B20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
