import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../App';

export default function NearbyDonorsScreen({ route, navigation }) {
  const { user } = useUser();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNearbyDonors();
  }, []);

  const fetchNearbyDonors = async () => {
    try {
      setLoading(true);
      
      // Use patient's pincode and city to find nearby donors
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
      
      const res = await fetch(`http://172.20.10.3:5004/api/donors/nearby?${queryParams}`);
      const data = await res.json();
      setDonors(data.donors || []);
      setError(null);
    } catch (e) {
      setError('Failed to fetch nearby donors');
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  const getBloodGroupCompatibility = (donorBloodGroup, patientBloodGroup) => {
    // Universal donor/recipient logic
    if (donorBloodGroup === 'O-') return '🌟 Universal Donor';
    if (patientBloodGroup === 'AB+') return '🌟 Universal Recipient';
    if (donorBloodGroup === patientBloodGroup) return '✅ Perfect Match';
    
    // Basic compatibility (simplified)
    const compatible = {
      'A+': ['A+', 'A-', 'O+', 'O-'],
      'A-': ['A-', 'O-'],
      'B+': ['B+', 'B-', 'O+', 'O-'],
      'B-': ['B-', 'O-'],
      'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      'AB-': ['A-', 'B-', 'AB-', 'O-'],
      'O+': ['O+', 'O-'],
      'O-': ['O-']
    };
    
    if (compatible[patientBloodGroup]?.includes(donorBloodGroup)) {
      return '✅ Compatible';
    }
    return '❌ Not Compatible';
  };

  const formatLastDonation = (lastDonation) => {
    if (!lastDonation) return 'No record';
    try {
      const date = new Date(lastDonation);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 30) return `${diffDays} days ago`;
      if (diffDays < 365) return `${Math.round(diffDays/30)} months ago`;
      return `${Math.round(diffDays/365)} years ago`;
    } catch {
      return 'Unknown';
    }
  };

  const renderDonorItem = ({ item, index }) => (
    <Animatable.View 
      animation="fadeInUp" 
      delay={index * 100} 
      duration={600}
      style={styles.donorCard}
    >
      <View style={styles.donorHeader}>
        <Text style={styles.donorName}>👤 {item.fullName || 'Anonymous Donor'}</Text>
        <View style={styles.distanceBadge}>
          <Text style={styles.distanceText}>
            📍 {item.city || 'Unknown City'}{item.pincode ? `, ${item.pincode}` : ''}
          </Text>
        </View>
      </View>
      
      <View style={styles.donorDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>🩸 Blood Group:</Text>
          <Text style={styles.bloodGroupText}>{item.bloodGroup || 'N/A'}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>🧬 Compatibility:</Text>
          <Text style={styles.compatibilityText}>
            {getBloodGroupCompatibility(item.bloodGroup, user.bloodGroup)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>🎂 Age:</Text>
          <Text style={styles.detailValue}>{item.age || 'N/A'}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📍 Location:</Text>
          <Text style={styles.detailValue}>{item.city || 'N/A'}{item.pincode ? `, ${item.pincode}` : ''}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📞 Phone:</Text>
          <Text style={styles.phoneText}>{item.phoneNumber || 'Not available'}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>🩸 Last Donation:</Text>
          <Text style={styles.detailValue}>{formatLastDonation(item.lastDonation)}</Text>
        </View>
        
        {item.donationCount && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>🏆 Donations:</Text>
            <Text style={styles.donationCountText}>{item.donationCount} times</Text>
          </View>
        )}
      </View>
      
      {item.phoneNumber && (
        <TouchableOpacity style={styles.contactButton}>
          <Text style={styles.contactButtonText}>📞 Contact Donor</Text>
        </TouchableOpacity>
      )}
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nearby Donors</Text>
        <TouchableOpacity onPress={() => location && fetchNearbyDonors(location)} style={styles.refreshButton}>
          <Text style={styles.refreshButtonText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {user.bloodGroup && (
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            🎯 Looking for donors compatible with your blood group: <Text style={styles.bloodGroupHighlight}>{user.bloodGroup}</Text>
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#f44336" />
          <Text style={styles.loadingText}>Finding donors near you...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>❌ {error}</Text>
          <TouchableOpacity onPress={() => location && fetchNearbyDonors(location)} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : donors.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>🔍 No donors found nearby</Text>
          <Text style={styles.emptySubText}>Try expanding your search radius or check back later.</Text>
        </View>
      ) : (
        <FlatList
          data={donors}
          keyExtractor={item => item._id || item.id?.toString()}
          renderItem={renderDonorItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#f44336',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  refreshButton: {
    padding: 5,
  },
  refreshButtonText: {
    fontSize: 18,
  },
  infoCard: {
    backgroundColor: '#18181a',
    margin: 16,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#c0392b',
  },
  infoText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  bloodGroupHighlight: {
    color: '#f44336',
    fontWeight: 'bold',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    color: '#fff',
    marginTop: 15,
    fontSize: 16,
  },
  errorText: {
    color: '#f44336',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubText: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  donorCard: {
    backgroundColor: '#18181a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  donorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  donorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  distanceBadge: {
    backgroundColor: '#f44336',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  distanceText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  donorDetails: {
    gap: 8,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: '#888',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  bloodGroupText: {
    fontSize: 16,
    color: '#f44336',
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'right',
  },
  compatibilityText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  phoneText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  donationCountText: {
    fontSize: 14,
    color: '#FF9800',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  contactButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
