import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useUser } from '../App';

const MyDonations = ({ navigation }) => {
  const { user } = useUser();

  // Mock donation history for demo accounts
  const mockDonations = [
    {
      id: 'DON001',
      date: '2024-08-10',
      hospital: 'City General Hospital',
      bloodType: user?.bloodGroup || 'O+',
      units: 1,
      pointsEarned: 750,
      status: 'Verified'
    },
    {
      id: 'DON002', 
      date: '2024-06-15',
      hospital: 'Metro Medical Center',
      bloodType: user?.bloodGroup || 'O+',
      units: 1,
      pointsEarned: 500,
      status: 'Verified'
    },
    {
      id: 'DON003',
      date: '2024-04-20',
      hospital: 'Regional Hospital',
      bloodType: user?.bloodGroup || 'O+',
      units: 2,
      pointsEarned: 1000,
      status: 'Verified'
    }
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Donation History</Text>
      
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {user?.isDemo ? (
          mockDonations.map((donation, index) => (
            <View key={donation.id} style={styles.donationCard}>
              <View style={styles.donationHeader}>
                <Text style={styles.donationId}>#{donation.id}</Text>
                <Text style={styles.donationStatus}>✅ {donation.status}</Text>
              </View>
              
              <Text style={styles.donationDetail}>
                📅 Date: <Text style={styles.value}>{donation.date}</Text>
              </Text>
              <Text style={styles.donationDetail}>
                🏥 Hospital: <Text style={styles.value}>{donation.hospital}</Text>
              </Text>
              <Text style={styles.donationDetail}>
                🩸 Blood Type: <Text style={styles.value}>{donation.bloodType}</Text>
              </Text>
              <Text style={styles.donationDetail}>
                💉 Units: <Text style={styles.value}>{donation.units}</Text>
              </Text>
              <Text style={styles.donationDetail}>
                ⭐ Points Earned: <Text style={styles.pointsValue}>+{donation.pointsEarned}</Text>
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🩸</Text>
            <Text style={styles.emptyTitle}>No Donations Yet</Text>
            <Text style={styles.emptyText}>
              Your verified donations will appear here once you start donating blood.
            </Text>
            
            <TouchableOpacity 
              style={styles.donateButton}
              onPress={() => navigation.navigate('QRDonorScreen')}
            >
              <Text style={styles.donateButtonText}>Show My QR Code</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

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
    paddingTop: 60,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  donationCard: {
    backgroundColor: '#18181a',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  donationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  donationId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f44336',
  },
  donationStatus: {
    fontSize: 14,
    color: '#27ae60',
    fontWeight: '600',
  },
  donationDetail: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
  },
  value: {
    color: '#fff',
    fontWeight: '600',
  },
  pointsValue: {
    color: '#f44336',
    fontWeight: 'bold',
    fontSize: 18,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  donateButton: {
    backgroundColor: '#c0392b',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  donateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    alignSelf: 'center',
    marginTop: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MyDonations;
