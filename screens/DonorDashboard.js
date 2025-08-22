import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useUser } from '../App';

export default function DonorDashboard({ navigation, route }) {
  const { user, userRequests } = useUser();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [userRequests]); // Re-run when userRequests changes

  const fetchRequests = async () => {
    try {
      setLoading(true);
      
      // For demo accounts, provide mock nearby requests
      if (user?.isDemo) {
        console.log('Demo donor account detected, showing mock nearby requests');
        
        // Mock blood requests for demo purposes
        const mockRequests = [
          {
            _id: 'demo-1',
            patientName: 'Emergency Patient',
            bloodGroup: 'B+',
            requiredUnits: 2,
            urgency: 'Emergency',
            city: user?.city || 'Chennai',
            pincode: user?.pincode || '632014',
            hospitalName: 'City General Hospital',
            status: 'Pending',
            dateNeeded: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            notes: 'Urgent surgery required',
            phoneNumber: '9876543210'
          },
          {
            _id: 'demo-2',
            patientName: 'Critical Care Patient',
            bloodGroup: 'O+',
            requiredUnits: 1,
            urgency: 'Urgent',
            city: user?.city || 'Chennai',
            pincode: user?.pincode || '632014',
            hospitalName: 'Metro Medical Center',
            status: 'Pending',
            dateNeeded: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
            notes: 'Post-operative care',
            phoneNumber: '9876543211'
          },
          {
            _id: 'demo-3',
            patientName: 'Scheduled Surgery Patient',
            bloodGroup: 'A+',
            requiredUnits: 1,
            urgency: 'Normal',
            city: user?.city || 'Chennai',
            pincode: user?.pincode || '632014',
            hospitalName: 'Regional Hospital',
            status: 'Pending',
            dateNeeded: new Date(Date.now() + 259200000).toISOString(), // In 3 days
            notes: 'Elective procedure',
            phoneNumber: '9876543212'
          }
        ];
        
        // Also include any real user requests from local storage
        const currentRequests = userRequests || [];
        const allRequests = [...mockRequests, ...currentRequests];
        
        setRequests(allRequests);
        setError(null);
        setLoading(false);
        return;
      }
      
      // Use donor's pincode and city to find nearby requests
      const { pincode, city } = user;
      if (!pincode && !city) {
        setError('Please update your profile with pincode and city information');
        setLoading(false);
        return;
      }
      
      let queryParams = '';
      if (pincode) {
        queryParams = `pincode=${encodeURIComponent(pincode)}`;
        if (city) {
          queryParams += `&city=${encodeURIComponent(city)}`;
        }
      } else if (city) {
        queryParams = `city=${encodeURIComponent(city)}`;
      }
      
      const res = await fetch(`http://172.16.45.196:5004/api/blood-requests/nearby?${queryParams}`);
      const data = await res.json();
      setRequests(data.requests || []);
      setError(null);
    } catch (e) {
      console.error('Fetch nearby requests error:', e);
      
      // For network timeouts, show local requests as fallback
      if (e.message.includes('Network request timed out') || e.message.includes('timeout')) {
        console.log('Network timeout, showing local requests as fallback');
        const currentRequests = userRequests || [];
        setRequests(currentRequests);
        setError('Showing local requests due to network issues');
      } else {
        setError('Failed to fetch blood requests');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <Text style={styles.header}>Donor Dashboard</Text>
      
      {/* Navigation Buttons Grid */}
      <View style={styles.buttonGrid}>
        <TouchableOpacity 
          style={styles.gridButton}
          onPress={() => navigation.navigate('QRDonorScreen')}
        >
          <Text style={styles.buttonIcon}>📱</Text>
          <Text style={styles.buttonText}>My QR Code</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.gridButton}
          onPress={() => navigation.navigate('DonorScore')}
        >
          <Text style={styles.buttonIcon}>⭐</Text>
          <Text style={styles.buttonText}>Sanjivani Points</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.gridButton}
          onPress={() => navigation.navigate('ChatBot')}
        >
          <Text style={styles.buttonIcon}>🤖</Text>
          <Text style={styles.buttonText}>Ask Raktveer</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.gridButton}
          onPress={() => navigation.navigate('MyDonations')}
        >
          <Text style={styles.buttonIcon}>🩸</Text>
          <Text style={styles.buttonText}>My Donations</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionHeader}>Nearby Blood Requests</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#f44336" style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : requests.length === 0 ? (
        <Text style={styles.noPatients}>No blood requests found nearby.</Text>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          {requests.map((req, idx) => (
            <View key={req._id || idx} style={styles.card}>
              <Text style={styles.name}>🧍 {req.patientName || req.patient?.fullName || 'Unknown'}</Text>
              <Text style={styles.detail}>🩸 Blood Group: <Text style={styles.value}>{req.bloodGroup || 'N/A'}</Text></Text>
              <Text style={styles.detail}>⚠️ Urgency: <Text style={[styles.value, { color: '#f44336' }]}>{req.urgency || 'N/A'}</Text></Text>
              <Text style={styles.detail}>📅 Needed: <Text style={styles.value}>{req.dateNeeded ? new Date(req.dateNeeded).toDateString() : 'N/A'}</Text></Text>
              <Text style={styles.detail}>🏥 Hospital: <Text style={styles.value}>{req.hospitalName || 'N/A'}</Text></Text>
              <Text style={styles.detail}>📍 Pincode: <Text style={styles.value}>{req.pincode || 'N/A'}</Text></Text>
              <Text style={styles.detail}>📝 Notes: <Text style={styles.value}>{req.notes || '-'}</Text></Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 48,
    paddingHorizontal: 18,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
    letterSpacing: 1,
    textAlign: 'center',
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  gridButton: {
    backgroundColor: '#18181a',
    borderRadius: 16,
    padding: 20,
    width: '48%',
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  sectionHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#18181a',
    borderRadius: 18,
    padding: 22,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  detail: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
  },
  value: {
    color: '#fff',
    fontWeight: '600',
  },
  error: {
    color: '#f44336',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  noPatients: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
