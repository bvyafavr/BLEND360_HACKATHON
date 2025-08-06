import axios from 'axios';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useUser } from '../App';

const OTPAuthScreen = ({ navigation }) => {
  const { setUser } = useUser();
  const [step, setStep] = useState('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const showToast = (type, title, message) => {
    Toast.show({
      type,
      text1: title,
      text2: message,
      position: 'top',
      visibilityTime: 3000,
    });
  };
const handleSendOTP = async () => {
  console.log('🚀 handleSendOTP called');
  console.log('📞 Phone number entered:', phoneNumber);
  console.log('👤 Name entered:', name);
  
  if (!phoneNumber || !name) {
    showToast('error', 'Missing Info', 'Please enter name and phone number');
    return;
  }

  // Check demo accounts FIRST (before any validation)
  console.log('🔍 Checking if phoneNumber === "9999999999":', phoneNumber === '9999999999');
  if (phoneNumber === '9999999999') {
    console.log('✅ Demo account 9999999999 detected');
    showToast('success', 'OTP Sent', 'Demo OTP is 1234');
    setStep('otp');
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return;
  }

  console.log('🔍 Checking if phoneNumber === "1234567890":', phoneNumber === '1234567890');
  if (phoneNumber === '1234567890') {
    console.log('✅ Demo account 1234567890 detected');
    showToast('success', 'OTP Sent', 'Demo OTP is 0000');
    setStep('otp');
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return;
  }

  // Hospital demo account
  console.log('🔍 Checking if phoneNumber === "1111111111":', phoneNumber === '1111111111');
  if (phoneNumber === '1111111111') {
    console.log('✅ Hospital demo account 1111111111 detected');
    showToast('success', 'OTP Sent', 'Hospital Demo OTP is 1111');
    setStep('otp');
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return;
  }

  console.log('❌ No demo account matched, proceeding to real phone validation');
  
  // ✅ Format phone number to E.164 (only for real numbers)
  const formattedPhone = phoneNumber.startsWith('+91')
    ? phoneNumber
    : `+91${phoneNumber.replace(/\D/g, '')}`;
  console.log('📱 Raw phone input:', phoneNumber);
  console.log('📞 Formatted phone sent to backend:', formattedPhone);

  // Optional: Validate 10-digit Indian number (only for real numbers)
  if (formattedPhone.length !== 13) {
    showToast('error', 'Invalid Number', 'Enter a valid 10-digit Indian number');
    return;
  }

  setLoading(true);
  try {
    const res = await axios.post('http://localhost:5004/api/auth/send-otp', {
      phoneNumber: formattedPhone,
      name,
    });

    if (res.data.success) {
      showToast('success', 'OTP Sent', 'Check your phone for the code');
      setStep('otp');
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  } catch (e) {
    showToast('error', 'Error', 'Failed to send OTP');
    console.error('❌ Axios Error:', e);
  } finally {
    setLoading(false);
  }
};


const handleVerifyOTP = async () => {
  if (!otp) {
    showToast('error', 'Missing OTP', 'Please enter the OTP');
    return;
  }

  // Use the same formatted number as before
  const formattedPhone = phoneNumber.startsWith('+91')
    ? phoneNumber
    : `+91${phoneNumber.replace(/\D/g, '')}`;

  setLoading(true);
  try {
    // Demo login bypass
    if (phoneNumber === '9999999999' && otp === '1234') {
      showToast('success', 'Success', 'Demo OTP Verified');
      // Set initial user data in context
      setUser({
        phoneNumber: phoneNumber,
        fullName: name,
        isDemo: true
      });
      navigation.navigate('CompleteProfile');
      setLoading(false);
      return;
    }

    if (phoneNumber === '1234567890' && otp === '0000') {
      showToast('success', 'Success', 'Demo OTP Verified');
      // Set initial user data in context
      setUser({
        phoneNumber: phoneNumber,
        fullName: name,
        isDemo: true
      });
      navigation.navigate('CompleteProfile');
      setLoading(false);
      return;
    }

    // Hospital demo login
    if (phoneNumber === '1111111111' && otp === '1111') {
      showToast('success', 'Success', 'Hospital Demo OTP Verified');
      // Set initial user data in context
      setUser({
        phoneNumber: phoneNumber,
        fullName: name,
        isDemo: true,
        role: 'hospital' // Pre-set role for hospital demo
      });
      navigation.navigate('CompleteProfile');
      setLoading(false);
      return;
    }
    const res = await axios.post('http://172.20.10.3:5004/api/auth/verify-otp', {
      phoneNumber: formattedPhone,
      otp,
    });

    if (res.data.success) {
      showToast('success', 'Success', 'OTP Verified');
      // Set initial user data in context for real users
      setUser({
        phoneNumber: formattedPhone,
        fullName: name,
        isDemo: false
      });
      navigation.navigate('CompleteProfile');
    } else {
      showToast('error', 'Invalid', 'OTP is incorrect');
    }
  } catch (e) {
    console.log('❌ OTP Verify Error:', e.response?.data || e.message);
    showToast('error', 'Error', 'OTP verification failed');
  } finally {
    setLoading(false);
  }
};


  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <Text style={styles.title}>RaktBeej</Text>

          {step === 'phone' ? (
            <View style={styles.card}>
              <Text style={styles.heading}>Welcome to RaktBeej</Text>

              <TextInput
                style={styles.input}
                placeholder="Full Name (Hospital Name for hospitals)"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone Number (Hospital Main Number for hospitals)"
                value={phoneNumber}
                onChangeText={text => {
                  // Remove all non-digits and limit to 10 digits
                  const cleaned = text.replace(/\D/g, '').slice(-10);
                  setPhoneNumber(cleaned);
                }}
                keyboardType="phone-pad"
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleSendOTP}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Send OTP</Text>
                )}
              </TouchableOpacity>

              {/* Demo Credentials Info */}
              <View style={styles.demoInfo}>
                <Text style={styles.demoTitle}>🧪 Demo Accounts</Text>
                <Text style={styles.demoText}>Donor: 9999999999 | OTP: 1234</Text>
                <Text style={styles.demoText}>Patient: 1234567890 | OTP: 0000</Text>
                <Text style={styles.demoText}>Hospital: 1111111111 | OTP: 1111</Text>
              </View>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.heading}>Verify OTP</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter OTP"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
                maxLength={6}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleVerifyOTP}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Verify OTP</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setStep('phone')}>
                <Text style={styles.link}>Change Phone Number</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleSendOTP} disabled={countdown > 0}>
                <Text style={styles.link}>
                  {countdown > 0
                    ? `Resend OTP in ${countdown}s`
                    : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Toast UI (must be outside scroll view) */}
      <Toast />
    </KeyboardAvoidingView>
  );
};

export default OTPAuthScreen;

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    letterSpacing: 1,
  },
  card: {
    padding: 24,
    backgroundColor: '#18181a',
    borderRadius: 18,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    marginBottom: 18,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  heading: {
    fontSize: 22,
    marginBottom: 15,
    textAlign: 'center',
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  input: {
    height: 50,
    borderColor: '#c0392b',
    borderWidth: 1.2,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 15,
    backgroundColor: '#222',
    color: '#fff',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#c0392b',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#f44336',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
    letterSpacing: 0.5,
  },
  link: {
    textAlign: 'center',
    color: '#f44336',
    marginTop: 10,
    fontWeight: '600',
  },
  demoInfo: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#2a1a1a',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  demoTitle: {
    color: '#f44336',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 6,
  },
  demoText: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 2,
  },
});
