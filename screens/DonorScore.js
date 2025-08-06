import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useUser } from '../App';

export default function DonorScore({ navigation, route }) {
  const { user } = useUser();
  const [donationHistory, setDonationHistory] = useState([]);
  const [donorStats, setDonorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDonorData();
  }, []);

  const fetchDonorData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch donation history
      const historyResponse = await fetch(`http://172.20.10.3:5004/api/donation/history/${user._id || user.id}`);
      const historyData = await historyResponse.json();

      // Fetch donor stats
      const statsResponse = await fetch(`http://172.20.10.3:5004/api/donation/stats/${user._id || user.id}`);
      const statsData = await statsResponse.json();

      if (historyData.success) {
        setDonationHistory(historyData.donations || []);
      }

      if (statsData.success) {
        setDonorStats(statsData.stats || {});
      }
    } catch (err) {
      console.error('Error fetching donor data:', err);
      setError('Failed to load donation data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPointsBreakdown = (donation) => {
    const breakdown = [];
    if (donation.basePoints) breakdown.push(`Base: ${donation.basePoints}`);
    if (donation.rareGroupBonus) breakdown.push(`Rare Group: +${donation.rareGroupBonus}`);
    if (donation.emergencyBonus) breakdown.push(`Emergency: +${donation.emergencyBonus}`);
    if (donation.firstTimeBonus) breakdown.push(`First Time: +${donation.firstTimeBonus}`);
    if (donation.consistencyBonus) breakdown.push(`Consistency: +${donation.consistencyBonus}`);
    return breakdown.join(', ') || 'Standard points';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f44336" />
        <Text style={styles.loadingText}>Loading your donation history...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>⚠️ {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchDonorData}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🏆 Donor Score</Text>
      
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{donorStats?.totalPoints || 0}</Text>
          <Text style={styles.statLabel}>Sanjivani Points</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{donorStats?.totalDonations || 0}</Text>
          <Text style={styles.statLabel}>Total Donations</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{donorStats?.totalUnits || 0}</Text>
          <Text style={styles.statLabel}>Units Donated</Text>
        </View>
      </View>

      {/* Points Conversion Info */}
      <View style={styles.conversionCard}>
        <Text style={styles.conversionTitle}>💰 Points Value</Text>
        <Text style={styles.conversionText}>
          Your {donorStats?.totalPoints || 0} points = ₹{((donorStats?.totalPoints || 0) * 0.1).toFixed(2)} equivalent
        </Text>
        <Text style={styles.conversionSubtext}>100 points = ₹10 in partner redemptions</Text>
      </View>

      <Text style={styles.sectionHeader}>📋 Donation History</Text>
      
      {donationHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No donations recorded yet.</Text>
          <Text style={styles.emptySubtext}>Complete your donations at partner hospitals to earn points!</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
          {donationHistory.map((donation, idx) => (
            <View key={donation._id || idx} style={styles.donationCard}>
              <View style={styles.donationHeader}>
                <Text style={styles.donationDate}>📅 {formatDate(donation.date)}</Text>
                <Text style={styles.donationPoints}>+{donation.pointsAwarded} pts</Text>
              </View>
              
              <Text style={styles.donationDetail}>
                🏥 Hospital: <Text style={styles.detailValue}>{donation.hospitalName || 'Not specified'}</Text>
              </Text>
              
              <Text style={styles.donationDetail}>
                🩸 Units: <Text style={styles.detailValue}>{donation.units || 1} unit(s)</Text>
              </Text>
              
              <Text style={styles.donationDetail}>
                ⏰ Time: <Text style={styles.detailValue}>{new Date(donation.date).toLocaleTimeString()}</Text>
              </Text>
              
              <Text style={styles.donationDetail}>
                📍 Location: <Text style={styles.detailValue}>{donation.location || 'Hospital premises'}</Text>
              </Text>
              
              <Text style={styles.donationDetail}>
                ✅ Status: <Text style={[styles.detailValue, { color: donation.verified ? '#00aa00' : '#ff6600' }]}>
                  {donation.verified ? 'Verified' : 'Pending Verification'}
                </Text>
              </Text>
              
              <View style={styles.pointsBreakdown}>
                <Text style={styles.breakdownTitle}>Points Breakdown:</Text>
                <Text style={styles.breakdownText}>{getPointsBreakdown(donation)}</Text>
              </View>
              
              {donation.notes && (
                <Text style={styles.donationNotes}>
                  📝 Notes: <Text style={styles.detailValue}>{donation.notes}</Text>
                </Text>
              )}
            </View>
          ))}
        </ScrollView>
      )}

      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 48,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#f44336',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c0392b',
    flex: 0.3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f44336',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
  },
  conversionCard: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FF9800',
    alignItems: 'center',
  },
  conversionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 8,
  },
  conversionText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 4,
  },
  conversionSubtext: {
    fontSize: 12,
    color: '#ccc',
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  emptyContainer: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  donationCard: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#c0392b',
  },
  donationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  donationDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  donationPoints: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: '#0d2a0d',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  donationDetail: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 6,
  },
  detailValue: {
    color: '#ccc',
    fontWeight: '600',
  },
  pointsBreakdown: {
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  breakdownText: {
    fontSize: 12,
    color: '#ccc',
  },
  donationNotes: {
    fontSize: 14,
    color: '#fff',
    marginTop: 8,
    fontStyle: 'italic',
  },
  backButton: {
    backgroundColor: '#333',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 16,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
