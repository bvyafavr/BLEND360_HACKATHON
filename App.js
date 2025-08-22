import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createContext, useContext, useState } from 'react';
import Toast from 'react-native-toast-message';

// Import your screens
import ChatbotScreen from './screens/ChatbotScreen';
import CompleteProfileScreen from './screens/CompleteProfileScreen';
import DashboardScreen from './screens/DashboardScreen';
import DonorDashboard from './screens/DonorDashboard';
import DonorScore from './screens/DonorScore';
import HomeScreen from './screens/HomeScreen';
import HospitalDashboard from './screens/HospitalDashboard';
import HospitalQRScanner from './screens/HospitalQRScanner';
import MyDonations from './screens/MyDonations';
import MyRequestsScreen from './screens/MyRequestsScreen';
import NearbyDonorsScreen from './screens/NearbyDonorsScreen';
import OTPAuthScreen from './screens/OTPAuthScreen';
import QRDonorScreen from './screens/QRDonorScreen';
import RequestBloodScreen from './screens/RequestBloodScreen';

// Create User Context
const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(null);
  const [userRequests, setUserRequests] = useState([]); // Store blood requests locally

  return (
    <UserContext.Provider value={{ user, setUser, userRequests, setUserRequests }}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="OTPAuth">
          <Stack.Screen
            name="OTPAuth"
            component={OTPAuthScreen}
            options={{ title: 'Verify Phone', headerBackVisible: false }}
          />
          <Stack.Screen
            name="CompleteProfile"
            component={CompleteProfileScreen}
            options={{ title: 'Complete Your Profile' }}
          />
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="DonorDashboard"
            component={DonorDashboard}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="HospitalDashboard"
            component={HospitalDashboard}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RequestBlood"
            component={RequestBloodScreen}
            options={{ title: 'Request Blood', headerShown: true }}
          />
          <Stack.Screen
            name="MyRequests"
            component={MyRequestsScreen}
            options={{ title: 'My Requests', headerShown: false }}
          />
          <Stack.Screen
            name="ChatBot"
            component={ChatbotScreen}
            options={{ title: 'Ask RaktVeer', headerShown: false }}
          />
          <Stack.Screen
            name="NearbyDonors"
            component={NearbyDonorsScreen}
            options={{ title: 'Nearby Donors', headerShown: false }}
          />
          <Stack.Screen
            name="DonorScore"
            component={DonorScore}
            options={{ title: 'Sanjivani Points', headerShown: false }}
          />
          <Stack.Screen
            name="QRDonorScreen"
            component={QRDonorScreen}
            options={{ title: 'My QR Code', headerShown: false }}
          />
          <Stack.Screen
            name="HospitalQRScanner"
            component={HospitalQRScanner}
            options={{ title: 'QR Scanner', headerShown: false }}
          />
          <Stack.Screen
            name="MyDonations"
            component={MyDonations}
            options={{ title: 'My Donations', headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast />
    </UserContext.Provider>
  );
}
