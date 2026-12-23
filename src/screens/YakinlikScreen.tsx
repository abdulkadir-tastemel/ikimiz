import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Fingerprint,
  Heart,
  Lock,
  Maximize2,
  Mic,
  Pause,
  Play,
  Square,
  Unlock,
  X,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { useCouple } from '../context/CoupleContext';
import {
  clearCachedAudioUri,
  isRemoteMediaUrl,
  localFileExists,
  persistRecordedAudioLocally,
  resolvePlayableAudioUri,
} from '../services/capsuleStorage';
import { COLORS, FONTS } from '../theme/tokens';
import type { CapsuleItem } from '../types/app';
import { formatDistance } from '../utils/geo';

const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

const VOICE_RECORDING_PRESET = {
  ...RecordingPresets.HIGH_QUALITY,
  directory: 'document' as const,
  numberOfChannels: 1,
  sampleRate: 22050,
  bitRate: 64000,
};

// İki tam özdeş kalp ritmi döngüsü (0..320 ve 320..640) — kesintisiz yatay akış
const HEARTBEAT_WAVE_PATH =
  'M 0 34 L 70 34 Q 84 34 90 28 Q 96 34 108 34 L 122 34 L 130 42 L 142 8 L 154 58 L 164 26 L 172 34 L 194 34 Q 210 22 226 34 L 320 34 ' +
  'L 390 34 Q 404 34 410 28 Q 416 34 428 34 L 442 34 L 450 42 L 462 8 L 474 58 L 484 26 L 492 34 L 514 34 Q 530 22 546 34 L 640 34';

function renderCapsuleIcon(kind: CapsuleItem['kind']) {
  const props = { size: 16, color: COLORS.textMuted, strokeWidth: 1.5 };
  if (kind === 'photo') return <Camera {...props} />;
  if (kind === 'audio') return <Mic {...props} />;
  return <Heart {...props} />;
}

function getSealedLabel(kind: CapsuleItem['kind']): string {
  if (kind === 'photo') return 'Fotoğraf anısı mühürlü';
  if (kind === 'audio') return 'Sesli not mühürlü';
  return 'Not mühürlü';
}

function formatClockSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mm = Math.floor(safe / 60)
    .toString()
    .padStart(2, '0');
  const ss = (safe % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

function AudioCapsulePlayer({
  audioUri,
  durationLabel,
  onError,
}: {
  audioUri?: string;
  durationLabel?: string;
  onError: (message: string) => void;
}) {
  const [playableUri, setPlayableUri] = useState<string | null>(null);
  const [resolving, setResolving] = useState<boolean>(Boolean(audioUri));
  const retriedDirectRef = useRef(false);

  useEffect(() => {
    let active = true;
    retriedDirectRef.current = false;
    if (!audioUri) {
      setPlayableUri(null);
      setResolving(false);
      return;
    }
    setResolving(true);
    void resolvePlayableAudioUri(audioUri)
      .then((resolved) => {
        if (active) {
          setPlayableUri(resolved);
          setResolving(false);
        }
      })
      .catch(() => {
        if (active) {
          setPlayableUri(isRemoteMediaUrl(audioUri) ? audioUri : null);
          setResolving(false);
        }
      });
    return () => {
      active = false;
    };
  }, [audioUri]);

  const player = useAudioPlayer(playableUri, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!status.error) return;
    if (
      audioUri &&
      isRemoteMediaUrl(audioUri) &&
      playableUri !== audioUri &&
      !retriedDirectRef.current
    ) {
      retriedDirectRef.current = true;
      clearCachedAudioUri(audioUri);
      setPlayableUri(audioUri);
      return;
    }
    onErrorRef.current('Ses kaydı oynatılamadı');
  }, [audioUri, playableUri, status.error]);

  const handleTogglePlay = async () => {
    if (resolving) return;
    if (!playableUri) {
      onErrorRef.current('Ses kaydı karşı cihazdan henüz yüklenmedi');
      return;
    }
    try {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      });
      player.volume = 1;
      if (status.playing) {
        player.pause();
      } else {
        const finished =
          status.didJustFinish ||
          status.playbackState === 'ended' ||
          (status.duration > 0 && status.currentTime >= status.duration - 0.15);
        if (finished) {
          await player.seekTo(0);
        }
        player.play();
      }
    } catch {
      onErrorRef.current('Ses kaydı açılamadı');
    }
  };

  const totalLabel =
    status.duration > 0
      ? formatClockSeconds(status.duration)
      : (durationLabel ?? '00:05');
  const timeText = status.playing
    ? `${formatClockSeconds(status.currentTime)} / ${totalLabel}`
    : totalLabel;

  return (
    <Pressable
      onPress={() => void handleTogglePlay()}
      disabled={resolving || !audioUri}
      style={({ pressed }) => [
        styles.audioRowBtn,
        (resolving || !audioUri) && { opacity: 0.7 },
        pressed && styles.pressedScale,
      ]}
    >
      <View style={styles.playPill}>
        <View style={styles.playIconCircle}>
          {status.playing ? (
            <Pause size={15} color={COLORS.onAccent} strokeWidth={1.75} />
          ) : (
            <Play size={15} color={COLORS.onAccent} strokeWidth={1.75} />
          )}
        </View>
        <Text style={styles.capsuleBodyText}>
          {resolving
            ? 'Ses hazırlanıyor...'
            : !playableUri
              ? 'Ses kaydı henüz yüklenmedi'
              : status.playing
                ? 'Duraklat'
                : 'Ses kaydını dinle'}
        </Text>
      </View>

      <View style={styles.audioRightMeta}>
        <Svg width={28} height={16} viewBox="0 0 28 16">
          <Rect x={2} y={5} width={2.4} height={6} rx={1.2} fill={COLORS.accent} opacity={0.45} />
          <Rect x={7} y={2} width={2.4} height={12} rx={1.2} fill={COLORS.accent} opacity={0.75} />
          <Rect x={12} y={4} width={2.4} height={8} rx={1.2} fill={COLORS.honeyMark} />
          <Rect x={17} y={1} width={2.4} height={14} rx={1.2} fill={COLORS.accent} opacity={0.8} />
          <Rect x={22} y={5} width={2.4} height={6} rx={1.2} fill={COLORS.accent} opacity={0.45} />
        </Svg>
        <Text style={styles.audioDuration}>{timeText}</Text>
      </View>
    </Pressable>
  );
}

function CapsulePhotoContent({
  uri,
  onOpenFull,
}: {
  uri?: string;
  onOpenFull: (uri: string) => void;
}) {
  const [loadError, setLoadError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setLoadError(false);
  }, [uri]);

  const available = Boolean(
    uri && (isRemoteMediaUrl(uri) || localFileExists(uri))
  );

  if (!available) {
    return (
      <View style={styles.photoFallbackBox}>
        <Camera size={18} color={COLORS.accent} strokeWidth={1.5} />
        <Text style={styles.photoFallbackText}>
          Fotoğraf karşı cihazdan henüz yüklenmedi
        </Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <Pressable
        onPress={() => {
          setLoadError(false);
          setRetryTick((t) => t + 1);
        }}
        style={styles.photoFallbackBox}
      >
        <Camera size={18} color={COLORS.accent} strokeWidth={1.5} />
        <Text style={styles.photoFallbackText}>
          Fotoğraf yüklenemedi · Tekrar denemek için dokun
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() => {
        if (uri) onOpenFull(uri);
      }}
      accessibilityLabel="Fotoğrafı orijinal tam ekran aç"
      style={styles.capsulePhotoWrap}
    >
      <Image
        key={`${uri}-${retryTick}`}
        source={{ uri }}
        style={styles.capsuleImage}
        resizeMode="cover"
        onError={() => setLoadError(true)}
      />
      <View style={styles.photoExpandBadge}>
        <Maximize2 size={12} color={COLORS.onAccent} strokeWidth={1.8} />
        <Text style={styles.photoExpandText}>Tam ekran</Text>
      </View>
    </Pressable>
  );
}

function renderSealedCapsule(kind: CapsuleItem['kind']) {
  if (kind === 'photo') {
    return (
      <View style={styles.sealedPhotoBox}>
        <View style={styles.photoSealBadge}>
          <Camera size={20} color={COLORS.accent} strokeWidth={1.5} />
          <View style={styles.photoSealMiniLock}>
            <Lock size={10} color={COLORS.onAccent} strokeWidth={1.75} />
          </View>
        </View>
        <View style={styles.sealedTextCol}>
          <Text style={styles.sealedTitle}>{getSealedLabel('photo')}</Text>
          <Text style={styles.sealedSub}>
            Çerçeveli mühür · 100 m altında açılır
          </Text>
        </View>
      </View>
    );
  }

  if (kind === 'audio') {
    return (
      <View style={styles.sealedAudioBox}>
        <View style={styles.audioSealEmblem}>
          <Svg width={40} height={32} viewBox="0 0 40 32">
            <Rect x={3} y={11} width={2.5} height={10} rx={1.25} fill={COLORS.accent} opacity={0.35} />
            <Rect x={8} y={6} width={2.5} height={20} rx={1.25} fill={COLORS.accent} opacity={0.6} />
            <Rect x={29.5} y={6} width={2.5} height={20} rx={1.25} fill={COLORS.honeyMark} opacity={0.65} />
            <Rect x={34.5} y={11} width={2.5} height={10} rx={1.25} fill={COLORS.honeyMark} opacity={0.35} />
            <Circle cx={20} cy={16} r={7.5} fill={COLORS.bgCard} stroke={COLORS.hairlineStrong} strokeWidth={1.2} />
          </Svg>
          <View style={styles.audioSealLockCenter}>
            <Lock size={11} color={COLORS.accent} strokeWidth={1.75} />
          </View>
        </View>
        <View style={styles.sealedTextCol}>
          <Text style={styles.sealedTitle}>{getSealedLabel('audio')}</Text>
          <Text style={styles.sealedSub}>
            Ses dalgası mührü · 100 m altında açılır
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sealedBox}>
      <View style={styles.textSealBadge}>
        <Lock size={15} color={COLORS.textSecondary} strokeWidth={1.5} />
      </View>
      <View style={styles.sealedTextCol}>
        <Text style={styles.sealedTitle}>{getSealedLabel('text')}</Text>
        <Text style={styles.sealedSub}>100 m altında açılır</Text>
      </View>
    </View>
  );
}

export function YakinlikScreen() {
  const {
    state,
    distKm,
    bothLocationsReady,
    isUnder100m,
    isSupabaseConnected,
    partnerSyncHolding,
    addCapsuleNote,
    addPhotoCapsule,
    addAudioCapsule,
    broadcastEvent,
    showToast,
  } = useCouple();

  const [isHolding, setIsHolding] = useState(false);
  const [capsuleInput, setCapsuleInput] = useState('');
  const [recordStartMs, setRecordStartMs] = useState<number | null>(null);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const [fullPhotoUri, setFullPhotoUri] = useState<string | null>(null);
  const [waveBandWidth, setWaveBandWidth] = useState(320);

  const recorder = useAudioRecorder(VOICE_RECORDING_PRESET);
  const recorderState = useAudioRecorderState(recorder);

  useEffect(() => {
    if (!recorderState.isRecording || !recordStartMs) {
      setRecordElapsedSec(0);
      return;
    }
    const tick = () => {
      setRecordElapsedSec(Math.max(0, Math.floor((Date.now() - recordStartMs) / 1000)));
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [recorderState.isRecording, recordStartMs]);

  const sonar1Anim = useRef(new Animated.Value(0)).current;
  const sonar2Anim = useRef(new Animated.Value(0)).current;
  const padScale = useRef(new Animated.Value(1)).current;
  const waveOpacity = useRef(new Animated.Value(0)).current;
  const waveShift = useRef(new Animated.Value(0)).current;

  const hapticIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lubDubTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const waveAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  // Bulut bağlıyken iki kişi aynı anda basınca; yerel önizlemede basılı tutunca aynı efekt çalışır
  const isSynced = isSupabaseConnected
    ? isHolding && partnerSyncHolding
    : isHolding;
  const isWaitingPartner =
    isSupabaseConnected && isHolding && !partnerSyncHolding;

  const triggerHeartbeatPulse = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    lubDubTimeoutRef.current = setTimeout(() => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, 145);
  };

  useEffect(() => {
    if (isSynced) {
      sonar1Anim.setValue(0);
      sonar2Anim.setValue(0);
      waveShift.setValue(0);

      Animated.timing(waveOpacity, {
        toValue: 1,
        duration: 180,
        easing: EASE_OUT,
        useNativeDriver: true,
      }).start();

      pulseAnimRef.current = Animated.loop(
        Animated.parallel([
          Animated.timing(sonar1Anim, {
            toValue: 1,
            duration: 1040,
            easing: EASE_OUT,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(360),
            Animated.timing(sonar2Anim, {
              toValue: 1,
              duration: 1040,
              easing: EASE_OUT,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(padScale, {
              toValue: 1.06,
              duration: 160,
              easing: EASE_OUT,
              useNativeDriver: true,
            }),
            Animated.timing(padScale, {
              toValue: 0.98,
              duration: 140,
              easing: EASE_OUT,
              useNativeDriver: true,
            }),
            Animated.timing(padScale, {
              toValue: 1.04,
              duration: 140,
              easing: EASE_OUT,
              useNativeDriver: true,
            }),
            Animated.timing(padScale, {
              toValue: 1,
              duration: 600,
              easing: EASE_OUT,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      pulseAnimRef.current.start();

      waveAnimRef.current = Animated.loop(
        Animated.timing(waveShift, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      waveAnimRef.current.start();

      triggerHeartbeatPulse();
      hapticIntervalRef.current = setInterval(triggerHeartbeatPulse, 960);
    } else {
      pulseAnimRef.current?.stop();
      waveAnimRef.current?.stop();
      sonar1Anim.setValue(0);
      sonar2Anim.setValue(0);
      padScale.setValue(1);
      Animated.timing(waveOpacity, {
        toValue: 0,
        duration: 180,
        easing: EASE_OUT,
        useNativeDriver: true,
      }).start();

      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }
      if (lubDubTimeoutRef.current) {
        clearTimeout(lubDubTimeoutRef.current);
        lubDubTimeoutRef.current = null;
      }
    }

    return () => {
      pulseAnimRef.current?.stop();
      waveAnimRef.current?.stop();
      if (hapticIntervalRef.current) {
        clearInterval(hapticIntervalRef.current);
        hapticIntervalRef.current = null;
      }
      if (lubDubTimeoutRef.current) {
        clearTimeout(lubDubTimeoutRef.current);
        lubDubTimeoutRef.current = null;
      }
    };
  }, [isSynced, padScale, sonar1Anim, sonar2Anim, waveOpacity, waveShift]);

  const handlePressIn = () => {
    setIsHolding(true);
    broadcastEvent({ type: 'touch_start', sender: state.me.name });
  };

  const handlePressOut = () => {
    setIsHolding(false);
    broadcastEvent({ type: 'touch_end', sender: state.me.name });
  };

  const handleAddCapsule = () => {
    if (!capsuleInput.trim()) return;
    addCapsuleNote(capsuleInput);
    setCapsuleInput('');
  };

  const handlePickPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('camera', 'Fotoğraf eklemek için galeri izni gerekiyor');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.52,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        addPhotoCapsule(res.assets[0].uri, capsuleInput);
        setCapsuleInput('');
      }
    } catch {
      showToast('camera', 'Galeri açılamadı');
    }
  };

  const handleToggleRecordAudio = async () => {
    try {
      if (recorderState.isRecording) {
        const stopRes = (await recorder.stop()) as { url?: string } | void;
        await new Promise((resolve) => setTimeout(resolve, 120));
        await setAudioModeAsync({
          allowsRecording: false,
          playsInSilentMode: true,
          shouldRouteThroughEarpiece: false,
        });
        const rawUri = recorder.uri || stopRes?.url || recorderState.url || '';
        const durationSec = recordStartMs
          ? Math.max(1, Math.round((Date.now() - recordStartMs) / 1000))
          : 5;
        setRecordStartMs(null);
        if (rawUri) {
          const persistedUri = await persistRecordedAudioLocally(rawUri);
          addAudioCapsule(persistedUri, durationSec);
        } else {
          showToast('mic', 'Ses kaydı kaydedilemedi, tekrar dene');
        }
        return;
      }

      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        showToast('mic', 'Ses kaydı için mikrofon izni gerekiyor');
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
        shouldRouteThroughEarpiece: false,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecordStartMs(Date.now());
      showToast('mic', 'Ses kaydediliyor — bitirmek için tekrar bas');
    } catch {
      setRecordStartMs(null);
      showToast('mic', 'Ses kaydı başlatılamadı');
    }
  };

  const shortDist = bothLocationsReady
    ? formatDistance(distKm)
    : 'Konum bekleniyor';
  const ring1Scale = sonar1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.52],
  });
  const ring1Opacity = sonar1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 0],
  });
  const ring2Scale = sonar2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.52],
  });
  const ring2Opacity = sonar2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 0],
  });
  const waveTranslateX = waveShift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -waveBandWidth],
  });

  const syncStatusLabel = isSynced
    ? 'Aynı ritimdesiniz'
    : isWaitingPartner
      ? `${state.partner.name} bekleniyor`
      : 'Aynı anda basılı tutun';

  return (
    <View style={styles.container}>
      {/* Modül 4: Eşzamanlı Parmak İzi Kalp Ritmi Senkronu */}
      <View style={styles.syncCard}>
        <View style={styles.syncHeader}>
          <Text style={styles.cardTitle}>Kalp ritmi senkronu</Text>
          <Text style={styles.syncDesc}>
            İkiniz aynı anda basılı tuttuğunuzda kalp atışlarınız tek ritimde
            buluşur.
          </Text>
        </View>

        <View style={styles.padStage}>
          {isSynced && (
            <>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.sonarRing,
                  {
                    opacity: ring1Opacity,
                    transform: [{ scale: ring1Scale }],
                  },
                ]}
              />
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.sonarRing,
                  {
                    borderColor: COLORS.honeyMark,
                    opacity: ring2Opacity,
                    transform: [{ scale: ring2Scale }],
                  },
                ]}
              />
            </>
          )}

          <Animated.View style={{ transform: [{ scale: padScale }] }}>
            <Pressable
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              style={[
                styles.touchPad,
                {
                  borderColor:
                    isSynced || isWaitingPartner
                      ? COLORS.accent
                      : COLORS.hairlineStrong,
                },
              ]}
            >
              <Fingerprint size={32} color={COLORS.accent} strokeWidth={1.5} />
              <Text style={styles.padLabel}>
                {isSynced
                  ? 'Senkron aktif'
                  : isWaitingPartner
                    ? 'Bekleniyor'
                    : 'Basılı tut'}
              </Text>
            </Pressable>
          </Animated.View>
        </View>

        {/* Kart Genişliğinde Büyük Kalp Ritmi Dalgası */}
        <View
          style={styles.waveBand}
          onLayout={(e) => setWaveBandWidth(Math.max(120, e.nativeEvent.layout.width))}
        >
          {/* Sakin taban çizgisi */}
          <Svg width="100%" height={68} style={StyleSheet.absoluteFill}>
            <Line
              x1={0}
              y1={34}
              x2="100%"
              y2={34}
              stroke={COLORS.hairlineStrong}
              strokeWidth={1.5}
            />
          </Svg>

          {/* Senkron Aktifken Akan Büyük Mürekkep & Bal Kalp Dalgası */}
          <Animated.View
            pointerEvents="none"
            style={{
              width: waveBandWidth * 2,
              height: 68,
              opacity: waveOpacity,
              transform: [{ translateX: waveTranslateX }],
            }}
          >
            <Svg width={waveBandWidth * 2} height={68} viewBox="0 0 640 68">
              <Path
                d={HEARTBEAT_WAVE_PATH}
                fill="none"
                stroke={COLORS.honeyMark}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.4}
                transform="translate(8, 2)"
              />
              <Path
                d={HEARTBEAT_WAVE_PATH}
                fill="none"
                stroke={COLORS.accent}
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        </View>

        <Text
          style={[
            styles.syncStatusText,
            { color: isSynced ? COLORS.accent : COLORS.textSecondary },
          ]}
        >
          {syncStatusLabel}
        </Text>
      </View>

      {/* Modül 5: 100 Metre Mesafe Kilitli Zaman Kapsülü (%100 Opak Mühür) */}
      <View style={styles.card}>
        <View style={styles.capsuleHeaderRow}>
          <View style={styles.capsuleTitleCol}>
            <Text style={styles.cardTitle}>Zaman kapsülü</Text>
            <Text style={styles.cardDescLeft}>
              Mesafe 100 metrenin altına indiğinde kilitli anılar otomatik
              açılır.
            </Text>
          </View>
        </View>

        <View style={styles.capsuleList}>
          {state.capsules.map((item, idx) => {
            const badgeText = isUnder100m
              ? item.kind === 'audio'
                ? 'Dinlenebilir'
                : idx === 0
                  ? `Açıldı · ${shortDist}`
                  : 'Açık'
              : item.kind === 'audio'
                ? 'Kilitli'
                : idx === 0
                  ? `Kilitli · ${shortDist}`
                  : '100 m kilitli';

            return (
              <View key={item.id} style={styles.capsuleItem}>
                <View style={styles.capsuleItemTop}>
                  <View style={styles.capsuleItemLeft}>
                    {renderCapsuleIcon(item.kind)}
                    <Text style={styles.capsuleTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                  </View>
                  <View style={styles.capsuleBadgeRow}>
                    {isUnder100m ? (
                      <Unlock
                        size={16}
                        color={COLORS.positive}
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Lock
                        size={16}
                        color={COLORS.textMuted}
                        strokeWidth={1.5}
                      />
                    )}
                    <Text
                      style={[
                        styles.capsuleBadgeText,
                        {
                          color: isUnder100m
                            ? COLORS.positive
                            : COLORS.textMuted,
                        },
                      ]}
                    >
                      {badgeText}
                    </Text>
                  </View>
                </View>

                {!isUnder100m ? (
                  renderSealedCapsule(item.kind)
                ) : (
                  <View style={styles.capsuleBody}>
                    {item.kind === 'audio' ? (
                      <AudioCapsulePlayer
                        audioUri={item.audioUri}
                        durationLabel={item.durationLabel}
                        onError={(msg) => showToast('mic', msg)}
                      />
                    ) : (
                      <View style={styles.textAndPhoto}>
                        <CapsulePhotoContent
                          uri={item.imageUri}
                          onOpenFull={(uri) => setFullPhotoUri(uri)}
                        />
                        <Text style={styles.capsuleBodyText}>{item.body}</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Not, Fotoğraf & Ses Ekleme */}
        <View style={styles.addSection}>
          <View style={styles.addCapsuleRow}>
            <TextInput
              value={capsuleInput}
              onChangeText={setCapsuleInput}
              placeholder="Kapsüle not bırak"
              placeholderTextColor={COLORS.textMuted}
              style={styles.capsuleInput}
            />
            <Pressable
              onPress={handleAddCapsule}
              style={({ pressed }) => [
                styles.lockBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.lockBtnText}>Kilitle</Text>
            </Pressable>
          </View>

          <View style={styles.mediaActionsRow}>
            <Pressable
              onPress={handlePickPhoto}
              style={({ pressed }) => [
                styles.mediaBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Camera size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
              <Text style={styles.mediaBtnText}>Fotoğraf ekle</Text>
            </Pressable>

            <Pressable
              onPress={handleToggleRecordAudio}
              style={({ pressed }) => [
                styles.mediaBtn,
                recorderState.isRecording && styles.mediaBtnRecording,
                pressed && styles.pressedScale,
              ]}
            >
              {recorderState.isRecording ? (
                <Square size={16} color={COLORS.onAccent} strokeWidth={1.5} />
              ) : (
                <Mic size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
              )}
              <Text
                style={[
                  styles.mediaBtnText,
                  recorderState.isRecording && { color: COLORS.onAccent },
                ]}
              >
                {recorderState.isRecording
                  ? `Kaydı durdur (${formatClockSeconds(recordElapsedSec)})`
                  : 'Ses kaydet'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Orijinal Tam Ekran Fotoğraf Modalı */}
      <Modal
        visible={Boolean(fullPhotoUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setFullPhotoUri(null)}
      >
        <View style={styles.photoModalBackdrop}>
          <Pressable
            onPress={() => setFullPhotoUri(null)}
            accessibilityLabel="Tam ekran fotoğrafı kapat"
            style={styles.photoModalCloseBtn}
          >
            <X size={18} color="#FAF7F0" strokeWidth={2} />
            <Text style={styles.photoModalCloseText}>Kapat</Text>
          </Pressable>
          {fullPhotoUri ? (
            <Image
              source={{ uri: fullPhotoUri }}
              style={styles.photoModalImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  syncCard: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    alignItems: 'center',
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  syncHeader: {
    alignItems: 'center',
    gap: 4,
  },
  cardTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  syncDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  padStage: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sonarRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  touchPad: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  padLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  waveBand: {
    width: '100%',
    height: 68,
    borderRadius: 12,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  syncStatusText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  capsuleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  capsuleTitleCol: {
    flex: 1,
    gap: 4,
  },
  cardDescLeft: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  capsuleList: {
    gap: 12,
  },
  capsuleItem: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  capsuleItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  capsuleItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  capsuleTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  capsuleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  capsuleBadgeText: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
  },
  sealedBox: {
    minHeight: 58,
    borderRadius: 10,
    backgroundColor: COLORS.sealedPaper,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textSealBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealedPhotoBox: {
    minHeight: 86,
    borderRadius: 12,
    backgroundColor: COLORS.sealedPaper,
    borderWidth: 1,
    borderColor: 'rgba(201, 147, 46, 0.38)',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  photoSealBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.5,
    borderColor: COLORS.honeyMark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSealMiniLock: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.accent,
    borderWidth: 1.5,
    borderColor: COLORS.sealedPaper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealedAudioBox: {
    minHeight: 70,
    borderRadius: 10,
    backgroundColor: COLORS.sealedPaper,
    borderWidth: 1,
    borderColor: 'rgba(43, 84, 138, 0.25)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  audioSealEmblem: {
    width: 42,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioSealLockCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sealedTextCol: {
    flex: 1,
    gap: 2,
  },
  sealedTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  sealedSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  capsuleBody: {
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 8,
    padding: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  textAndPhoto: {
    gap: 8,
  },
  capsulePhotoWrap: {
    position: 'relative',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: COLORS.bgCard,
  },
  capsuleImage: {
    width: '100%',
    height: 196,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
  },
  photoExpandBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(24, 37, 56, 0.72)',
  },
  photoExpandText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    color: COLORS.onAccent,
  },
  photoModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 36, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  photoModalCloseBtn: {
    position: 'absolute',
    top: 48,
    right: 18,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  photoModalCloseText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: '#FAF7F0',
  },
  photoModalImage: {
    width: '100%',
    height: '82%',
  },
  photoFallbackBox: {
    width: '100%',
    minHeight: 92,
    borderRadius: 8,
    backgroundColor: COLORS.sealedPaper,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 6,
  },
  photoFallbackText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  capsuleBodyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  audioRowBtn: {
    minHeight: 42,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  playPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  audioDuration: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  addSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    gap: 12,
  },
  addCapsuleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  capsuleInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  lockBtn: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  mediaActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mediaBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mediaBtnRecording: {
    backgroundColor: COLORS.negative,
    borderColor: COLORS.negative,
  },
  mediaBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
});
