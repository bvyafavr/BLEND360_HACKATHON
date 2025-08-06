import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { useUser } from '../App';

export default function CompleteProfileScreen({ navigation, route }) {
  const { user, setUser } = useUser();
  
  // Get user data from context (should be set by OTPAuthScreen)
  const userPhone = user?.phoneNumber;
  const userName = user?.fullName;

  const [formData, setFormData] = useState({
    role: user?.role || '', // Pre-fill role if set (for hospital demo)
    bloodGroup: '',
    email: '',
    dateOfBirth: '',
    gender: '',
    hospitalName: '',
    licenseNumber: '',
    city: '',
    pincode: '',
    state: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: '',
    },
    
    // Hospital-specific fields
    hospitalType: '',
    hospitalCategory: '',
    address: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    treatsThalassemia: '',
    hasBloodBank: false,
    hasEmergencyServices: false,
    hasAmbulanceService: false,
    hasCrossmatchingLab: false,
    acceptsInsurance: false,
    patientVolume: '',
    wantAlerts: '',
    specialNotes: '',
    
    // Patient/Donor specific fields (existing)
    transfusionFrequency: '',
    chelationTherapy: '',
    complications: '',
    urgency: '',
    regularDonor: '',
    receivedTransfusions: '',
    chronicIllness: '',
    regularDonation: '',
    donatedBefore: ''
  });
  const [bloodGroupOpen, setBloodGroupOpen] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const [bloodGroupItems] = useState([
    { label: 'A+', value: 'A+' },
    { label: 'A−', value: 'A−' },
    { label: 'B+', value: 'B+' },
    { label: 'B−', value: 'B−' },
    { label: 'O+', value: 'O+' },
    { label: 'O−', value: 'O−' },
    { label: 'AB+', value: 'AB+' },
    { label: 'AB−', value: 'AB−' },
  ]);
  const [genderItems] = useState([
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' },
  ]);
  const thalTypes = ['Beta Major', 'Intermedia', 'Other'];
  const transfusionFreq = ['Weekly', 'Bi-weekly', 'Monthly'];
  const urgencyLevels = ['Low', 'Moderate', 'High'];

  // Add dropdown state for all selector fields
  const [transfusionFreqOpen, setTransfusionFreqOpen] = useState(false);
  const [chelationTherapyOpen, setChelationTherapyOpen] = useState(false);
  const [complicationsOpen, setComplicationsOpen] = useState(false);
  const [urgencyOpen, setUrgencyOpen] = useState(false);
  const [regularDonorOpen, setRegularDonorOpen] = useState(false);
  const [receivedTransfusionsOpen, setReceivedTransfusionsOpen] = useState(false);
  const [chronicIllnessOpen, setChronicIllnessOpen] = useState(false);
  const [regularDonationOpen, setRegularDonationOpen] = useState(false);
  const [donatedBeforeOpen, setDonatedBeforeOpen] = useState(false);
  
  // Hospital-specific dropdown states
  const [hospitalTypeOpen, setHospitalTypeOpen] = useState(false);
  const [hospitalCategoryOpen, setHospitalCategoryOpen] = useState(false);
  const [treatsThalassemiaOpen, setTreatsThalassemiaOpen] = useState(false);
  const [patientVolumeOpen, setPatientVolumeOpen] = useState(false);
  const [wantAlertsOpen, setWantAlertsOpen] = useState(false);

  const transfusionFreqItems = [
    { label: 'Weekly', value: 'Weekly' },
    { label: 'Bi-weekly', value: 'Bi-weekly' },
    { label: 'Monthly', value: 'Monthly' },
  ];
  const yesNoItems = [
    { label: 'Yes', value: 'yes' },
    { label: 'No', value: 'no' },
  ];
  const urgencyItems = [
    { label: 'Low', value: 'Low' },
    { label: 'Moderate', value: 'Moderate' },
    { label: 'High', value: 'High' },
  ];

  // Hospital-specific dropdown items
  const hospitalTypeItems = [
    { label: 'Private', value: 'Private' },
    { label: 'Government', value: 'Government' },
    { label: 'Charitable', value: 'Charitable' },
  ];
  
  const hospitalCategoryItems = [
    { label: 'Multi-specialty', value: 'Multi-specialty' },
    { label: 'Clinic', value: 'Clinic' },
    { label: 'Blood Bank', value: 'Blood Bank' },
    { label: 'Emergency Facility', value: 'Emergency Facility' },
  ];
  
  const patientVolumeItems = [
    { label: '1-10', value: '1-10' },
    { label: '10-50', value: '10-50' },
    { label: '50+', value: '50+' },
  ];

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async () => {
    // Prepare the submission data
    const submissionData = {
      ...formData,
      phoneNumber: userPhone || formData.phoneNumber,
      fullName: userName || formData.fullName
    };

    // For demo login, handle locally without backend calls
    if (user?.isDemo && (userPhone === '9999999999' || userPhone === '1234567890' || userPhone === '1111111111')) {
      // Ensure required fields are filled for demo accounts too
      if (!submissionData.role || !submissionData.pincode || !submissionData.city) {
        Alert.alert('Validation', 'Please complete your profile including role, pincode, and city');
        return;
      }

      console.log('Demo account detected, handling locally');
      console.log('Demo selected role:', submissionData.role);
      
      // Update user context with complete profile data
      const updatedUser = {
        ...user,
        ...submissionData,
        profileCompleted: true
      };
      
      setUser(updatedUser);
      console.log('Updated user context:', updatedUser);

      // Navigate based on user role
      if (submissionData.role === 'donor') {
        console.log('Navigating to DonorDashboard for donor role');
        navigation.navigate('DonorDashboard');
      } else if (submissionData.role === 'hospital') {
        console.log('Navigating to HospitalDashboard for hospital role');
        navigation.navigate('HospitalDashboard');
      } else {
        console.log('Navigating to Home for patient/other role');
        navigation.navigate('Home');
      }
      return;
    }

    // Validation
    if (!submissionData.role) {
      Alert.alert('Validation', 'Please select your role');
      return;
    }
    if (!submissionData.phoneNumber) {
      Alert.alert('Validation', 'Phone number is required');
      return;
    }
    if (!submissionData.pincode) {
      Alert.alert('Validation', 'Pincode is required');
      return;
    }
    if (!submissionData.city) {
      Alert.alert('Validation', 'City is required');
      return;
    }
    if (submissionData.role === 'donor' && !submissionData.bloodGroup) {
      Alert.alert('Validation', 'Blood group is required for donors');
      return;
    }
    if (
      submissionData.role === 'hospital' &&
      (!submissionData.hospitalName || !submissionData.licenseNumber || !submissionData.city || !submissionData.state || !submissionData.pincode)
    ) {
      Alert.alert('Validation', 'Hospital name, license number, city, state, and pincode are required');
      return;
    }

    try {
      console.log('Submitting profile data:', submissionData);
      const response = await fetch('http://172.20.10.3:5004/api/users/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const responseText = await response.text();
      console.log('Profile save response:', responseText);

      if (!response.ok) {
        throw new Error(`Failed to save profile: ${responseText}`);
      }

      const data = JSON.parse(responseText);
      console.log('Profile saved successfully:', data);

      // Fetch the latest user data from backend to ensure we have correct role
      try {
        console.log('Fetching latest user data for phone:', submissionData.phoneNumber);
        const getUserResponse = await fetch(`http://172.20.10.3:5004/api/users/get-user/${submissionData.phoneNumber}`);
        console.log('Get user response status:', getUserResponse.status);
        
        if (getUserResponse.ok) {
          const latestUser = await getUserResponse.json();
          console.log('Latest user data fetched:', latestUser);
          console.log('Latest user role:', latestUser.role);
          
          setUser(latestUser);
          
          // Navigate based on latest user role
          if (latestUser.role === 'donor') {
            console.log('Navigating to DonorDashboard for donor role');
            navigation.navigate('DonorDashboard');
          } else if (latestUser.role === 'hospital') {
            console.log('Navigating to HospitalDashboard for hospital role');
            navigation.navigate('HospitalDashboard');
          } else {
            console.log('Navigating to Home for patient/other role');
            navigation.navigate('Home');
          }
          return;
        } else {
          console.log('Get user response not ok:', await getUserResponse.text());
        }
      } catch (fetchErr) {
        console.error('Failed to fetch latest user data:', fetchErr);
      }

      // Fallback to saved data if fetch fails
      setUser(data);
      
      // Navigate based on user role
      if (data.role === 'donor') {
        navigation.navigate('DonorDashboard');
      } else if (data.role === 'hospital') {
        navigation.navigate('HospitalDashboard');
      } else {
        navigation.navigate('Home');
      }
    } catch (err) {
      console.error('Profile save error:', err);
      
      // For network timeout errors, save locally and navigate
      if (err.message.includes('Network request timed out') || err.message.includes('timeout')) {
        console.log('Network timeout detected, saving user data locally');
        
        // Update user context with complete profile data
        const localUser = {
          ...user,
          ...submissionData,
          profileCompleted: true,
          isLocal: true // Mark as locally stored
        };
        
        setUser(localUser);
        
        // Navigate based on user role
        if (submissionData.role === 'donor') {
          console.log('Navigating to DonorDashboard for donor role (local)');
          navigation.navigate('DonorDashboard');
        } else if (submissionData.role === 'hospital') {
          console.log('Navigating to HospitalDashboard for hospital role (local)');
          navigation.navigate('HospitalDashboard');
        } else {
          console.log('Navigating to Home for patient/other role (local)');
          navigation.navigate('Home');
        }
        return;
      }
      
      Alert.alert('Error', err.message || 'Could not save profile');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#1a0000' }} // deep dark red
    >
      <StatusBar barStyle="light-content" backgroundColor="#1a0000" />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <Text style={styles.title}>Complete Your Profile</Text>
          <Text style={styles.subtitle}>Let's get to know you better!</Text>
        </View>
        <View style={styles.buttonRow}>
          {['patient', 'donor', 'hospital'].map((role) => (
            <TouchableOpacity
              key={role}
              style={[
                styles.roleButton,
                formData.role === role && styles.selectedButton,
              ]}
              onPress={() => handleInputChange('role', role)}
            >
              <Text
                style={[
                  styles.buttonText,
                  formData.role === role && styles.selectedText,
                ]}
              >
                {role.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.card}>
        {formData.role === 'donor' && (
          <>
            <Text style={styles.sectionTitle}>Donor Details</Text>
            <TextInput
              placeholder="Full Name"
              value={formData.fullName || ''}
              onChangeText={val => handleInputChange('fullName', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Age (optional)"
              value={formData.age || ''}
              onChangeText={val => handleInputChange('age', val)}
              style={styles.input}
              keyboardType="numeric"
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Phone Number (OTP verified)"
              value={formData.phoneNumber || ''}
              onChangeText={val => handleInputChange('phoneNumber', val)}
              style={styles.input}
              keyboardType="phone-pad"
              placeholderTextColor="#888"
            />
            <Text style={styles.label}>Blood Group</Text>
            <DropDownPicker
              open={bloodGroupOpen}
              value={formData.bloodGroup}
              items={bloodGroupItems}
              setOpen={setBloodGroupOpen}
              setValue={val => handleInputChange('bloodGroup', val())}
              setItems={() => {}}
              placeholder="Select Blood Group"
              style={{ marginBottom: 16 }}
              zIndex={3000}
            />
            <Text style={styles.label}>Gender</Text>
            <DropDownPicker
              open={genderOpen}
              value={formData.gender}
              items={genderItems}
              setOpen={setGenderOpen}
              setValue={val => handleInputChange('gender', val())}
              setItems={() => {}}
              placeholder="Select Gender"
              style={{ marginBottom: 16 }}
              zIndex={2000}
            />
            
            {/* Location Information */}
            <Text style={styles.sectionTitle}>Location Information</Text>
            <TextInput
              placeholder="Pincode *"
              value={formData.pincode || ''}
              onChangeText={val => handleInputChange('pincode', val)}
              style={styles.input}
              keyboardType="numeric"
              placeholderTextColor="#888"
              maxLength={6}
            />
            <TextInput
              placeholder="City *"
              value={formData.city || ''}
              onChangeText={val => handleInputChange('city', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="State (optional)"
              value={formData.state || ''}
              onChangeText={val => handleInputChange('state', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            
            {/* Donor-specific questions */}
            <Text style={styles.label}>Have you donated blood before?</Text>
            <DropDownPicker
              open={donatedBeforeOpen}
              value={formData.donatedBefore}
              items={yesNoItems}
              setOpen={setDonatedBeforeOpen}
              setValue={val => handleInputChange('donatedBefore', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1800}
            />
            {formData.donatedBefore === 'yes' && (
              <>
                <TextInput
                  placeholder="How many times? (optional)"
                  value={formData.timesDonated || ''}
                  onChangeText={val => handleInputChange('timesDonated', val)}
                  style={styles.input}
                  keyboardType="numeric"
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Last date of donation (YYYY-MM-DD)"
                  value={formData.lastDonationDate || ''}
                  onChangeText={val => handleInputChange('lastDonationDate', val)}
                  style={styles.input}
                  placeholderTextColor="#888"
                />
                <TextInput
                  placeholder="Reason for donation (e.g., Helping Thalassemia patients, social cause, etc.)"
                  value={formData.donationReason || ''}
                  onChangeText={val => handleInputChange('donationReason', val)}
                  style={styles.input}
                  placeholderTextColor="#888"
                />
              </>
            )}
            <Text style={styles.label}>Any chronic illness or medications?</Text>
            <DropDownPicker
              open={chronicIllnessOpen}
              value={formData.chronicIllness}
              items={yesNoItems}
              setOpen={setChronicIllnessOpen}
              setValue={val => handleInputChange('chronicIllness', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1700}
            />
            {formData.chronicIllness === 'yes' && (
              <TextInput
                placeholder="Please specify illness or medication"
                value={formData.illnessDetails || ''}
                onChangeText={val => handleInputChange('illnessDetails', val)}
                style={styles.input}
                placeholderTextColor="#888"
              />
            )}
            <Text style={styles.label}>Willing to donate regularly?</Text>
            <DropDownPicker
              open={regularDonationOpen}
              value={formData.regularDonation}
              items={yesNoItems}
              setOpen={setRegularDonationOpen}
              setValue={val => handleInputChange('regularDonation', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1600}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
              <TouchableOpacity
                onPress={() => handleInputChange('consent', !formData.consent)}
                style={{
                  width: 24,
                  height: 24,
                  borderWidth: 1,
                  borderColor: '#c0392b',
                  borderRadius: 4,
                  backgroundColor: formData.consent ? '#c0392b' : '#fff',
                  marginRight: 10,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {formData.consent && <View style={{ width: 14, height: 14, backgroundColor: '#fff', borderRadius: 2 }} />}
              </TouchableOpacity>
              <Text style={{ color: '#fff', fontSize: 15 }}>
                I consent to share my data with patients (required)
              </Text>
            </View>
          </>
        )}
        {formData.role === 'hospital' && (
          <>
            <Text style={styles.sectionTitle}>Hospital Details</Text>
            <TextInput
              placeholder="Hospital Name *"
              value={formData.hospitalName}
              onChangeText={(val) => handleInputChange('hospitalName', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Hospital Address *"
              value={formData.address || ''}
              onChangeText={(val) => handleInputChange('address', val)}
              style={styles.input}
              placeholderTextColor="#888"
              multiline
            />
            
            {/* Location Information */}
            <Text style={styles.sectionTitle}>Location Information</Text>
            <TextInput
              placeholder="City *"
              value={formData.city || ''}
              onChangeText={val => handleInputChange('city', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="State *"
              value={formData.state || ''}
              onChangeText={val => handleInputChange('state', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Pincode *"
              value={formData.pincode || ''}
              onChangeText={val => handleInputChange('pincode', val)}
              style={styles.input}
              keyboardType="numeric"
              placeholderTextColor="#888"
              maxLength={6}
            />
            
            <TextInput
              placeholder="License Number *"
              value={formData.licenseNumber}
              onChangeText={(val) => handleInputChange('licenseNumber', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            
            <Text style={styles.label}>Hospital Type</Text>
            <DropDownPicker
              open={hospitalTypeOpen}
              value={formData.hospitalType}
              items={hospitalTypeItems}
              setOpen={setHospitalTypeOpen}
              setValue={val => handleInputChange('hospitalType', val())}
              setItems={() => {}}
              placeholder="Select Hospital Type"
              style={{ marginBottom: 16 }}
              zIndex={2500}
            />
            
            <Text style={styles.label}>Hospital Category</Text>
            <DropDownPicker
              open={hospitalCategoryOpen}
              value={formData.hospitalCategory}
              items={hospitalCategoryItems}
              setOpen={setHospitalCategoryOpen}
              setValue={val => handleInputChange('hospitalCategory', val())}
              setItems={() => {}}
              placeholder="Select Hospital Category"
              style={{ marginBottom: 16 }}
              zIndex={2400}
            />
            
            {/* Contact Information */}
            <Text style={styles.sectionTitle}>Contact Information</Text>
            <TextInput
              placeholder="Contact Person Name *"
              value={formData.contactPerson || ''}
              onChangeText={(val) => handleInputChange('contactPerson', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Contact Email *"
              value={formData.contactEmail || ''}
              onChangeText={(val) => handleInputChange('contactEmail', val)}
              style={styles.input}
              placeholderTextColor="#888"
              keyboardType="email-address"
            />
            <TextInput
              placeholder="Contact Phone *"
              value={formData.contactPhone || ''}
              onChangeText={(val) => handleInputChange('contactPhone', val)}
              style={styles.input}
              placeholderTextColor="#888"
              keyboardType="phone-pad"
            />
            
            {/* Thalassemia-specific questions */}
            <Text style={styles.sectionTitle}>Thalassemia Care</Text>
            <Text style={styles.label}>Do you currently treat Thalassemia patients?</Text>
            <DropDownPicker
              open={treatsThalassemiaOpen}
              value={formData.treatsThalassemia}
              items={yesNoItems}
              setOpen={setTreatsThalassemiaOpen}
              setValue={val => handleInputChange('treatsThalassemia', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={2300}
            />
            
            {formData.treatsThalassemia === 'yes' && (
              <>
                <Text style={styles.label}>How many Thalassemia patients do you manage per month?</Text>
                <DropDownPicker
                  open={patientVolumeOpen}
                  value={formData.patientVolume}
                  items={patientVolumeItems}
                  setOpen={setPatientVolumeOpen}
                  setValue={val => handleInputChange('patientVolume', val())}
                  setItems={() => {}}
                  placeholder="Select Range"
                  style={{ marginBottom: 16 }}
                  zIndex={2200}
                />
              </>
            )}
            
            <Text style={styles.label}>Services Available (Check all that apply):</Text>
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                onPress={() => handleInputChange('hasBloodBank', !formData.hasBloodBank)}
                style={styles.checkboxRow}
              >
                <View style={[styles.checkbox, formData.hasBloodBank && styles.checkboxChecked]}>
                  {formData.hasBloodBank && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Blood Bank</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => handleInputChange('hasEmergencyServices', !formData.hasEmergencyServices)}
                style={styles.checkboxRow}
              >
                <View style={[styles.checkbox, formData.hasEmergencyServices && styles.checkboxChecked]}>
                  {formData.hasEmergencyServices && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Emergency Services</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => handleInputChange('hasAmbulanceService', !formData.hasAmbulanceService)}
                style={styles.checkboxRow}
              >
                <View style={[styles.checkbox, formData.hasAmbulanceService && styles.checkboxChecked]}>
                  {formData.hasAmbulanceService && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Ambulance Service</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => handleInputChange('hasCrossmatchingLab', !formData.hasCrossmatchingLab)}
                style={styles.checkboxRow}
              >
                <View style={[styles.checkbox, formData.hasCrossmatchingLab && styles.checkboxChecked]}>
                  {formData.hasCrossmatchingLab && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Crossmatching Lab</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => handleInputChange('acceptsInsurance', !formData.acceptsInsurance)}
                style={styles.checkboxRow}
              >
                <View style={[styles.checkbox, formData.acceptsInsurance && styles.checkboxChecked]}>
                  {formData.acceptsInsurance && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Accepts Insurance</Text>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Do you want to receive donor alerts for Thalassemia patients?</Text>
            <DropDownPicker
              open={wantAlertsOpen}
              value={formData.wantAlerts}
              items={yesNoItems}
              setOpen={setWantAlertsOpen}
              setValue={val => handleInputChange('wantAlerts', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={2100}
            />
            
            <TextInput
              placeholder="Special Notes (Optional)"
              value={formData.specialNotes || ''}
              onChangeText={(val) => handleInputChange('specialNotes', val)}
              style={[styles.input, { height: 80 }]}
              placeholderTextColor="#888"
              multiline
              numberOfLines={4}
            />
          </>
        )}
        {formData.role === 'patient' && (
          <>
            <Text style={styles.sectionTitle}>Patient Details</Text>
            <Text style={styles.label}>Blood Group</Text>
            <DropDownPicker
              open={bloodGroupOpen}
              value={formData.bloodGroup}
              items={bloodGroupItems}
              setOpen={setBloodGroupOpen}
              setValue={val => handleInputChange('bloodGroup', val())}
              setItems={() => {}}
              placeholder="Select Blood Group"
              style={{ marginBottom: 16 }}
              zIndex={3000}
            />
            <Text style={styles.label}>Gender</Text>
            <DropDownPicker
              open={genderOpen}
              value={formData.gender}
              items={genderItems}
              setOpen={setGenderOpen}
              setValue={val => handleInputChange('gender', val())}
              setItems={() => {}}
              placeholder="Select Gender"
              style={{ marginBottom: 16 }}
              zIndex={2000}
            />
            
            {/* Location Information */}
            <Text style={styles.sectionTitle}>Location Information</Text>
            <TextInput
              placeholder="Pincode *"
              value={formData.pincode || ''}
              onChangeText={val => handleInputChange('pincode', val)}
              style={styles.input}
              keyboardType="numeric"
              placeholderTextColor="#888"
              maxLength={6}
            />
            <TextInput
              placeholder="City *"
              value={formData.city || ''}
              onChangeText={val => handleInputChange('city', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="State (optional)"
              value={formData.state || ''}
              onChangeText={val => handleInputChange('state', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            
            {/* Patient-specific questions */}
            <TextInput
              placeholder="Diagnosis (Type of Thalassemia)"
              value={formData.diagnosis || ''}
              onChangeText={val => handleInputChange('diagnosis', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <TextInput
              placeholder="Since when diagnosed? (YYYY-MM-DD or duration)"
              value={formData.diagnosedSince || ''}
              onChangeText={val => handleInputChange('diagnosedSince', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <Text style={styles.label}>Frequency of transfusions</Text>
            <DropDownPicker
              open={transfusionFreqOpen}
              value={formData.transfusionFreq}
              items={transfusionFreqItems}
              setOpen={setTransfusionFreqOpen}
              setValue={val => handleInputChange('transfusionFreq', val())}
              setItems={() => {}}
              placeholder="Select Frequency"
              style={{ marginBottom: 16 }}
              zIndex={1500}
            />
            <TextInput
              placeholder="Date of last transfusion (YYYY-MM-DD)"
              value={formData.lastTransfusion || ''}
              onChangeText={val => handleInputChange('lastTransfusion', val)}
              style={styles.input}
              placeholderTextColor="#888"
            />
            <Text style={styles.label}>Have you received transfusions before?</Text>
            <DropDownPicker
              open={receivedTransfusionsOpen}
              value={formData.receivedTransfusions}
              items={yesNoItems}
              setOpen={setReceivedTransfusionsOpen}
              setValue={val => handleInputChange('receivedTransfusions', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1400}
            />
            {formData.receivedTransfusions === 'yes' && (
              <TextInput
                placeholder="How many times? (optional)"
                value={formData.transfusionCount || ''}
                onChangeText={val => handleInputChange('transfusionCount', val)}
                style={styles.input}
                keyboardType="numeric"
                placeholderTextColor="#888"
              />
            )}
            <Text style={styles.label}>Any iron chelation therapy ongoing?</Text>
            <DropDownPicker
              open={chelationTherapyOpen}
              value={formData.chelationTherapy}
              items={yesNoItems}
              setOpen={setChelationTherapyOpen}
              setValue={val => handleInputChange('chelationTherapy', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1300}
            />
            {formData.chelationTherapy === 'yes' && (
              <TextInput
                placeholder="Drug name (optional)"
                value={formData.chelationDrug || ''}
                onChangeText={val => handleInputChange('chelationDrug', val)}
                style={styles.input}
                placeholderTextColor="#888"
              />
            )}
            <Text style={styles.label}>Any complications?</Text>
            <DropDownPicker
              open={complicationsOpen}
              value={formData.complications}
              items={yesNoItems}
              setOpen={setComplicationsOpen}
              setValue={val => handleInputChange('complications', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1200}
            />
            {formData.complications === 'yes' && (
              <TextInput
                placeholder="Describe complications (optional)"
                value={formData.complicationDetails || ''}
                onChangeText={val => handleInputChange('complicationDetails', val)}
                style={styles.input}
                placeholderTextColor="#888"
              />
            )}
            <Text style={styles.label}>Urgency Level</Text>
            <DropDownPicker
              open={urgencyOpen}
              value={formData.urgencyLevel}
              items={urgencyItems}
              setOpen={setUrgencyOpen}
              setValue={val => handleInputChange('urgencyLevel', val())}
              setItems={() => {}}
              placeholder="Select Urgency"
              style={{ marginBottom: 16 }}
              zIndex={1100}
            />
            <Text style={styles.label}>Do you have a regular donor?</Text>
            <DropDownPicker
              open={regularDonorOpen}
              value={formData.regularDonor}
              items={yesNoItems}
              setOpen={setRegularDonorOpen}
              setValue={val => handleInputChange('regularDonor', val())}
              setItems={() => {}}
              placeholder="Select"
              style={{ marginBottom: 16 }}
              zIndex={1000}
            />
            <TextInput
              placeholder="Additional Notes (optional)"
              value={formData.additionalNotes || ''}
              onChangeText={val => handleInputChange('additionalNotes', val)}
              style={styles.input}
              multiline
              placeholderTextColor="#888"
            />
          </>
        )}
        </View>
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Text style={styles.submitButtonText}>Complete Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: 'transparent',
    flexGrow: 1,
    minHeight: '100%',
    alignItems: 'center',
  },
  headerCard: {
    width: '100%',
    backgroundColor: '#18181a',
    borderRadius: 24,
    padding: 24,
    marginBottom: 18,
    alignItems: 'center',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: '#c0392b',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: '#f44336',
    marginBottom: 2,
    fontWeight: '500',
  },
  card: {
    width: '100%',
    backgroundColor: '#18181a',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: '#c0392b',
  },
  roleButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    borderRadius: 16,
    paddingVertical: 14,
    marginHorizontal: 6,
    backgroundColor: '#18181a',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 2,
  },
  selectedButton: {
    backgroundColor: '#c0392b',
    borderColor: '#f44336',
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 1,
  },
  selectedText: {
    color: '#fff',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
    marginTop: 8,
    width: '100%',
  },
  submitButton: {
    backgroundColor: '#c0392b',
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 12,
    marginBottom: 24,
    width: '100%',
    shadowColor: '#f44336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },
  submitButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 20,
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 18,
    marginTop: 28,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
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
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f44336',
    marginTop: 12,
    marginBottom: 4,
  },
  pickerWrapper: {
    borderWidth: 1.2,
    borderColor: '#c0392b',
    borderRadius: 10,
    overflow: 'hidden',
    marginVertical: 8,
    backgroundColor: '#222',
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#fff',
    backgroundColor: '#222',
  },
  checkboxContainer: {
    marginVertical: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    borderRadius: 4,
    backgroundColor: '#222',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#c0392b',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
  },
});
