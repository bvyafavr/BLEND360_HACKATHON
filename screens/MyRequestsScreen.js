import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../App';

export default function MyRequestsScreen({ route, navigation }) {
  const { user, userRequests } = useUser();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRequests = async () => {
    if (!user.phoneNumber && !user.phone) {
      setError('Phone number not available');
      setLoading(false);
      return;
    }
    
    setLoading(true);
    
    // For demo accounts, use local storage
    if (user?.isDemo) {
      console.log('Demo account detected, using local requests');
      console.log('Local requests:', userRequests);
      
      // Filter requests for current user (with safety check)
      const currentRequests = userRequests || [];
      const userPhoneRequests = currentRequests.filter(req => 
        req.phoneNumber === user.phoneNumber || req.phoneNumber === user.phone
      );
      
      setRequests(userPhoneRequests);
      setError(null);
      setLoading(false);
      return;
    }
    
    try {
      const phoneNumber = user.phoneNumber || user.phone;
      console.log('Fetching requests for phone:', phoneNumber);
      const res = await fetch(`http://172.20.10.3:5004/api/blood-requests/mine?phoneNumber=${encodeURIComponent(phoneNumber)}`);
      const data = await res.json();
      console.log('Requests response:', data);
      setRequests(data.requests || []);
      setError(null);
    } catch (e) {
      console.error('Fetch requests error:', e);
      
      // For network timeouts, try to show local requests as fallback
      if (e.message.includes('Network request timed out') || e.message.includes('timeout')) {
        console.log('Network timeout, showing local requests as fallback');
        const currentRequests = userRequests || [];
        const userPhoneRequests = currentRequests.filter(req => 
          req.phoneNumber === user.phoneNumber || req.phoneNumber === user.phone
        );
        setRequests(userPhoneRequests);
        setError('Showing local requests due to network issues');
      } else {
        setError('Failed to fetch requests');
        setRequests([]);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, [userRequests]); // Re-run when userRequests changes

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return '#4CAF50';
      case 'matched': return '#FF9800';
      case 'pending': return '#f44336';
      default: return '#f44336';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'emergency': return '#FF5252';
      case 'urgent': return '#FF9800';
      case 'normal': return '#4CAF50';
      default: return '#4CAF50';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  const renderRequestItem = ({ item, index }) => (
    <Animatable.View 
      animation="fadeInUp" 
      delay={index * 100} 
      duration={600}
      style={styles.requestCard}
    >
      <View style={styles.requestHeader}>
        <Text style={styles.bloodGroupText}>🩸 {item.bloodGroup || 'N/A'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{(item.status || 'Pending').toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.requestDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅 Date Needed:</Text>
          <Text style={styles.detailValue}>{formatDate(item.dateNeeded)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>💉 Units Required:</Text>
          <Text style={styles.detailValue}>{item.requiredUnits || 1} unit(s)</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>⚠️ Urgency:</Text>
          <Text style={[styles.detailValue, { color: getUrgencyColor(item.urgency) }]}>
            {item.urgency || 'Normal'}
          </Text>
        </View>
        
        {item.hospitalName && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>🏥 Hospital:</Text>
            <Text style={styles.detailValue}>{item.hospitalName}</Text>
          </View>
        )}
        
        {item.pincode && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>📍 Pincode:</Text>
            <Text style={styles.detailValue}>{item.pincode}</Text>
          </View>
        )}
        
        {item.isThalassemia && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>🔬 Thalassemia:</Text>
            <Text style={styles.detailValue}>
              Yes {item.frequency && `(${item.frequency})`}
            </Text>
          </View>
        )}
        
        {item.notes && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>📝 Notes:</Text>
            <Text style={styles.detailValue}>{item.notes}</Text>
          </View>
        )}
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📆 Requested:</Text>
          <Text style={styles.detailValue}>{formatDate(item.createdAt)}</Text>
        </View>
      </View>
    </Animatable.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Blood Requests</Text>
        <TouchableOpacity onPress={fetchRequests} style={styles.refreshButton}>
          <Text style={styles.refreshButtonText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#f44336" />
          <Text style={styles.loadingText}>Loading your requests...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>❌ {error}</Text>
          <TouchableOpacity onPress={fetchRequests} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : requests.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>📋 No blood requests found</Text>
          <Text style={styles.emptySubText}>You haven't made any blood requests yet.</Text>
          <TouchableOpacity 
            onPress={() => navigation.navigate('RequestBlood')} 
            style={styles.requestButton}
          >
            <Text style={styles.requestButtonText}>Request Blood</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={item => item._id || item.id?.toString()}
          renderItem={renderRequestItem}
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
    marginBottom: 30,
  },
  requestButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },
  requestButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
  },
  requestCard: {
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
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  bloodGroupText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  requestDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  detailLabel: {
    fontSize: 14,
    color: '#888',
    flex: 1,
    minWidth: 120,
  },
  detailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
});
