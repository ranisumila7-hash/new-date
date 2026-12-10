import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Auth Screens
import LoginScreen from './app/auth/LoginScreen';
import SignUpScreen from './app/auth/SignUpScreen';
import OTPVerificationScreen from './app/auth/OTPVerificationScreen';
import ProfileSetupScreen from './app/auth/ProfileSetupScreen';
import CompatibilityQuizScreen from './app/auth/CompatibilityQuizScreen';
import SelfieVerificationScreen from './app/auth/SelfieVerificationScreen';

// Tab Screens
import DiscoveryScreen from './app/(tabs)/DiscoveryScreen';
import ChatsScreen from './app/(tabs)/ChatsScreen';
import MatchesScreen from './app/(tabs)/MatchesScreen';
import ProfileScreen from './app/(tabs)/ProfileScreen';

// Detailed Screens
import ChatDetailScreen from './app/chat/ChatDetailScreen';
import CoupleModeScreen from './app/chat/CoupleModeScreen';
import ProfileDetailScreen from './app/profile/ProfileDetailScreen';
import SubscriptionScreen from './app/profile/SubscriptionScreen';
import WalletScreen from './app/profile/WalletScreen';

import { useAuthStore, useProfileStore, useWalletStore, useSubscriptionStore } from './hooks/useStore';
import { AuthService } from './services/auth/authService';
import { UserService } from './services/database/userService';
import { PaymentService } from './services/payment/paymentService';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack
function AuthStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="CompatibilityQuiz" component={CompatibilityQuizScreen} />
      <Stack.Screen name="SelfieVerification" component={SelfieVerificationScreen} />
    </Stack.Navigator>
  );
}

// Main App Tab Navigator
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#D4596B',
        tabBarInactiveTintColor: '#636E72',
        tabBarStyle: {
          backgroundColor: '#F9F5F3',
          borderTopColor: '#DFE6E9',
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FFFFFF',
          borderBottomColor: '#DFE6E9',
          elevation: 0,
        },
        headerTintColor: '#2D3436',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}
    >
      <Tab.Screen
        name="Discovery"
        component={DiscoveryScreen}
        options={{
          title: 'Discover',
          tabBarLabel: 'Discover',
        }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          title: 'Matches',
          tabBarLabel: 'Matches',
        }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatsScreen}
        options={{
          title: 'Messages',
          tabBarLabel: 'Messages',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

// Root Stack with Auth and Main App Navigation
function RootNavigator() {
  const { isAuthenticated, setUser, setIsLoading, user } = useAuthStore();
  const { setProfile } = useProfileStore();
  const { setSoulCoins } = useWalletStore();
  const { setSubscribed, setSubscriptionEnd } = useSubscriptionStore();

  useEffect(() => {
    // Initialize auth state on app launch
    async function initializeAuth() {
      try {
        setIsLoading(true);
        const currentUser = await AuthService.getCurrentUser();

        if (currentUser) {
          setUser(currentUser);

          // Load user profile
          const profile = await UserService.getUserProfile(currentUser.id);
          setProfile(profile);

          // Load wallet
          const wallet = await PaymentService.getWallet(currentUser.id);
          setSoulCoins(wallet.soul_coins);

          // Load subscription
          const { data: subscriptions } = await supabase
            .from('subscriptions')
            .select('*')
            .eq('user_id', currentUser.id)
            .eq('status', 'active')
            .single();

          if (subscriptions) {
            setSubscribed(true);
            setSubscriptionEnd(subscriptions.subscription_end);
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          animationEnabled: true,
          headerShown: false,
        }}
      >
        {isAuthenticated ? (
          <Stack.Screen name="MainApp" component={MainTabNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthStackNavigator} />
        )}

        {/* Shared modal screens */}
        <Stack.Group screenOptions={{ presentation: 'modal' }}>
          <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
          <Stack.Screen name="CoupleMode" component={CoupleModeScreen} />
          <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
          <Stack.Screen name="Subscription" component={SubscriptionScreen} />
          <Stack.Screen name="Wallet" component={WalletScreen} />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;
