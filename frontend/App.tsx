import React, { Component } from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet, Text, Platform, useWindowDimensions } from 'react-native';
import { NavigationContainer, DefaultTheme, useIsFocused } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBar, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { OdysseyProvider } from './src/context/OdysseyContext';
import { SocketProvider } from './src/context/SocketContext';
import MonolithCanvas from './src/components/MonolithCanvas';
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
import NeuralGlyph from './src/components/NeuralGlyph';
import { COLORS, RADIUS, TYPE } from './src/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: COLORS.bg,
    text: COLORS.textPrimary,
    border: COLORS.border,
    primary: COLORS.primary,
  },
};

const TabGlyph = ({ sym, focused }: { sym: string; focused: boolean }) => (
  <View style={[styles.tabPillIcon, focused && styles.tabPillIconActive]}>
    <NeuralGlyph symbol={sym} size={15} color={focused ? '#040614' : COLORS.textMuted} />
  </View>
);

const CommandIcon = ({ focused }: { focused: boolean }) => <TabGlyph sym="🧠" focused={focused} />;
const ExpeditionIcon = ({ focused }: { focused: boolean }) => <TabGlyph sym="🌀" focused={focused} />;
const ArenaIcon = ({ focused }: { focused: boolean }) => <TabGlyph sym="⚡" focused={focused} />;
const LabIcon = ({ focused }: { focused: boolean }) => <TabGlyph sym="💎" focused={focused} />;
const ProfileIcon = ({ focused }: { focused: boolean }) => <TabGlyph sym="🛡️" focused={focused} />;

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
            backgroundColor: COLORS.glassStrong,
            borderTopWidth: 1,
            borderWidth: 1,
            borderColor: COLORS.border,
            borderRadius: RADIUS.xl,
            marginHorizontal: 14,
            marginBottom: 10,
            height: 62,
            paddingBottom: 6,
            paddingTop: 6,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarLabelStyle: {
            fontSize: 9,
            fontWeight: '800',
            letterSpacing: 0.8,
            textTransform: 'uppercase',
          },
        }}>
        <Tab.Screen
          name="NeuralCommand"
          component={CommandCenterScreen}
          options={{ title: 'Command', tabBarLabel: 'COMMAND', tabBarIcon: CommandIcon }}
        />
        <Tab.Screen
          name="Expedition"
          component={GameScreen}
          options={{ title: 'Expedition', tabBarLabel: 'SECTORS', tabBarIcon: ExpeditionIcon }}
        />
        <Tab.Screen
          name="CyberArena"
          component={MultiplayerScreen}
          options={{ title: 'Arena', tabBarLabel: 'ARENA', tabBarIcon: ArenaIcon }}
        />
        <Tab.Screen
          name="NeuralLab"
          component={NeuralLabScreen}
          options={{ title: 'Lab', tabBarLabel: 'LAB', tabBarIcon: LabIcon }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileSocialScreen}
          options={{ title: 'Profile', tabBarLabel: 'PROFILE', tabBarIcon: ProfileIcon }}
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
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NavTheme}>
      <Stack.Navigator
        screenOptions={{
          contentStyle: { backgroundColor: 'transparent' },
          headerStyle: { backgroundColor: COLORS.bg },
          headerTintColor: COLORS.textPrimary,
          headerTitleStyle: { fontWeight: '800', fontSize: 14 },
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="MultiplayerArena"
              component={MultiplayerArenaScreen}
              options={{ title: 'CYBER DUEL // LIVE' }}
            />
            <Stack.Screen
              name="BossArena"
              component={BossArenaScreen}
              options={{ title: 'GUARDIAN ENCOUNTER' }}
            />
            <Stack.Screen
              name="MiniGames"
              component={MiniGamesScreen}
              options={{ title: 'COGNITIVE DRILLS' }}
            />
            <Stack.Screen
              name="AdminPanel"
              component={AdminScreen}
              options={{ title: 'SYSTEM COMMAND // ADMIN' }}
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
          <Text style={styles.errorTitle}>SYSTEM FAULT</Text>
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
      <MonolithCanvas>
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
      </MonolithCanvas>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  tabPillIcon: {
    width: 28,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillIconActive: {
    backgroundColor: COLORS.primary,
  },
  tabCode: {
    ...TYPE.mono,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  tabCodeActive: {
    color: COLORS.primary,
  },
  errorTitle: {
    color: COLORS.danger,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 8,
  },
  errorBody: {
    color: COLORS.textPrimary,
    fontSize: 14,
    textAlign: 'center',
  },
});
