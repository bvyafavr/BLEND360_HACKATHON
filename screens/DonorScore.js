import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useUser } from '../App';


export default function DonorScore({ navigation }) {
  const { user } = useUser();
  const [scoreData, setScoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDonorScore();
  }, [user]);

  const fetchDonorScore = async () => {
    try {
      setLoading(true);
      
      // For demo accounts, provide comprehensive mock score data
      if (user?.isDemo) {
        console.log('Demo donor account detected, showing mock Sanjivani Points');
        
        const mockScoreData = {
          totalPoints: 2850,
          currentLevel: 'Gold Donor',
          nextLevel: 'Platinum Donor',
          pointsToNextLevel: 1150,
          donationCount: 8,
          lifeSaved: 24, // 3 lives per donation estimate
          pointsBreakdown: [
            { activity: 'Verified Blood Donations (8x)', points: 500 * 8, icon: '🩸' },
            { activity: 'First-time Donor Signup', points: 200, icon: '🎉' },
            { activity: 'Repeat Donations (3x)', points: 750 * 3, icon: '🔄' },
            { activity: 'Rare Blood Type Bonus (O-)', points: 300, icon: '💎' },
            { activity: 'Emergency Response (2x)', points: 400 * 2, icon: '🚨' },
            { activity: 'Sharing Awareness', points: 100, icon: '📢' },
            { activity: 'Multiple Units Donated', points: 250, icon: '⚡' }
          ],
          achievements: [
            { title: 'Life Saver', description: 'Saved 20+ lives', icon: '🏆', unlocked: true },
            { title: 'Consistent Donor', description: '5+ donations', icon: '⭐', unlocked: true },
            { title: 'Emergency Hero', description: 'Emergency donations', icon: '🚨', unlocked: true },
            { title: 'Community Champion', description: 'Shared awareness', icon: '📢', unlocked: true },
            { title: 'Platinum Donor', description: '4000+ points needed', icon: '💎', unlocked: false }
          ],
          milestones: [
            { points: 500, title: 'First Donation', completed: true },
            { points: 1000, title: 'Regular Donor', completed: true },
            { points: 2000, title: 'Dedicated Donor', completed: true },
            { points: 3000, title: 'Gold Donor', completed: false },
            { points: 4000, title: 'Platinum Donor', completed: false },
            { points: 5000, title: 'Diamond Donor', completed: false }
          ]
        };
        
        setScoreData(mockScoreData);
        setError(null);
        setLoading(false);
        return;
      }
      
      // For real users, fetch from backend
      const res = await fetch(`http://172.16.45.196:5004/api/donors/score/${user?.phoneNumber}`, {
        timeout: 8000
      });
      const data = await res.json();
      
      if (res.ok) {
        setScoreData(data);
        setError(null);
      } else {
        throw new Error(data.message || 'Failed to fetch score');
      }
    } catch (e) {
      console.error('Fetch donor score error:', e);
      
      // Fallback to basic score for network issues
      setScoreData({
        totalPoints: 500,
        currentLevel: 'New Donor',
        nextLevel: 'Regular Donor',
        pointsToNextLevel: 500,
        donationCount: 1,
        lifeSaved: 3,
        pointsBreakdown: [
          { activity: 'First Donation', points: 500, icon: '🩸' }
        ],
        achievements: [],
        milestones: []
      });
      setError('Showing offline score data');
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'Platinum Donor': return '#E5E4E2';
      case 'Gold Donor': return '#FFD700';
      case 'Silver Donor': return '#C0C0C0';
      case 'Bronze Donor': return '#CD7F32';
      default: return '#f44336';
    }
  };

  const getProgressPercentage = () => {
    if (!scoreData) return 0;
    const currentLevelPoints = scoreData.totalPoints - scoreData.pointsToNextLevel + 1000; // Assuming 1000 points per level
    return Math.min((currentLevelPoints / 1000) * 100, 100);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#f44336" style={{ marginTop: 100 }} />
        <Text style={styles.loadingText}>Loading your Sanjivani Points...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Sanjivani Points Dashboard</Text>
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
        </View>
      )}

      {/* Main Score Card */}
      <View style={styles.scoreCard}>
        <View style={styles.pointsContainer}>
          <Text style={styles.pointsLabel}>Total Sanjivani Points</Text>
          <Text style={styles.pointsValue}>{scoreData?.totalPoints || 0}</Text>
        </View>
        
        <View style={styles.levelContainer}>
          <Text style={[styles.currentLevel, { color: getLevelColor(scoreData?.currentLevel) }]}>
            {scoreData?.currentLevel || 'New Donor'}
          </Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${getProgressPercentage()}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {scoreData?.pointsToNextLevel || 0} points to {scoreData?.nextLevel || 'Next Level'}
            </Text>
          </View>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🩸</Text>
          <Text style={styles.statValue}>{scoreData?.donationCount || 0}</Text>
          <Text style={styles.statLabel}>Donations</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>❤️</Text>
          <Text style={styles.statValue}>{scoreData?.lifeSaved || 0}</Text>
          <Text style={styles.statLabel}>Lives Saved</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🏆</Text>
          <Text style={styles.statValue}>
            {scoreData?.achievements?.filter(a => a.unlocked).length || 0}
          </Text>
          <Text style={styles.statLabel}>Achievements</Text>
        </View>
      </View>

      {/* Points Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Points Breakdown</Text>
        {scoreData?.pointsBreakdown?.map((item, index) => (
          <View key={index} style={styles.breakdownItem}>
            <Text style={styles.breakdownIcon}>{item.icon}</Text>
            <View style={styles.breakdownContent}>
              <Text style={styles.breakdownActivity}>{item.activity}</Text>
              <Text style={styles.breakdownPoints}>+{item.points} points</Text>
            </View>
          </View>
        )) || (
          <Text style={styles.noData}>No point history available</Text>
        )}
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Achievements</Text>
        {scoreData?.achievements?.map((achievement, index) => (
          <View 
            key={index} 
            style={[
              styles.achievementItem, 
              !achievement.unlocked && styles.achievementLocked
            ]}
          >
            <Text style={styles.achievementIcon}>{achievement.icon}</Text>
            <View style={styles.achievementContent}>
              <Text style={[
                styles.achievementTitle,
                !achievement.unlocked && styles.achievementTitleLocked
              ]}>
                {achievement.title}
              </Text>
              <Text style={[
                styles.achievementDescription,
                !achievement.unlocked && styles.achievementDescriptionLocked
              ]}>
                {achievement.description}
              </Text>
            </View>
            {achievement.unlocked && (
              <Text style={styles.achievementUnlocked}>✅</Text>
            )}
          </View>
        )) || (
          <Text style={styles.noData}>No achievements yet</Text>
        )}
      </View>

      {/* Point System Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Earn Points</Text>
        <View style={styles.pointSystemContainer}>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>🩸</Text>
            <Text style={styles.pointSystemText}>Verified Blood Donation: 500 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>🎉</Text>
            <Text style={styles.pointSystemText}>First-time Signup: 200 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>🔄</Text>
            <Text style={styles.pointSystemText}>Repeat Donation (3 months): 750 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>💎</Text>
            <Text style={styles.pointSystemText}>Rare Blood Type Bonus: 300 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>🚨</Text>
            <Text style={styles.pointSystemText}>Emergency Response: 400 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>📢</Text>
            <Text style={styles.pointSystemText}>Sharing Awareness: 100 points</Text>
          </View>
          <View style={styles.pointSystemItem}>
            <Text style={styles.pointSystemIcon}>⚡</Text>
            <Text style={styles.pointSystemText}>Multiple Units: 250 points/unit</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={fetchDonorScore}
      >
        <Text style={styles.refreshButtonText}>🔄 Refresh Score</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>← Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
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
  scoreCard: {
    backgroundColor: '#18181a',
    borderRadius: 18,
    padding: 24,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#c0392b',
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 4,
  },
  pointsContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  pointsLabel: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 8,
  },
  pointsValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#f44336',
  },
  levelContainer: {
    alignItems: 'center',
  },
  currentLevel: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  progressContainer: {
    width: '100%',
  },
  progressBar: {
    backgroundColor: '#333',
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    backgroundColor: '#f44336',
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  statCard: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c0392b',
    flex: 0.3,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f44336',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  breakdownIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  breakdownContent: {
    flex: 1,
  },
  breakdownActivity: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 4,
  },
  breakdownPoints: {
    fontSize: 14,
    color: '#f44336',
    fontWeight: 'bold',
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#c0392b',
  },
  achievementLocked: {
    backgroundColor: '#111',
    borderColor: '#333',
    opacity: 0.6,
  },
  achievementIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  achievementTitleLocked: {
    color: '#666',
  },
  achievementDescription: {
    fontSize: 14,
    color: '#ccc',
  },
  achievementDescriptionLocked: {
    color: '#555',
  },
  achievementUnlocked: {
    fontSize: 20,
  },
  noData: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  pointSystemContainer: {
    backgroundColor: '#18181a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  pointSystemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  pointSystemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  pointSystemText: {
    fontSize: 14,
    color: '#ccc',
    flex: 1,
  },
  refreshButton: {
    backgroundColor: '#c0392b',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
