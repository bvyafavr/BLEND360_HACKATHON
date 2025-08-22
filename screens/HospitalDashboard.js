import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useUser } from '../App';

export default function HospitalDashboard({ navigation, route }) {
  const { user, userRequests } = useUser();
  const [activeTab, setActiveTab] = useState('donors');
  const [donors, setDonors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab, userRequests]); // Re-run when activeTab or userRequests changes

  const fetchData = async () => {
    if (!user.pincode && !user.city && !user?.isDemo) {
      setError('Please update your hospital profile with location information');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (activeTab === 'donors') {
        await fetchDonors();
      } else if (activeTab === 'patients') {
        await fetchPatients();
      } else if (activeTab === 'bloodbanks') {
        await fetchBloodBanks();
      }
    } catch (e) {
      console.error('Hospital dashboard fetch error:', e);
      
      // Handle network timeouts gracefully for real users
      if (e.message.includes('Network request timed out') || e.message.includes('timeout')) {
        if (activeTab === 'patients') {
          // Show local requests as fallback
          const currentRequests = userRequests || [];
          setPatients(currentRequests);
          setError('Showing local data due to network issues');
        } else {
          setError('Network connection issues. Please try again.');
        }
      } else {
        setError('Failed to fetch data: ' + e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchDonors = async () => {
    // For demo accounts, provide mock nearby donors
    if (user?.isDemo) {
      console.log('Demo hospital account detected, showing mock nearby donors');
      
      const mockDonors = [
        {
          _id: 'donor-1',
          fullName: 'Rajesh Kumar',
          bloodGroup: 'O+',
          age: 28,
          phone: '9876543210',
          city: user?.city || 'Chennai',
          pincode: user?.pincode || '632014',
          lastDonation: '2024-06-15',
          isAvailable: true,
          donationCount: 5
        },
        {
          _id: 'donor-2',
          fullName: 'Priya Sharma',
          bloodGroup: 'B+',
          age: 25,
          phone: '9876543211',
          city: user?.city || 'Chennai',
          pincode: user?.pincode || '632014',
          lastDonation: '2024-07-01',
          isAvailable: true,
          donationCount: 3
        },
        {
          _id: 'donor-3',
          fullName: 'Amit Singh',
          bloodGroup: 'A+',
          age: 32,
          phone: '9876543212',
          city: user?.city || 'Chennai',
          pincode: user?.pincode || '632014',
          lastDonation: '2024-05-20',
          isAvailable: false,
          donationCount: 8
        }
      ];
      
      setDonors(mockDonors);
      return;
    }

    // For real users, try backend API
    const { pincode, city } = user;
    let queryParams = '';
    if (pincode) {
      queryParams = `pincode=${encodeURIComponent(pincode)}`;
      if (city) {
        queryParams += `&city=${encodeURIComponent(city)}`;
      }
    } else if (city) {
      queryParams = `city=${encodeURIComponent(city)}`;
    }

    const res = await fetch(`http://172.20.10.3:5004/api/donors/nearby?${queryParams}`);
    const data = await res.json();
    setDonors(data.donors || []);
  };

  const fetchPatients = async () => {
    // For demo accounts, show mock + local requests
    if (user?.isDemo) {
      console.log('Demo hospital account detected, showing mock + local patient requests');
      
      const mockPatients = [
        {
          _id: 'patient-1',
          patientName: 'Emergency Patient',
          bloodGroup: 'B+',
          requiredUnits: 2,
          urgency: 'Emergency',
          city: user?.city || 'Chennai',
          pincode: user?.pincode || '632014',
          hospitalName: 'City General Hospital',
          status: 'Pending',
          dateNeeded: new Date(Date.now() + 86400000).toISOString(),
          notes: 'Urgent surgery required',
          phoneNumber: '9876543210'
        },
        {
          _id: 'patient-2',
          patientName: 'Scheduled Surgery',
          bloodGroup: 'A+',
          requiredUnits: 1,
          urgency: 'Normal',
          city: user?.city || 'Chennai',
          pincode: user?.pincode || '632014',
          hospitalName: 'Metro Hospital',
          status: 'Pending',
          dateNeeded: new Date(Date.now() + 172800000).toISOString(),
          notes: 'Planned procedure',
          phoneNumber: '9876543213'
        }
      ];
      
      // Combine mock data with local user requests
      const currentRequests = userRequests || [];
      const allPatients = [...mockPatients, ...currentRequests];
      
      setPatients(allPatients);
      return;
    }

    // For real users, try backend API
    const { pincode, city } = user;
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
    setPatients(data.requests || []);
  };

  const fetchBloodBanks = async () => {
    // Mock data for blood banks - in real app, this would come from Raktkosh API
    setBloodBanks([
      {
        id: 1,
        name: 'City Blood Bank',
        location: 'Central Hospital, Vellore',
        distance: '2.5 km',
        contact: '+91 9876543210',
        stock: {
          'A+': 15, 'A-': 8, 'B+': 12, 'B-': 5,
          'AB+': 7, 'AB-': 3, 'O+': 20, 'O-': 6
        }
      },
      {
        id: 2,
        name: 'Regional Blood Center',
        location: 'Government Hospital, Vellore',
        distance: '5.1 km',
        contact: '+91 9876543211',
        stock: {
          'A+': 10, 'A-': 4, 'B+': 8, 'B-': 2,
          'AB+': 5, 'AB-': 1, 'O+': 15, 'O-': 3
        }
      }
    ]);
  };

  const calculateEligibility = (lastDonationDate) => {
    if (!lastDonationDate) return 'Eligible';
    const lastDonation = new Date(lastDonationDate);
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return lastDonation < threeMonthsAgo ? 'Eligible' : 'Not Eligible (3 month gap required)';
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'emergency': return '#ff0000';
      case 'urgent': return '#ff6600';
      case 'normal': return '#00aa00';
      default: return '#888';
    }
  };

  const TabButton = ({ title, tabKey, isActive }) => (
    <TouchableOpacity
      style={[styles.tabButton, isActive && styles.activeTab]}
      onPress={() => setActiveTab(tabKey)}
    >
      <Text style={[styles.tabText, isActive && styles.activeTabText]}>{title}</Text>
    </TouchableOpacity>
  );

  const renderDonors = () => (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {donors.map((donor, idx) => (
        <View key={donor._id || idx} style={styles.card}>
          <Text style={styles.name}>👤 {donor.fullName || donor.name || 'Unknown'}</Text>
          <Text style={styles.detail}>🩸 Blood Group: <Text style={styles.value}>{donor.bloodGroup || 'N/A'}</Text></Text>
          <Text style={styles.detail}>📍 Distance: <Text style={styles.value}>~5 km</Text></Text>
          <Text style={styles.detail}>⏱️ Last Donation: <Text style={styles.value}>{donor.lastDonationDate || 'Never'}</Text></Text>
          <Text style={styles.detail}>✅ Eligibility: <Text style={[styles.value, { color: donor.lastDonationDate ? '#ff6600' : '#00aa00' }]}>
            {calculateEligibility(donor.lastDonationDate)}
          </Text></Text>
          <Text style={styles.detail}>📞 Contact: <Text style={styles.value}>{donor.phoneNumber || donor.phone || 'N/A'}</Text></Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Match to Patient</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );

  const renderPatients = () => (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {patients.map((patient, idx) => (
        <View key={patient._id || idx} style={styles.card}>
          <Text style={styles.name}>👤 {patient.patientName || 'Unknown'}</Text>
          <Text style={styles.detail}>🩸 Blood Group: <Text style={styles.value}>{patient.bloodGroup || 'N/A'}</Text></Text>
          <Text style={styles.detail}>⚠️ Urgency: <Text style={[styles.value, { color: getUrgencyColor(patient.urgency) }]}>{patient.urgency || 'N/A'}</Text></Text>
          <Text style={styles.detail}>📅 Needed: <Text style={styles.value}>{patient.dateNeeded ? new Date(patient.dateNeeded).toDateString() : 'N/A'}</Text></Text>
          <Text style={styles.detail}>📍 Distance: <Text style={styles.value}>~3 km</Text></Text>
          <Text style={styles.detail}>📞 Contact: <Text style={styles.value}>{patient.phoneNumber || 'N/A'}</Text></Text>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
              <Text style={styles.actionButtonText}>Notify Donors</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]}>
              <Text style={styles.secondaryButtonText}>View Requests</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderBloodBanks = () => (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {bloodBanks.map((bank, idx) => (
        <View key={bank.id || idx} style={styles.card}>
          <Text style={styles.name}>🏦 {bank.name}</Text>
          <Text style={styles.detail}>📍 Location: <Text style={styles.value}>{bank.location}</Text></Text>
          <Text style={styles.detail}>📏 Distance: <Text style={styles.value}>{bank.distance}</Text></Text>
          <Text style={styles.detail}>☎️ Contact: <Text style={styles.value}>{bank.contact}</Text></Text>
          
          <Text style={styles.stockTitle}>🧪 Blood Stock:</Text>
          <View style={styles.stockGrid}>
            {Object.entries(bank.stock).map(([group, count]) => (
              <View key={group} style={styles.stockItem}>
                <Text style={styles.stockGroup}>{group}</Text>
                <Text style={[styles.stockCount, { color: count > 10 ? '#00aa00' : count > 5 ? '#ff6600' : '#ff0000' }]}>
                  {count} units
                </Text>
              </View>
            ))}
          </View>
          
          <View style={styles.buttonRow}>
            <TouchableOpacity style={[styles.actionButton, styles.primaryButton]}>
              <Text style={styles.actionButtonText}>Contact for Stock</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]}>
              <Text style={styles.secondaryButtonText}>Report Shortage</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <Text style={styles.header}>Hospital Dashboard</Text>
      <Text style={styles.subtitle}>{user.hospitalName || 'Hospital'}</Text>
      
      {/* QR Scanner Quick Access */}
      <TouchableOpacity 
        style={styles.qrScannerButton}
        onPress={() => navigation.navigate('HospitalQRScanner')}
      >
        <Text style={styles.qrScannerIcon}>📱</Text>
        <Text style={styles.qrScannerText}>Scan Donor QR Code</Text>
        <Text style={styles.qrScannerSubtext}>Verify donation & award points</Text>
      </TouchableOpacity>
      
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TabButton title="Donors Nearby" tabKey="donors" isActive={activeTab === 'donors'} />
        <TabButton title="Patients Nearby" tabKey="patients" isActive={activeTab === 'patients'} />
        <TabButton title="Blood Bank Stock" tabKey="bloodbanks" isActive={activeTab === 'bloodbanks'} />
      </View>

      {/* Content */}
      {loading ? (
        <ActivityIndicator size="large" color="#f44336" style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <View style={styles.content}>
          {activeTab === 'donors' && renderDonors()}
          {activeTab === 'patients' && renderPatients()}
          {activeTab === 'bloodbanks' && renderBloodBanks()}
        </View>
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
    marginBottom: 4,
    letterSpacing: 1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#f44336',
    marginBottom: 20,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#18181a',
    borderWidth: 1,
    borderColor: '#c0392b',
    marginHorizontal: 2,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#c0392b',
  },
  tabText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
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
    fontSize: 20,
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
  actionButton: {
    backgroundColor: '#c0392b',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 12,
    flex: 1,
    marginHorizontal: 4,
  },
  primaryButton: {
    backgroundColor: '#c0392b',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#c0392b',
  },
  actionButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
  },
  secondaryButtonText: {
    color: '#c0392b',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  stockTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f44336',
    marginTop: 12,
    marginBottom: 8,
  },
  stockGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  stockItem: {
    width: '23%',
    backgroundColor: '#222',
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  stockGroup: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  stockCount: {
    fontSize: 12,
    marginTop: 4,
  },
  error: {
    color: '#f44336',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  qrScannerButton: {
    backgroundColor: '#18181a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  qrScannerIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  qrScannerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  qrScannerSubtext: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
  },
});
