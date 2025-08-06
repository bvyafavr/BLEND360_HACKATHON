import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useUser } from '../App';

const bloodGroups = [
  { label: 'A+', value: 'A+' },
  { label: 'A−', value: 'A−' },
  { label: 'B+', value: 'B+' },
  { label: 'B−', value: 'B−' },
  { label: 'O+', value: 'O+' },
  { label: 'O−', value: 'O−' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB−', value: 'AB−' },
];

const urgencyLevels = [
  { label: 'Normal', value: 'Normal' },
  { label: 'Urgent', value: 'Urgent' },
  { label: 'Emergency', value: 'Emergency' },
];

const frequencyOptions = [
  { label: 'Weekly', value: 'Weekly' },
  { label: 'Bi-weekly', value: 'Bi-weekly' },
  { label: 'Monthly', value: 'Monthly' },
];

export default function RequestBloodScreen({ navigation, route }) {
  const { user, userRequests, setUserRequests } = useUser();
  
  const [form, setForm] = useState({
    patientName: user.fullName || '',
    bloodGroup: '',
    requiredUnits: 1,
    date: new Date(),
    urgency: 'Normal',
    isThalassemia: false,
    frequency: '',
    hospitalName: '',
    city: user.city || '',
    pincode: user.pincode || '',
    state: user.state || '',
    notes: '',
  });

  const [showDate, setShowDate] = useState(false);
  const [bloodGroupOpen, setBloodGroupOpen] = useState(false);
  const [urgencyOpen, setUrgencyOpen] = useState(false);
  const [frequencyOpen, setFrequencyOpen] = useState(false);

  const handleSubmit = async () => {
    try {
      if (!form.date || !form.bloodGroup || !form.urgency || !form.pincode || !form.city) {
        alert('Please fill all required fields including pincode and city.');
        return;
      }

      const payload = {
        ...form,
        phoneNumber: user.phoneNumber || user.phone, // Include phone number
        date: form.date.toISOString().split('T')[0],
        id: Date.now(), // Generate unique ID for local storage
        status: 'Pending',
        createdAt: new Date().toISOString()
      };

      console.log('Submitting payload:', payload);

      // Handle demo accounts locally
      if (user?.isDemo) {
        console.log('Demo account detected, saving request locally');
        
        // Add request to local storage (with safety check for undefined userRequests)
        const currentRequests = userRequests || [];
        const updatedRequests = [...currentRequests, payload];
        setUserRequests(updatedRequests);
        
        alert('Request submitted successfully!');
        navigation.navigate('Home');
        return;
      }

      // For real users, try backend API
      const res = await fetch('http://172.20.10.3:5004/api/blood-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        alert('Request submitted!');
        navigation.navigate('Home');
      } else {
        console.error('Server error:', data);
        alert('Failed to submit request: ' + (data?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Submission error:', error);
      
      // For network timeouts, save locally as fallback
      if (error.message.includes('Network request timed out') || error.message.includes('timeout')) {
        console.log('Network timeout, saving request locally as fallback');
        
        const payload = {
          ...form,
          phoneNumber: user.phoneNumber || user.phone,
          date: form.date.toISOString().split('T')[0],
          id: Date.now(),
          status: 'Pending (Local)',
          createdAt: new Date().toISOString()
        };
        
        const currentRequests = userRequests || [];
        const updatedRequests = [...currentRequests, payload];
        setUserRequests(updatedRequests);
        
        alert('Request saved locally due to network issues!');
        navigation.navigate('Home');
        return;
      }
      
      alert('Submission failed: ' + error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <Text style={styles.header}>Request Blood</Text>

      <Text style={styles.label}>Patient Name</Text>
      <TextInput
        style={styles.input}
        value={form.patientName}
        onChangeText={v => setForm(f => ({ ...f, patientName: v }))}
      />

      <Text style={styles.label}>Blood Group</Text>
      <DropDownPicker
        open={bloodGroupOpen}
        value={form.bloodGroup}
        items={bloodGroups}
        setOpen={setBloodGroupOpen}
        setValue={v => setForm(f => ({ ...f, bloodGroup: v() }))}
        setItems={() => {}}
        placeholder="Select Blood Group"
        style={{ marginBottom: 16 }}
        zIndex={3000}
      />

      <Text style={styles.label}>Required Units</Text>
      <TextInput
        style={styles.input}
        value={String(form.requiredUnits)}
        onChangeText={v => setForm(f => ({
          ...f,
          requiredUnits: Math.max(1, Math.min(5, parseInt(v) || 1)),
        }))}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Date of Requirement</Text>
      <TouchableOpacity onPress={() => setShowDate(true)} style={styles.input}>
        <Text style={{ color: '#fff' }}>{form.date.toDateString()}</Text>
      </TouchableOpacity>
      <DateTimePickerModal
        isVisible={showDate}
        mode="date"
        date={form.date}
        onConfirm={d => {
          setShowDate(false);
          if (d) setForm(f => ({ ...f, date: d }));
        }}
        onCancel={() => setShowDate(false)}
        display="inline"
        themeVariant="light"
        pickerStyleIOS={{ backgroundColor: '#fff' }}
        textColor="#222"
      />

      <Text style={styles.label}>Urgency</Text>
      <DropDownPicker
        open={urgencyOpen}
        value={form.urgency}
        items={urgencyLevels}
        setOpen={setUrgencyOpen}
        setValue={v => setForm(f => ({ ...f, urgency: v() }))}
        setItems={() => {}}
        placeholder="Select Urgency"
        style={{ marginBottom: 16 }}
        zIndex={2000}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
        <Text style={styles.label}>Is it for Thalassemia?</Text>
        <Switch
          value={form.isThalassemia}
          onValueChange={v => setForm(f => ({ ...f, isThalassemia: v }))}
          thumbColor={form.isThalassemia ? '#f44336' : '#888'}
          trackColor={{ true: '#c0392b', false: '#888' }}
        />
      </View>

      {form.isThalassemia && (
        <>
          <Text style={styles.label}>Frequency</Text>
          <DropDownPicker
            open={frequencyOpen}
            value={form.frequency}
            items={frequencyOptions}
            setOpen={setFrequencyOpen}
            setValue={v => setForm(f => ({ ...f, frequency: v() }))}
            setItems={() => {}}
            placeholder="Select Frequency"
            style={{ marginBottom: 16 }}
            zIndex={1000}
          />
        </>
      )}

      <Text style={styles.label}>Hospital Name (optional)</Text>
      <TextInput
        style={styles.input}
        value={form.hospitalName}
        onChangeText={v => setForm(f => ({ ...f, hospitalName: v }))}
      />

      <Text style={styles.label}>Location Information</Text>
      <Text style={styles.subLabel}>Pincode *</Text>
      <TextInput
        style={styles.input}
        value={form.pincode}
        onChangeText={v => setForm(f => ({ ...f, pincode: v }))}
        placeholder="Enter your pincode"
        placeholderTextColor="#888"
        keyboardType="numeric"
        maxLength={6}
      />
      
      <Text style={styles.subLabel}>City *</Text>
      <TextInput
        style={styles.input}
        value={form.city}
        onChangeText={v => setForm(f => ({ ...f, city: v }))}
        placeholder="Enter your city"
        placeholderTextColor="#888"
      />
      
      <Text style={styles.subLabel}>State (optional)</Text>
      <TextInput
        style={styles.input}
        value={form.state}
        onChangeText={v => setForm(f => ({ ...f, state: v }))}
        placeholder="Enter your state"
        placeholderTextColor="#888"
      />

      <Text style={styles.label}>Additional Notes</Text>
      <TextInput
        style={[styles.input, { minHeight: 60 }]}
        value={form.notes}
        onChangeText={v => setForm(f => ({ ...f, notes: v }))}
        multiline
      />

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
        <Text style={styles.submitBtnText}>Submit Request</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 18,
    letterSpacing: 1,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    color: '#f44336',
    marginTop: 12,
    marginBottom: 4,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1.2,
    borderColor: '#c0392b',
    borderRadius: 10,
    padding: 14,
    marginVertical: 8,
    backgroundColor: '#222',
    fontSize: 16,
    color: '#fff',
  },
  subLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#f44336',
    marginTop: 8,
    marginBottom: 4,
  },
  submitBtn: {
    backgroundColor: '#c0392b',
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 18,
    marginBottom: 24,
    width: '100%',
    shadowColor: '#f44336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },
  submitBtnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 20,
    letterSpacing: 1,
  },
});
