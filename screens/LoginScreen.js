


import axios from 'axios';
import { useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { globalStyles } from '../styles/styles'; // Adjust path if needed

export default function LoginScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const showToast = (type, title, message) => {
    Toast.show({
      type,
      text1: title,
      text2: message,
      position: 'top',
    });
  };

  const handleSendOTP = async () => {
    if (!phoneNumber || !name) {
      showToast('error', 'Missing Info', 'Please enter both name and phone number');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('http://172.16.45.196:5004/api/auth/send-otp', 
 {
        phoneNumber,
        name,
      });

      if (response.data.success) {
        showToast('success', 'OTP Sent', 'Check your phone for the code');
        navigation.navigate('OTPAuth', { phoneNumber, name });
      } else {
        showToast('error', 'Failed', 'Failed to send OTP');
      }
    } catch (error) {
      console.log(error);
      showToast('error', 'Error', 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>RaktBeej Login</Text>

      <TextInput
        style={globalStyles.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={globalStyles.input}
        placeholder="Phone Number"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
      />

      <TouchableOpacity style={globalStyles.button} onPress={handleSendOTP} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={globalStyles.buttonText}>Send OTP</Text>
        )}
      </TouchableOpacity>

      <Toast />
    </View>
  );
}
