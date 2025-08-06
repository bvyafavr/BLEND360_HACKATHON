// // screens/DashboardScreen.js
// import React, { useEffect, useState } from 'react';
// import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, Alert } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import Toast from 'react-native-toast-message';
// import { useNavigation } from '@react-navigation/native';

// const DashboardScreen = () => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const navigation = useNavigation();

//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         const token = await AsyncStorage.getItem('token');
//         const userData = await AsyncStorage.getItem('user');

//         if (!token || !userData) {
//           navigation.navigate('OTPAuth');
//           return;
//         }

//         const parsedUser = JSON.parse(userData);
//         setUser(parsedUser);

//         if (!parsedUser.role) {
//           navigation.navigate('CompleteProfile');
//           return;
//         }
//       } catch (err) {
//         console.error('Failed to load user data', err);
//         navigation.navigate('OTPAuth');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchUser();
//   }, []);

//   const handleLogout = async () => {
//     await AsyncStorage.removeItem('token');
//     await AsyncStorage.removeItem('user');
//     Toast.show({
//       type: 'success',
//       text1: 'Logged out successfully',
//     });
//     navigation.navigate('OTPAuth');
//   };

//   if (loading) {
//     return (
//       <View style={styles.centered}>
//         <ActivityIndicator size="large" color="#c0392b" />
//       </View>
//     );
//   }

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       <Text style={styles.title}>Welcome, {user?.name}</Text>
//       <Text style={styles.subtitle}>Role: {user?.role}</Text>
//       {user?.sanjeevaniPoints !== undefined && (
//         <Text style={styles.subtitle}>Sanjeevani Points: {user.sanjeevaniPoints}</Text>
//       )}

//       <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
//         <Text style={styles.logoutText}>Logout</Text>
//       </TouchableOpacity>

//       <View style={styles.card}>
//         <Text style={styles.cardTitle}>Dashboard for {user.role}</Text>
//         <Text style={styles.cardSubtitle}>Here you can manage your actions.</Text>

//         {/* Add conditional content based on role */}
//         {user.role === 'patient' && (
//           <>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Request Blood</Text></TouchableOpacity>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>View My Requests</Text></TouchableOpacity>
//           </>
//         )}

//         {user.role === 'donor' && (
//           <>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Set Availability</Text></TouchableOpacity>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>View Nearby Requests</Text></TouchableOpacity>
//           </>
//         )}

//         {user.role === 'hospital' && (
//           <>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Verify Requests</Text></TouchableOpacity>
//             <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Search Patients</Text></TouchableOpacity>
//           </>
//         )}
//       </View>
//     </ScrollView>
//   );
// };

// export default DashboardScreen;

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//     backgroundColor: '#fdecea',
//     flexGrow: 1,
//   },
//   centered: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fdecea',
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: 'bold',
//     color: '#c0392b',
//     marginBottom: 8,
//   },
//   subtitle: {
//     fontSize: 16,
//     marginBottom: 4,
//     color: '#555',
//   },
//   logoutButton: {
//     backgroundColor: '#e74c3c',
//     padding: 10,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginVertical: 10,
//   },
//   logoutText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },
//   card: {
//     backgroundColor: '#fff',
//     padding: 16,
//     borderRadius: 10,
//     marginTop: 20,
//     elevation: 3,
//   },
//   cardTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 8,
//   },
//   cardSubtitle: {
//     color: '#777',
//     marginBottom: 12,
//   },
//   button: {
//     backgroundColor: '#c0392b',
//     padding: 12,
//     borderRadius: 8,
//     marginVertical: 6,
//     alignItems: 'center',
//   },
//   buttonText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },
// });




import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { globalStyles } from '../styles/styles';

const DashboardScreen = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const userData = await AsyncStorage.getItem('user');

        if (!token || !userData) {
          navigation.navigate('OTPAuth');
          return;
        }

        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        if (!parsedUser.role) {
          navigation.navigate('CompleteProfile');
          return;
        }
      } catch (err) {
        console.error('Failed to load user data', err);
        navigation.navigate('OTPAuth');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    Toast.show({
      type: 'success',
      text1: 'Logged out successfully',
    });
    navigation.navigate('OTPAuth');
  };

  if (loading) {
    return (
      <View style={globalStyles.centeredContainer}>
        <ActivityIndicator size="large" color="#dc2626" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={globalStyles.screenWrapper}>
      <Text style={globalStyles.gradientText}>Welcome, {user?.name}</Text>
      <Text style={globalStyles.subtitle}>Role: {user?.role}</Text>
      {user?.sanjeevaniPoints !== undefined && (
        <Text style={globalStyles.subtitle}>Sanjeevani Points: {user.sanjeevaniPoints}</Text>
      )}

      <TouchableOpacity style={globalStyles.btnPrimary} onPress={handleLogout}>
        <Text style={globalStyles.buttonText}>Logout</Text>
      </TouchableOpacity>

      <View style={globalStyles.card}>
        <Text style={globalStyles.headingText}>Dashboard for {user.role}</Text>
        <Text style={globalStyles.label}>Here you can manage your actions.</Text>

        {user.role === 'patient' && (
          <>
            <TouchableOpacity style={globalStyles.btnPrimary}>
              <Text style={globalStyles.buttonText}>Request Blood</Text>
            </TouchableOpacity>
            <TouchableOpacity style={globalStyles.btnOutline}>
              <Text style={globalStyles.buttonText}>View My Requests</Text>
            </TouchableOpacity>
          </>
        )}

        {user.role === 'donor' && (
          <>
            <TouchableOpacity style={globalStyles.btnPrimary}>
              <Text style={globalStyles.buttonText}>Set Availability</Text>
            </TouchableOpacity>
            <TouchableOpacity style={globalStyles.btnOutline}>
              <Text style={globalStyles.buttonText}>View Nearby Requests</Text>
            </TouchableOpacity>
          </>
        )}

        {user.role === 'hospital' && (
          <>
            <TouchableOpacity style={globalStyles.btnPrimary}>
              <Text style={globalStyles.buttonText}>Verify Requests</Text>
            </TouchableOpacity>
            <TouchableOpacity style={globalStyles.btnOutline}>
              <Text style={globalStyles.buttonText}>Search Patients</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
};

export default DashboardScreen;
