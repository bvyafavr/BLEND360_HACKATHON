// import { Camera } from 'expo-camera';
// import { useEffect, useState } from 'react';
// import {
//     Alert,
//     Modal,
//     ScrollView,
//     StyleSheet,
//     Text,
//     TextInput,
//     TouchableOpacity,
//     View,
// } from 'react-native';
// import { useUser } from '../App';
// import { API_ENDPOINTS } from '../constants/ApiConfig';

// const HospitalQRScanner = ({ navigation }) => {
//   const { user } = useUser();
//   const [hasPermission, setHasPermission] = useState(null);
//   const [scanned, setScanned] = useState(false);
//   const [showDonationForm, setShowDonationForm] = useState(false);
//   const [donorData, setDonorData] = useState(null);
//   const [formData, setFormData] = useState({
//     bloodType: '',
//     donationType: '',
//     quantity: '',
//     notes: '',
//   });

//   useEffect(() => {
//     getCameraPermissions();
//   }, []);

//   const getCameraPermissions = async () => {
//     const { status } = await Camera.requestCameraPermissionsAsync();
//     setHasPermission(status === 'granted');
//   };

//   const handleBarCodeScanned = ({ type, data }) => {
//     setScanned(true);
//     try {
//       const qrData = JSON.parse(data);
//       console.log('Scanned QR data:', qrData);
      
//       if (qrData.donorId && qrData.fullName) {
//         setDonorData(qrData);
//         setShowDonationForm(true);
//       } else {
//         Alert.alert('Invalid QR Code', 'This QR code does not contain valid donor information.');
//         setScanned(false);
//       }
//     } catch (error) {
//       console.error('Error parsing QR code:', error);
//       Alert.alert('Invalid QR Code', 'Could not read QR code data.');
//       setScanned(false);
//     }
//   };

//   const resetScanner = () => {
//     setScanned(false);
//     setShowDonationForm(false);
//     setDonorData(null);
//     setFormData({
//       bloodType: '',
//       donationType: '',
//       quantity: '',
//       notes: '',
//     });
//   };

//   const calculateSanjivaniPoints = (donationType) => {
//     const pointsMap = {
//       'Whole Blood': 10,
//       'Platelets': 15,
//       'Plasma': 12,
//       'Double Red Cells': 20,
//       'Power Red': 18,
//       'Apheresis': 25,
//     };
//     return pointsMap[donationType] || 10;
//   };

//   const submitDonation = async () => {
//     if (!formData.bloodType || !formData.donationType) {
//       Alert.alert('Missing Information', 'Please select blood type and donation type.');
//       return;
//     }

//     try {
//       const donationData = {
//         donorId: donorData.donorId,
//         donorName: donorData.fullName,
//         bloodType: formData.bloodType,
//         donationType: formData.donationType,
//         quantity: formData.quantity || '450ml',
//         notes: formData.notes,
//         hospitalId: user?.hospitalId || 'demo_hospital',
//         verifiedBy: user?.fullName || 'Hospital Staff',
//         date: new Date().toISOString(),
//         sanjivaniPoints: calculateSanjivaniPoints(formData.donationType),
//       };

//       console.log('Submitting donation:', donationData);

//       // In demo mode, just show success
//       if (!API_ENDPOINTS.VERIFY_DONATION) {
//         Alert.alert(
//           'Donation Recorded!',
//           `Successfully recorded donation for ${donorData.fullName}.\n\nPoints Awarded: ${donationData.sanjivaniPoints} Sanjivani Points`,
//           [{ text: 'OK', onPress: resetScanner }]
//         );
//         return;
//       }

//       // Real API call
//       const response = await fetch(API_ENDPOINTS.VERIFY_DONATION, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify(donationData),
//       });

//       if (response.ok) {
//         Alert.alert(
//           'Donation Recorded!',
//           `Successfully recorded donation for ${donorData.fullName}.\n\nPoints Awarded: ${donationData.sanjivaniPoints} Sanjivani Points`,
//           [{ text: 'OK', onPress: resetScanner }]
//         );
//       } else {
//         throw new Error('Failed to record donation');
//       }
//     } catch (error) {
//       console.error('Error submitting donation:', error);
//       Alert.alert('Error', 'Failed to record donation. Please try again.');
//     }
//   };

//   if (hasPermission === null) {
//     return (
//       <View style={styles.container}>
//         <Text style={styles.title}>Hospital QR Scanner</Text>
//         <View style={styles.permissionContainer}>
//           <Text style={styles.permissionText}>Requesting camera permission...</Text>
//         </View>
//       </View>
//     );
//   }

//   if (hasPermission === false) {
//     return (
//       <View style={styles.container}>
//         <Text style={styles.title}>Hospital QR Scanner</Text>
//         <View style={styles.permissionContainer}>
//           <Text style={styles.permissionText}>No access to camera</Text>
//           <Text style={styles.permissionSubText}>
//             Please enable camera permission in your device settings to scan QR codes.
//           </Text>
//           <TouchableOpacity style={styles.button} onPress={getCameraPermissions}>
//             <Text style={styles.buttonText}>Request Permission</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Hospital QR Scanner</Text>
      
//       <View style={styles.scannerContainer}>
//         <Camera
//           style={styles.camera}
//           facing="back"
//           onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
//           barCodeScannerSettings={{
//             barCodeTypes: ['qr'],
//           }}
//         >
//           <View style={styles.overlay}>
//             <View style={styles.scanFrame} />
//             <Text style={styles.scanText}>
//               Position the QR code within the frame
//             </Text>
//           </View>
//         </Camera>
//       </View>

//       <TouchableOpacity 
//         style={[styles.button, scanned && styles.buttonActive]}
//         onPress={resetScanner}
//       >
//         <Text style={styles.buttonText}>
//           {scanned ? 'Scan Another QR' : 'Reset Scanner'}
//         </Text>
//       </TouchableOpacity>

//       {/* Donation Form Modal */}
//       <Modal
//         visible={showDonationForm}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={resetScanner}
//       >
//         <View style={styles.modalContainer}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalHeader}>Record Donation</Text>
            
//             {donorData && (
//               <View style={styles.donorInfo}>
//                 <Text style={styles.donorInfoText}>👤 {donorData.fullName}</Text>
//                 <Text style={styles.donorInfoText}>🆔 {donorData.donorId}</Text>
//                 <Text style={styles.donorInfoText}>📞 {donorData.phoneNumber}</Text>
//                 <Text style={styles.donorInfoText}>🩸 {donorData.bloodGroup || 'Not specified'}</Text>
//               </View>
//             )}

//             <ScrollView style={styles.formContainer}>
//               <Text style={styles.label}>Blood Type Collected *</Text>
//               <View style={styles.bloodTypeContainer}>
//                 {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
//                   <TouchableOpacity
//                     key={type}
//                     style={[
//                       styles.bloodTypeButton,
//                       formData.bloodType === type && styles.bloodTypeButtonActive
//                     ]}
//                     onPress={() => setFormData({...formData, bloodType: type})}
//                   >
//                     <Text style={[
//                       styles.bloodTypeText,
//                       formData.bloodType === type && styles.bloodTypeTextActive
//                     ]}>
//                       {type}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>

//               <Text style={styles.label}>Donation Type *</Text>
//               <View style={styles.donationTypeContainer}>
//                 {['Whole Blood', 'Platelets', 'Plasma', 'Double Red Cells'].map(type => (
//                   <TouchableOpacity
//                     key={type}
//                     style={[
//                       styles.donationTypeButton,
//                       formData.donationType === type && styles.donationTypeButtonActive
//                     ]}
//                     onPress={() => setFormData({...formData, donationType: type})}
//                   >
//                     <Text style={[
//                       styles.donationTypeText,
//                       formData.donationType === type && styles.donationTypeTextActive
//                     ]}>
//                       {type}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>

//               <Text style={styles.label}>Quantity (optional)</Text>
//               <TextInput
//                 style={styles.input}
//                 placeholder="e.g., 450ml"
//                 placeholderTextColor="#999"
//                 value={formData.quantity}
//                 onChangeText={(text) => setFormData({...formData, quantity: text})}
//               />

//               <Text style={styles.label}>Notes (optional)</Text>
//               <TextInput
//                 style={[styles.input, styles.textArea]}
//                 placeholder="Any additional notes..."
//                 placeholderTextColor="#999"
//                 multiline
//                 value={formData.notes}
//                 onChangeText={(text) => setFormData({...formData, notes: text})}
//               />
//             </ScrollView>

//             <View style={styles.modalButtons}>
//               <TouchableOpacity style={styles.cancelButton} onPress={resetScanner}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.submitButton} onPress={submitDonation}>
//                 <Text style={styles.submitButtonText}>Record Donation</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#121212',
//     padding: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#fff',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   permissionContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
//   permissionText: {
//     color: '#fff',
//     fontSize: 18,
//     textAlign: 'center',
//     marginBottom: 10,
//   },
//   permissionSubText: {
//     color: '#ccc',
//     fontSize: 14,
//     textAlign: 'center',
//     marginBottom: 30,
//   },
//   scannerContainer: {
//     flex: 1,
//     borderRadius: 20,
//     overflow: 'hidden',
//     position: 'relative',
//   },
//   camera: {
//     flex: 1,
//   },
//   overlay: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   scanFrame: {
//     width: 250,
//     height: 250,
//     borderWidth: 3,
//     borderColor: '#f44336',
//     borderRadius: 20,
//     backgroundColor: 'transparent',
//   },
//   scanText: {
//     fontSize: 18,
//     color: '#fff',
//     marginTop: 20,
//     textAlign: 'center',
//     backgroundColor: 'rgba(0,0,0,0.7)',
//     padding: 10,
//     borderRadius: 10,
//   },
//   button: {
//     backgroundColor: '#c0392b',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   buttonActive: {
//     backgroundColor: '#27ae60',
//   },
//   buttonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   modalContainer: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.8)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContent: {
//     backgroundColor: '#18181a',
//     borderRadius: 20,
//     padding: 20,
//     width: '90%',
//     maxHeight: '80%',
//     borderWidth: 2,
//     borderColor: '#c0392b',
//   },
//   modalHeader: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#fff',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   donorInfo: {
//     backgroundColor: '#2a2a2a',
//     borderRadius: 10,
//     padding: 15,
//     marginBottom: 20,
//   },
//   donorInfoText: {
//     color: '#fff',
//     fontSize: 16,
//     marginBottom: 5,
//   },
//   formContainer: {
//     maxHeight: 300,
//   },
//   label: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//     marginBottom: 10,
//     marginTop: 15,
//   },
//   bloodTypeContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//   },
//   bloodTypeButton: {
//     backgroundColor: '#333',
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     borderRadius: 8,
//     marginBottom: 10,
//     width: '22%',
//     alignItems: 'center',
//   },
//   bloodTypeButtonActive: {
//     backgroundColor: '#c0392b',
//   },
//   bloodTypeText: {
//     color: '#ccc',
//     fontSize: 14,
//     fontWeight: '600',
//   },
//   bloodTypeTextActive: {
//     color: '#fff',
//   },
//   donationTypeContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-between',
//   },
//   donationTypeButton: {
//     backgroundColor: '#333',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     marginBottom: 10,
//     width: '48%',
//     alignItems: 'center',
//   },
//   donationTypeButtonActive: {
//     backgroundColor: '#c0392b',
//   },
//   donationTypeText: {
//     color: '#ccc',
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   donationTypeTextActive: {
//     color: '#fff',
//   },
//   input: {
//     backgroundColor: '#333',
//     borderRadius: 10,
//     padding: 12,
//     color: '#fff',
//     fontSize: 16,
//     borderWidth: 1,
//     borderColor: '#555',
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: 'top',
//   },
//   modalButtons: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginTop: 20,
//   },
//   cancelButton: {
//     backgroundColor: '#666',
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 10,
//     flex: 0.45,
//   },
//   cancelButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//     textAlign: 'center',
//   },
//   submitButton: {
//     backgroundColor: '#c0392b',
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 10,
//     flex: 0.45,
//   },
//   submitButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//     textAlign: 'center',
//   },
// });

// export default HospitalQRScanner;



import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// ✅ Use the modern CameraView + hook (avoids "Element type is invalid" crash)
import { CameraView, useCameraPermissions } from 'expo-camera';

import { useUser } from '../App';
import { API_ENDPOINTS } from '../constants/ApiConfig';

const HospitalQRScanner = ({ navigation }) => {
  const { user } = useUser();

  // Permission via hook
  const [permission, requestPermission] = useCameraPermissions();
  const [hasPermission, setHasPermission] = useState(null);

  const [scanned, setScanned] = useState(false);
  const [showDonationForm, setShowDonationForm] = useState(false);
  const [donorData, setDonorData] = useState(null);
  const [formData, setFormData] = useState({
    bloodType: '',
    donationType: '',
    quantity: '',
    notes: '',
  });

  useEffect(() => {
    getCameraPermissions();
  }, []);

  const getCameraPermissions = async () => {
    const res = await requestPermission();
    setHasPermission(res?.granted ?? false);
  };

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    try {
      const qrData = JSON.parse(data);
      console.log('Scanned QR data:', qrData);

      if (qrData.donorId && qrData.fullName) {
        setDonorData(qrData);
        setShowDonationForm(true);
      } else {
        Alert.alert('Invalid QR Code', 'This QR code does not contain valid donor information.');
        setScanned(false);
      }
    } catch (error) {
      console.error('Error parsing QR code:', error);
      Alert.alert('Invalid QR Code', 'Could not read QR code data.');
      setScanned(false);
    }
  };

  const resetScanner = () => {
    setScanned(false);
    setShowDonationForm(false);
    setDonorData(null);
    setFormData({
      bloodType: '',
      donationType: '',
      quantity: '',
      notes: '',
    });
  };

  const calculateSanjivaniPoints = (donationType) => {
    const pointsMap = {
      'Whole Blood': 10,
      'Platelets': 15,
      'Plasma': 12,
      'Double Red Cells': 20,
      'Power Red': 18,
      'Apheresis': 25,
    };
    return pointsMap[donationType] || 10;
  };

  const submitDonation = async () => {
    if (!formData.bloodType || !formData.donationType) {
      Alert.alert('Missing Information', 'Please select blood type and donation type.');
      return;
    }

    try {
      const donationData = {
        donorId: donorData.donorId,
        donorName: donorData.fullName,
        bloodType: formData.bloodType,
        donationType: formData.donationType,
        quantity: formData.quantity || '450ml',
        notes: formData.notes,
        hospitalId: user?.hospitalId || 'demo_hospital',
        verifiedBy: user?.fullName || 'Hospital Staff',
        date: new Date().toISOString(),
        sanjivaniPoints: calculateSanjivaniPoints(formData.donationType),
      };

      console.log('Submitting donation:', donationData);

      // In demo mode, just show success
      if (!API_ENDPOINTS.VERIFY_DONATION) {
        Alert.alert(
          'Donation Recorded!',
          `Successfully recorded donation for ${donorData.fullName}.\n\nPoints Awarded: ${donationData.sanjivaniPoints} Sanjivani Points`,
          [{ text: 'OK', onPress: resetScanner }]
        );
        return;
      }

      // Real API call
      const response = await fetch(API_ENDPOINTS.VERIFY_DONATION, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(donationData),
      });

      if (response.ok) {
        Alert.alert(
          'Donation Recorded!',
          `Successfully recorded donation for ${donorData.fullName}.\n\nPoints Awarded: ${donationData.sanjivaniPoints} Sanjivani Points`,
          [{ text: 'OK', onPress: resetScanner }]
        );
      } else {
        throw new Error('Failed to record donation');
      }
    } catch (error) {
      console.error('Error submitting donation:', error);
      Alert.alert('Error', 'Failed to record donation. Please try again.');
    }
  };

  // Handle permission UI
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Hospital QR Scanner</Text>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Hospital QR Scanner</Text>
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>No access to camera</Text>
          <Text style={styles.permissionSubText}>
            Please enable camera permission in your device settings to scan QR codes.
          </Text>
          <TouchableOpacity style={styles.button} onPress={getCameraPermissions}>
            <Text style={styles.buttonText}>Request Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hospital QR Scanner</Text>

      <View style={styles.scannerContainer}>
        {/* ✅ CameraView replaces <Camera />; prop is onBarcodeScanned + barcodeScannerSettings */}
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.scanText}>
              Position the QR code within the frame
            </Text>
          </View>
        </CameraView>
      </View>

      <TouchableOpacity
        style={[styles.button, scanned && styles.buttonActive]}
        onPress={resetScanner}
      >
        <Text style={styles.buttonText}>
          {scanned ? 'Scan Another QR' : 'Reset Scanner'}
        </Text>
      </TouchableOpacity>

      {/* Donation Form Modal */}
      <Modal
        visible={showDonationForm}
        animationType="slide"
        transparent={true}
        onRequestClose={resetScanner}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Record Donation</Text>

            {donorData && (
              <View style={styles.donorInfo}>
                <Text style={styles.donorInfoText}>👤 {donorData.fullName}</Text>
                <Text style={styles.donorInfoText}>🆔 {donorData.donorId}</Text>
                <Text style={styles.donorInfoText}>📞 {donorData.phoneNumber}</Text>
                <Text style={styles.donorInfoText}>🩸 {donorData.bloodGroup || 'Not specified'}</Text>
              </View>
            )}

            <ScrollView style={styles.formContainer}>
              <Text style={styles.label}>Blood Type Collected *</Text>
              <View style={styles.bloodTypeContainer}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.bloodTypeButton,
                      formData.bloodType === type && styles.bloodTypeButtonActive
                    ]}
                    onPress={() => setFormData({ ...formData, bloodType: type })}
                  >
                    <Text
                      style={[
                        styles.bloodTypeText,
                        formData.bloodType === type && styles.bloodTypeTextActive
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Donation Type *</Text>
              <View style={styles.donationTypeContainer}>
                {['Whole Blood', 'Platelets', 'Plasma', 'Double Red Cells'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.donationTypeButton,
                      formData.donationType === type && styles.donationTypeButtonActive
                    ]}
                    onPress={() => setFormData({ ...formData, donationType: type })}
                  >
                    <Text
                      style={[
                        styles.donationTypeText,
                        formData.donationType === type && styles.donationTypeTextActive
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Quantity (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 450ml"
                placeholderTextColor="#999"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
              />

              <Text style={styles.label}>Notes (optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Any additional notes..."
                placeholderTextColor="#999"
                multiline
                value={formData.notes}
                onChangeText={(text) => setFormData({ ...formData, notes: text })}
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={resetScanner}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={submitDonation}>
                <Text style={styles.submitButtonText}>Record Donation</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  permissionText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
  },
  permissionSubText: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  scannerContainer: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#f44336',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  scanText: {
    fontSize: 18,
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 10,
  },
  button: {
    backgroundColor: '#c0392b',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonActive: {
    backgroundColor: '#27ae60',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#18181a',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
    borderWidth: 2,
    borderColor: '#c0392b',
  },
  modalHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  donorInfo: {
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  donorInfoText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 5,
  },
  formContainer: {
    maxHeight: 300,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 15,
  },
  bloodTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bloodTypeButton: {
    backgroundColor: '#333',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 10,
    width: '22%',
    alignItems: 'center',
  },
  bloodTypeButtonActive: {
    backgroundColor: '#c0392b',
  },
  bloodTypeText: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '600',
  },
  bloodTypeTextActive: {
    color: '#fff',
  },
  donationTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  donationTypeButton: {
    backgroundColor: '#333',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 10,
    width: '48%',
    alignItems: 'center',
  },
  donationTypeButtonActive: {
    backgroundColor: '#c0392b',
  },
  donationTypeText: {
    color: '#ccc',
    fontSize: 12,
    fontWeight: '600',
  },
  donationTypeTextActive: {
    color: '#fff',
  },
  input: {
    backgroundColor: '#333',
    borderRadius: 10,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#555',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#666',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    flex: 0.45,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#c0392b',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    flex: 0.45,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default HospitalQRScanner;
