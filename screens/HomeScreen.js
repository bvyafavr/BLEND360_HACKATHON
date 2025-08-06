import { useEffect, useState } from 'react';
import { FlatList, Image, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../App';
import tips from '../constants/healthTips.json';

export default function HomeScreen({ route, navigation }) {
  const { user, userRequests } = useUser();
  const [tip, setTip] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = async () => {
    if (!user.phoneNumber && !user.phone) return;
    
    setLoading(true);
    
    // For demo accounts, use local storage
    if (user?.isDemo) {
      console.log('Demo account detected, using local requests in HomeScreen');
      const currentRequests = userRequests || [];
      const userPhoneRequests = currentRequests.filter(req => 
        req.phoneNumber === user.phoneNumber || req.phoneNumber === user.phone
      );
      setRequests(userPhoneRequests);
      setLoading(false);
      return;
    }
    
    try {
      const phoneNumber = user.phoneNumber || user.phone;
      const res = await fetch(`http://172.20.10.3:5004/api/blood-requests/mine?phoneNumber=${encodeURIComponent(phoneNumber)}`);
      const data = await res.json();
      setRequests(data.requests || []);
    } catch (e) {
      // For network timeouts, show local requests as fallback
      if (e.message.includes('Network request timed out') || e.message.includes('timeout')) {
        const currentRequests = userRequests || [];
        const userPhoneRequests = currentRequests.filter(req => 
          req.phoneNumber === user.phoneNumber || req.phoneNumber === user.phone
        );
        setRequests(userPhoneRequests);
      } else {
        setRequests([]);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user.role === 'donor') {
      navigation.replace('DonorDashboard', { user });
      return;
    }
    if (tips && tips.length > 0) {
      setTip(tips[Math.floor(Math.random() * tips.length)]);
    }
    fetchRequests();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchRequests);
    return unsubscribe;
  }, [navigation, user.phoneNumber, user.phone, userRequests]); // Add userRequests dependency

  const myRequests = [
    { id: 1, bloodGroup: 'B+', neededBy: 'Aug 2', status: 'Donor Found' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
        <Animatable.View animation="fadeInDown" duration={700} style={styles.headerCard}>
          <Image source={{ uri: user.profilePic || 'https://ui-avatars.com/api/?name=' + (user.fullName || 'User') }} style={styles.avatar} />
          <View>
            <Text style={styles.greeting}>Hey {user.fullName || 'User'} 👋</Text>
            <Text style={styles.subGreeting}>Welcome to RaktBeej</Text>
          </View>
        </Animatable.View>
        <Animatable.View animation="fadeInUp" delay={200} duration={700}>
          <View style={styles.gridRow}>
            <TouchableOpacity style={[styles.gridItem, styles.gridRed]} onPress={() => navigation.navigate('RequestBlood')} activeOpacity={0.85}>
              <Text style={styles.gridIcon}>🔴</Text>
              <Text style={styles.gridLabel}>Request Blood</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.gridItem, styles.gridBlue]} onPress={() => navigation.navigate('MyRequests')} activeOpacity={0.85}>
              <Text style={styles.gridIcon}>📄</Text>
              <Text style={styles.gridLabel}>My Requests</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.gridRow}>
            <TouchableOpacity style={[styles.gridItem, styles.gridGreen]} onPress={() => navigation.navigate('NearbyDonors')} activeOpacity={0.85}>
              <Text style={styles.gridIcon}>👥</Text>
              <Text style={styles.gridLabel}>Nearby Donors</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.gridItem, styles.gridYellow]} onPress={() => navigation.navigate('ChatBot')} activeOpacity={0.85}>
              <Text style={styles.gridIcon}>🧠</Text>
              <Text style={styles.gridLabel}>Ask RaktVeer</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>
        <Animatable.View animation="fadeIn" delay={400} duration={700} style={styles.tipBoxWrapper}>
          <View style={styles.tipBox}>
            <Text style={styles.tipTitle}>🎓 Learn Today</Text>
            <Text style={styles.tipText}>💡 {tip}</Text>
          </View>
        </Animatable.View>
        <Animatable.View animation="fadeInUp" delay={600} duration={700}>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>📋 My Health</Text>
            <Text style={styles.healthText}>Blood Group: <Text style={styles.healthValue}>{user.bloodGroup || 'N/A'}</Text></Text>
            <Text style={styles.healthText}>Transfusion: <Text style={styles.healthValue}>{user.transfusionFreq || 'N/A'}</Text></Text>
            <Text style={styles.healthText}>Last: <Text style={styles.healthValue}>{user.lastTransfusion || 'N/A'}</Text></Text>
            <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('CompleteProfile')}>
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>💬 Chat with RaktVeer</Text>
            <Text style={styles.chatSample}>🤖 Ask: "How often should I transfuse?"</Text>
          </View>
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>📍 My Requests</Text>
            {loading ? (
              <Text style={{ color: '#fff', marginVertical: 10 }}>Loading...</Text>
            ) : (
              <FlatList
                data={requests}
                keyExtractor={item => item._id || item.id?.toString()}
                renderItem={({ item }) => (
                  <View style={styles.requestCard}>
                    <Text style={styles.requestText}>🩸 {item.bloodGroup} | Needed by {item.dateNeeded || item.neededBy} | Status: {item.status || 'Pending'}</Text>
                  </View>
                )}
                scrollEnabled={false}
                ListEmptyComponent={<Text style={{ color: '#fff', marginVertical: 10 }}>No requests yet.</Text>}
              />
            )}
          </View>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 24,
    backgroundColor: '#18181a',
    borderRadius: 18,
    padding: 18,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: '#c0392b',
  },
  avatar: { width: 70, height: 70, borderRadius: 35, marginRight: 18, backgroundColor: '#222', borderWidth: 2, borderColor: '#f44336' },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  subGreeting: { fontSize: 15, color: '#f44336', marginTop: 2 },
  gridRow: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 8 },
  gridItem: {
    flex: 1,
    margin: 8,
    borderRadius: 16,
    alignItems: 'center',
    padding: 22,
    elevation: 3,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    borderWidth: 1.5,
    borderColor: '#c0392b',
    backgroundColor: '#18181a',
    transition: 'all 0.2s',
  },
  gridRed: { backgroundColor: '#2a0000' },
  gridBlue: { backgroundColor: '#00101a' },
  gridGreen: { backgroundColor: '#002a1a' },
  gridYellow: { backgroundColor: '#2a1a00' },
  gridIcon: { fontSize: 36, color: '#f44336' },
  gridLabel: { fontSize: 16, fontWeight: '600', marginTop: 10, color: '#fff' },
  tipBoxWrapper: { marginHorizontal: 16, marginTop: 10, marginBottom: 0 },
  tipBox: {
    backgroundColor: '#18181a',
    borderRadius: 16,
    padding: 18,
    elevation: 3,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    borderLeftWidth: 6,
    borderLeftColor: '#f44336',
  },
  tipTitle: { fontSize: 18, fontWeight: '700', color: '#f44336', marginBottom: 6 },
  tipText: { fontSize: 16, color: '#fff', marginTop: 2 },
  sectionCard: {
    backgroundColor: '#18181a',
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 16,
    padding: 18,
    elevation: 2,
    shadowColor: '#c0392b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    borderWidth: 1.2,
    borderColor: '#c0392b',
  },
  sectionTitle: { fontSize: 19, fontWeight: '700', color: '#f44336', marginBottom: 8 },
  healthText: { fontSize: 16, color: '#fff', marginBottom: 2 },
  healthValue: { color: '#f44336', fontWeight: '600' },
  editBtn: { marginTop: 10, backgroundColor: '#f44336', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 18, alignSelf: 'flex-start' },
  editBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  chatSample: { fontSize: 15, color: '#fff', marginTop: 4 },
  requestCard: { backgroundColor: '#222', borderRadius: 10, padding: 12, marginVertical: 5 },
  requestText: { fontSize: 15, color: '#fff' },
});
