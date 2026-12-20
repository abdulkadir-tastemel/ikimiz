import {
  Caveat_500Medium,
  Caveat_600SemiBold,
} from '@expo-google-fonts/caveat';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from '@expo-google-fonts/instrument-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from './src/components/AppHeader';
import { AvatarSettingsModal } from './src/components/AvatarSettingsModal';
import { BottomTabBar } from './src/components/BottomTabBar';
import { CouplePresenceCard } from './src/components/CouplePresenceCard';
import { DottedBackground } from './src/components/DottedBackground';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { OnboardingModal } from './src/components/OnboardingModal';
import { ToastBanner } from './src/components/ToastBanner';
import { WidgetAndBatteryModal } from './src/components/WidgetAndBatteryModal';
import { CoupleProvider, useCouple } from './src/context/CoupleContext';
import { BizScreen } from './src/screens/BizScreen';
import { HaritaScreen } from './src/screens/HaritaScreen';
import { TuvalScreen } from './src/screens/TuvalScreen';
import { YakinlikScreen } from './src/screens/YakinlikScreen';
import { COLORS } from './src/theme/tokens';

function IkimizShell() {
  const { activeTab } = useCouple();
  const [scrollLocked, setScrollLocked] = useState(false);

  return (
    <SafeAreaView style={styles.safeRoot} edges={['top']}>
      <StatusBar style="dark" />

      <AppHeader />

      <View style={styles.bodyWrap}>
        <DottedBackground />
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          scrollEnabled={!scrollLocked}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <CouplePresenceCard />

          {activeTab === 'home' && <BizScreen />}
          {activeTab === 'map' && (
            <HaritaScreen onScrollLockChange={setScrollLocked} />
          )}
          {activeTab === 'draw' && (
            <TuvalScreen onScrollLockChange={setScrollLocked} />
          )}
          {activeTab === 'sync' && <YakinlikScreen />}
        </ScrollView>
      </View>

      <BottomTabBar />
      <OnboardingModal />
      <AvatarSettingsModal />
      <WidgetAndBatteryModal />
      <ToastBanner />
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    Caveat_500Medium,
    Caveat_600SemiBold,
  });
  const [fontTimeoutReached, setFontTimeoutReached] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFontTimeoutReached(true);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  if (!fontsLoaded && !fontError && !fontTimeoutReached) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="small" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <CoupleProvider>
          <IkimizShell />
        </CoupleProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  bodyWrap: {
    flex: 1,
    position: 'relative',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
    gap: 16,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
