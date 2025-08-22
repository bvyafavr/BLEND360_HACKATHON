import { useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useUser } from '../App';

const QRDonorScreen = ({ navigation }) => {
  const { user } = useUser();
  const [qrData, setQrData] = useState('');
  const [donorId, setDonorId] = useState('');

  useEffect(() => {
    generateQRData();
  }, [user]);

  const generateQRData = () => {
    // Generate unique donor ID based on phone number and current timestamp
    const uniqueDonorId = `D${user?.phoneNumber?.slice(-4) || '0000'}_${Date.now().toString().slice(-6)}`;
    
    // Create QR data with donor information
    const qrDataObject = {
      donorId: uniqueDonorId,
      phoneNumber: user?.phoneNumber,
      fullName: user?.fullName,
      bloodGroup: user?.bloodGroup,
      city: user?.city,
      pincode: user?.pincode,
      isDemo: user?.isDemo || false,
      timestamp: Date.now(),
      sessionToken: `TOKEN_${Date.now()}_${Math.random().toString(36).substring(7)}`
    };

    setDonorId(uniqueDonorId);
    setQrData(JSON.stringify(qrDataObject));
  };

  const shareQRCode = async () => {
    try {
      await Share.share({
        message: `My RaktBeej Donor ID: ${donorId}\nScan this QR code to verify my blood donation!`,
        title: 'RaktBeej Donor QR Code'
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  const showDonorInfo = () => {
    Alert.alert(
      'Donor Information',
      `Donor ID: ${donorId}\nName: ${user?.fullName}\nBlood Group: ${user?.bloodGroup || 'Not set'}\nPhone: ${user?.phoneNumber}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your Donor QR Code</Text>
      
      <View style={styles.qrContainer}>
        <View style={styles.qrWrapper}>
          {qrData ? (
            <QRCode
              value={qrData}
              size={250}
              color="#000"
              backgroundColor="#fff"
              logo={require('../assets/images/icon.png')} // Your app logo
              logoSize={40}
              logoBackgroundColor="white"
              logoMargin={5}
            />
          ) : (
            <Text style={styles.loading}>Generating QR Code...</Text>
          )}
        </View>
        
        <View style={styles.donorIdContainer}>
          <Text style={styles.donorIdLabel}>Donor ID</Text>
          <Text style={styles.donorId}>{donorId}</Text>
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>📋 How to Use</Text>
        <Text style={styles.infoText}>• Show this QR code to hospital staff during donation</Text>
        <Text style={styles.infoText}>• They will scan it to verify your identity</Text>
        <Text style={styles.infoText}>• Sanjivani Points will be credited automatically</Text>
        <Text style={styles.infoText}>• Each donation earns you 500+ points!</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={generateQRData}>
          <Text style={styles.buttonText}>🔄 Refresh QR Code</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={shareQRCode}>
          <Text style={styles.buttonText}>📤 Share QR Code</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={showDonorInfo}>
          <Text style={styles.buttonText}>ℹ️ Donor Info</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  qrContainer: {
    backgroundColor: '#18181a',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 2,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  qrWrapper: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  loading: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  donorIdContainer: {
    alignItems: 'center',
  },
  donorIdLabel: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 5,
  },
  donorId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f44336',
    letterSpacing: 1,
  },
  infoContainer: {
    backgroundColor: '#18181a',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f44336',
    marginBottom: 15,
  },
  infoText: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 8,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#c0392b',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    marginHorizontal: 5,
    marginVertical: 5,
    minWidth: 100,
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QRDonorScreen;
