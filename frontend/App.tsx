import React, { Component } from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet, Text, Platform, useWindowDimensions } from 'react-native';
import { NavigationContainer, DefaultTheme, useIsFocused } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBar, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { OdysseyProvider } from './src/context/OdysseyContext';
import { SocketProvider } from './src/context/SocketContext';
import LiquidBackground from './src/components/LiquidBackground';
import ToastOverlay from './src/components/ToastOverlay';
import WebTopNavbar from './src/components/WebTopNavbar';

import AuthScreen from './src/screens/AuthScreen';
import CommandCenterScreen from './src/screens/CommandCenterScreen';
import GameScreen from './src/screens/GameScreen';
import MultiplayerScreen from './src/screens/MultiplayerScreen';
import MultiplayerArenaScreen from './src/screens/MultiplayerArenaScreen';
import NeuralLabScreen from './src/screens/NeuralLabScreen';
import ProfileSocialScreen from './src/screens/ProfileSocialScreen';
import BossArenaScreen from './src/screens/BossArenaScreen';
import MiniGamesScreen from './src/screens/MiniGamesScreen';
import AdminScreen from './src/screens/AdminScreen';
import { COLORS, RADIUS, WEB_BLUR } from './src/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: 'rgba(12, 18, 38, 0.72)',
    text: COLORS.textPrimary,
    border: COLORS.border,
    primary: COLORS.primaryLight,
  },
};

const TabIcon = ({ icon }: { icon: string }) => <Text style={styles.tabIcon}>{icon}</Text>;

const CommandIcon = () => <TabIcon icon="🌌" />;
const ExpeditionIcon = () => <TabIcon icon="🗺️" />;
const ArenaIcon = () => <TabIcon icon="⚔️" />;
const LabIcon = () => <TabIcon icon="🧬" />;
const ProfileIcon = () => <TabIcon icon="👤" />;

const FocusGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isFocused = useIsFocused();
  if (!isFocused) {
    return null;
  }
  return <>{children}</>;
};

const MainTabs = () => {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 768;

  const renderTabBar = (props: BottomTabBarProps) =>
    isDesktopWeb ? <WebTopNavbar {...props} /> : <BottomTabBar {...props} />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Tab.Navigator
        detachInactiveScreens
        tabBar={renderTabBar}
        screenLayout={({ children }) => <FocusGate>{children}</FocusGate>}
        screenOptions={{
          headerShown: false,
          tabBarPosition: isDesktopWeb ? 'top' : 'bottom',
          sceneStyle: { backgroundColor: 'transparent' },
          tabBarStyle: {
          backgroundColor: 'rgba(12, 18, 38, 0.85)',
          borderTopWidth: 1,
          borderTopColor: COLORS.borderHighlight,
          borderRadius: RADIUS.xl,
          marginHorizontal: 14,
          marginBottom: 10,
          height: 62,
          paddingBottom: 6,
          paddingTop: 6,
          elevation: 10,
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: 18,
          ...WEB_BLUR,
        } as any,
        tabBarActiveTintColor: COLORS.cyan,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}>
      <Tab.Screen
        name="NeuralCommand"
        component={CommandCenterScreen}
        options={{ title: '🌌 Command', tabBarLabel: 'Command', tabBarIcon: CommandIcon }}
      />
      <Tab.Screen
        name="Expedition"
        component={GameScreen}
        options={{ title: '🗺️ Expedition', tabBarLabel: 'Expedition', tabBarIcon: ExpeditionIcon }}
      />
      <Tab.Screen
        name="CyberArena"
        component={MultiplayerScreen}
        options={{ title: '⚔️ Cyber Arena', tabBarLabel: 'Arena', tabBarIcon: ArenaIcon }}
      />
      <Tab.Screen
        name="NeuralLab"
        component={NeuralLabScreen}
        options={{ title: '🧬 Neural Lab', tabBarLabel: 'Lab', tabBarIcon: LabIcon }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileSocialScreen}
        options={{ title: '👤 Profile', tabBarLabel: 'Profile', tabBarIcon: ProfileIcon }}
      />
    </Tab.Navigator>
    </SafeAreaView>
  );
};

const RootNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.cyan} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NavTheme}>
      <Stack.Navigator
        screenOptions={{
          contentStyle: { backgroundColor: 'transparent' },
          headerStyle: {
            backgroundColor: 'rgba(12, 18, 38, 0.72)',
            ...WEB_BLUR,
          } as any,
          headerTintColor: COLORS.textPrimary,
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="MultiplayerArena"
              component={MultiplayerArenaScreen}
              options={{ title: '⚔️ Cyber Arena Match' }}
            />
            <Stack.Screen
              name="BossArena"
              component={BossArenaScreen}
              options={{ title: '👾 Guardian Boss Battle' }}
            />
            <Stack.Screen
              name="MiniGames"
              component={MiniGamesScreen}
              options={{ title: '🧪 Cognitive Mini-Games' }}
            />
            <Stack.Screen
              name="AdminPanel"
              component={AdminScreen}
              options={{ title: '⚙️ Admin Command Center' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <View style={styles.loading}>
          <Text style={styles.errorTitle}>App Error</Text>
          <Text style={styles.errorBody}>{this.state.error.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const WEB_FALLBACK_METRICS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics ?? WEB_FALLBACK_METRICS}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <LiquidBackground>
        <ErrorBoundary>
          <AuthProvider>
            <OdysseyProvider>
              <SocketProvider>
                <RootNavigator />
                <ToastOverlay />
              </SocketProvider>
            </OdysseyProvider>
          </AuthProvider>
        </ErrorBoundary>
      </LiquidBackground>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  tabIcon: {
    fontSize: 18,
  },
  errorTitle: {
    color: COLORS.danger,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  errorBody: {
    color: COLORS.textPrimary,
    fontSize: 14,
    textAlign: 'center',
  },
});
