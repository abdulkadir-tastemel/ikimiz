import * as Clipboard from 'expo-clipboard';
import {
  ArrowLeft,
  Check,
  Copy,
  KeyRound,
  RefreshCw,
  Sparkles,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCouple } from '../context/CoupleContext';
import type { JoinAsPartnerBResult } from '../services/coupleSync';
import { COLORS, FONTS } from '../theme/tokens';
import type { PersonProfile } from '../types/app';
import { computeTogetherDays } from '../utils/geo';
import { AvatarEditorFields } from './AvatarEditorFields';
import { BrandLogo } from './BrandLogo';
import { DottedBackground } from './DottedBackground';

type OnboardingStep = 'choice' | 'create' | 'join';

function generatePairingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `IKMZ-${suffix}`;
}

export function OnboardingModal() {
  const {
    hydrated,
    state,
    completeCreatorOnboarding,
    lookupCoupleByCode,
    finalizePartnerBOnboarding,
    showToast,
  } = useCouple();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<OnboardingStep>('choice');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Partner 1 (Creator) state
  const [pairingCode, setPairingCode] = useState(generatePairingCode);
  const [startDate, setStartDate] = useState('2025-10-17');
  const [creatorTab, setCreatorTab] = useState<'me' | 'partner'>('me');
  const [creatorMe, setCreatorMe] = useState<PersonProfile>({
    name: 'Sen',
    lat: 36.86644,
    lng: 30.63031,
    steps: 0,
    activity: 'Ders çalışıyor',
    feelingText: 'Seni özledi',
    gender: 'male',
    hairStyle: 'short',
    hairColor: '#1E1B18',
    shirtColor: '#2B548A',
    glasses: 'none',
    hasRealGps: false,
  });
  const [creatorPartnerPreset, setCreatorPartnerPreset] =
    useState<PersonProfile>({
      name: 'Sevgilim',
      lat: 36.88694,
      lng: 30.70333,
      steps: 0,
      activity: 'Dinleniyor',
      feelingText: 'Seni özledi',
      gender: 'female',
      hairStyle: 'straight',
      hairColor: '#5C3A21',
      shirtColor: '#C28D2E',
      glasses: 'none',
      hasRealGps: false,
    });

  // Partner 2 (Joiner) state
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [foundRoom, setFoundRoom] = useState<
    Extract<JoinAsPartnerBResult, { ok: true }> | null
  >(null);
  const [partnerBMe, setPartnerBMe] = useState<PersonProfile | null>(null);

  useEffect(() => {
    if (!state.onboardingCompleted) {
      setStep('choice');
      setErrorMsg(null);
      setFoundRoom(null);
      setPartnerBMe(null);
      setPairingCode(generatePairingCode());
    }
  }, [state.onboardingCompleted]);

  if (!hydrated || state.onboardingCompleted) {
    return null;
  }

  const handleCopyCode = async () => {
    const code = pairingCode.trim().toUpperCase();
    await Clipboard.setStringAsync(code);
    showToast('check', `Bağlantı kodu (${code}) panoya kopyalandı`);
  };

  const handleFinishCreate = async () => {
    const cleanCode = pairingCode.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setErrorMsg('Lütfen en az 4 karakterli bir bağlantı kodu yaz.');
      return;
    }
    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())
      ? startDate.trim()
      : '2025-10-17';
    const finalMe: PersonProfile = {
      ...creatorMe,
      name: creatorMe.name.trim() || 'Ben',
      gender: 'male',
    };
    const finalPartner: PersonProfile = {
      ...creatorPartnerPreset,
      name: creatorPartnerPreset.name.trim() || 'Sevgilim',
      gender: 'female',
    };

    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await completeCreatorOnboarding({
        pairingCode: cleanCode,
        relationshipStartDate: cleanDate,
        me: finalMe,
        partnerPreset: finalPartner,
      });
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Oda oluşturulamadı, bağlantını kontrol et.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLookupRoom = async () => {
    const cleanCode = joinCodeInput.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setErrorMsg('Lütfen sevgilinin verdiği bağlantı kodunu tam yaz.');
      return;
    }

    setErrorMsg(null);
    setBusy(true);
    try {
      const res = await lookupCoupleByCode(cleanCode);
      if (!res.ok) {
        setErrorMsg(
          'Bu kodla açılmış bir oda bulunamadı. Kodu kontrol edip tekrar dene.'
        );
        return;
      }
      setFoundRoom(res);
      setPartnerBMe({
        ...res.inheritedMe,
        gender: 'female',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleFinishJoin = async () => {
    if (!foundRoom || !partnerBMe) return;
    setBusy(true);
    try {
      await finalizePartnerBOnboarding({
        pairingCode: joinCodeInput.trim().toUpperCase(),
        result: foundRoom,
        finalMe: {
          ...partnerBMe,
          name: partnerBMe.name.trim() || 'Sevgilim',
          gender: 'female',
        },
      });
    } finally {
      setBusy(false);
    }
  };

  const creatorDaysPreview = computeTogetherDays(startDate.trim());
  const joinDaysPreview = foundRoom?.relationshipStartDate
    ? computeTogetherDays(foundRoom.relationshipStartDate)
    : 1;

  return (
    <Modal visible animationType="fade" onRequestClose={() => undefined}>
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
        ]}
      >
        <DottedBackground />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Üst Başlık */}
          <View style={styles.brandRow}>
            <BrandLogo />
            <View style={{ flex: 1 }}>
              <Text style={styles.brandTitle}>İkimiz</Text>
              <Text style={styles.brandSub}>
                İkinize özel sade defter kurulumu
              </Text>
            </View>
            {step !== 'choice' && (
              <Pressable
                onPress={() => {
                  setStep('choice');
                  setErrorMsg(null);
                }}
                style={styles.backBtn}
              >
                <ArrowLeft size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
                <Text style={styles.backBtnText}>Geri</Text>
              </Pressable>
            )}
          </View>

          {step === 'choice' && (
            <View style={styles.choiceStack}>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Kurulum nasıl yapılsın</Text>
                <Text style={styles.cardDesc}>
                  İlk telefonu sen hazırlıyorsan yeni oda kur. Sevgilin kodu
                  girdiğinde isim, avatar ve tarih ayarların doğrudan
                  telefonuna yüklenir.
                </Text>

                <Pressable
                  onPress={() => setStep('create')}
                  style={({ pressed }) => [
                    styles.choiceCard,
                    styles.choiceCardPrimary,
                    pressed && styles.pressedScale,
                  ]}
                >
                  <View style={styles.choiceIconWrap}>
                    <Sparkles size={18} color={COLORS.accent} strokeWidth={1.5} />
                  </View>
                  <View style={styles.choiceTextCol}>
                    <Text style={styles.choiceTitle}>Odayı ben kuruyorum</Text>
                    <Text style={styles.choiceSub}>
                      Erkek & kadın avatarlarını ve başlangıç tarihini belirle,
                      eşleşme kodunu al
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setStep('join')}
                  style={({ pressed }) => [
                    styles.choiceCard,
                    pressed && styles.pressedScale,
                  ]}
                >
                  <View
                    style={[
                      styles.choiceIconWrap,
                      { backgroundColor: COLORS.honeySurface },
                    ]}
                  >
                    <KeyRound size={18} color={COLORS.honeyInk} strokeWidth={1.5} />
                  </View>
                  <View style={styles.choiceTextCol}>
                    <Text style={styles.choiceTitle}>Bağlantı koduyla katıl</Text>
                    <Text style={styles.choiceSub}>
                      Sevgilinin sana verdiği kodu gir; hazırladığı ayarlar ve
                      kadın avatarın otomatik açılsın
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          )}

          {step === 'create' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Odanızı ve avatarları hazırla</Text>

              {/* Eşleşme Kodu */}
              <View style={styles.codeCard}>
                <Text style={styles.fieldLabel}>
                  Sevgiline vereceğin bağlantı kodu
                </Text>
                <View style={styles.codeRow}>
                  <TextInput
                    value={pairingCode}
                    onChangeText={(val) =>
                      setPairingCode(val.toUpperCase())
                    }
                    autoCapitalize="characters"
                    style={styles.codeInput}
                  />
                  <Pressable
                    onPress={() => setPairingCode(generatePairingCode())}
                    accessibilityLabel="Yeni kod üret"
                    style={styles.iconSquareBtn}
                  >
                    <RefreshCw
                      size={15}
                      color={COLORS.textPrimary}
                      strokeWidth={1.5}
                    />
                  </Pressable>
                  <Pressable onPress={handleCopyCode} style={styles.copyBtn}>
                    <Copy size={14} color={COLORS.textPrimary} strokeWidth={1.5} />
                    <Text style={styles.copyBtnText}>Kopyala</Text>
                  </Pressable>
                </View>
              </View>

              {/* Sen (Erkek) / Sevgilin (Kadın) Seçici */}
              <View style={styles.switchRow}>
                <Pressable
                  onPress={() => setCreatorTab('me')}
                  style={[
                    styles.switchBtn,
                    creatorTab === 'me' && styles.switchBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.switchText,
                      {
                        color:
                          creatorTab === 'me'
                            ? COLORS.textPrimary
                            : COLORS.textMuted,
                      },
                    ]}
                  >
                    Sen · Erkek
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setCreatorTab('partner')}
                  style={[
                    styles.switchBtn,
                    creatorTab === 'partner' && styles.switchBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.switchText,
                      {
                        color:
                          creatorTab === 'partner'
                            ? COLORS.textPrimary
                            : COLORS.textMuted,
                      },
                    ]}
                  >
                    Sevgilin · Kadın
                  </Text>
                </Pressable>
              </View>

              {creatorTab === 'me' ? (
                <AvatarEditorFields
                  person={creatorMe}
                  gender="male"
                  namePlaceholder="Senin adın"
                  onChange={(patch) =>
                    setCreatorMe((prev) => ({
                      ...prev,
                      ...patch,
                      gender: 'male',
                    }))
                  }
                />
              ) : (
                <AvatarEditorFields
                  person={creatorPartnerPreset}
                  gender="female"
                  namePlaceholder="Sevgilinin adı"
                  onChange={(patch) =>
                    setCreatorPartnerPreset((prev) => ({
                      ...prev,
                      ...patch,
                      gender: 'female',
                    }))
                  }
                />
              )}

              {/* İlişki Başlangıç Tarihi */}
              <View style={styles.dateSection}>
                <View style={styles.dateHeader}>
                  <Text style={styles.fieldLabel}>
                    İlişki başlangıç tarihi (YYYY-AA-GG)
                  </Text>
                  <Text style={styles.daysBadge}>{creatorDaysPreview}. gün</Text>
                </View>
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="2025-10-17"
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.textInput}
                />
              </View>

              {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

              <Pressable
                onPress={() => void handleFinishCreate()}
                disabled={busy}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  busy && { opacity: 0.7 },
                  pressed && styles.pressedScale,
                ]}
              >
                {busy ? (
                  <ActivityIndicator size="small" color={COLORS.onAccent} />
                ) : (
                  <Text style={styles.primaryBtnText}>Odayı kur ve başla</Text>
                )}
              </Pressable>
            </View>
          )}

          {step === 'join' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Bağlantı koduyla katıl</Text>

              {!foundRoom || !partnerBMe ? (
                <>
                  <Text style={styles.cardDesc}>
                    Sevgilinin kurduğu odadaki kodu gir. Senin için hazırladığı
                    avatar, isim ve ilişki tarihi anında telefonuna aktarılır.
                  </Text>

                  <TextInput
                    value={joinCodeInput}
                    onChangeText={(val) => {
                      setJoinCodeInput(val.toUpperCase());
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Örnek: IKMZ-4821"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                    style={styles.codeInputLarge}
                  />

                  {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

                  <Pressable
                    onPress={() => void handleLookupRoom()}
                    disabled={busy}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      busy && { opacity: 0.7 },
                      pressed && styles.pressedScale,
                    ]}
                  >
                    {busy ? (
                      <ActivityIndicator size="small" color={COLORS.onAccent} />
                    ) : (
                      <Text style={styles.primaryBtnText}>Odaya bağlan</Text>
                    )}
                  </Pressable>
                </>
              ) : (
                <>
                  <View style={styles.matchedBanner}>
                    <Check size={16} color={COLORS.positive} strokeWidth={1.5} />
                    <Text style={styles.matchedBannerText}>
                      {foundRoom.creatorProfile.name ?? 'Partnerin'} ile
                      eşleştin · {joinDaysPreview}. gün ayarları yüklendi
                    </Text>
                  </View>

                  <AvatarEditorFields
                    person={partnerBMe}
                    gender="female"
                    namePlaceholder="Adın"
                    onChange={(patch) =>
                      setPartnerBMe((prev) =>
                        prev ? { ...prev, ...patch, gender: 'female' } : prev
                      )
                    }
                  />

                  <Pressable
                    onPress={() => void handleFinishJoin()}
                    disabled={busy}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      busy && { opacity: 0.7 },
                      pressed && styles.pressedScale,
                    ]}
                  >
                    {busy ? (
                      <ActivityIndicator size="small" color={COLORS.onAccent} />
                    ) : (
                      <Text style={styles.primaryBtnText}>
                        Onayla ve uygulamaya geç
                      </Text>
                    )}
                  </Pressable>
                </>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 18,
    color: COLORS.textPrimary,
  },
  brandSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  backBtn: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  choiceStack: {
    gap: 16,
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
  cardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  cardDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  choiceCard: {
    borderRadius: 12,
    padding: 16,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  choiceCardPrimary: {
    borderColor: COLORS.accent,
  },
  choiceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceTextCol: {
    flex: 1,
    gap: 4,
  },
  choiceTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  choiceSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  codeCard: {
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  fieldLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeInput: {
    flex: 1,
    height: 38,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    fontFamily: FONTS.monoMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  codeInputLarge: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    fontFamily: FONTS.monoMedium,
    fontSize: 16,
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  iconSquareBtn: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  copyBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  switchRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 8,
    padding: 4,
    gap: 6,
  },
  switchBtn: {
    flex: 1,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchBtnActive: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  switchText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  dateSection: {
    gap: 8,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  daysBadge: {
    fontFamily: FONTS.monoRegular,
    fontSize: 12,
    color: COLORS.honeyInk,
  },
  textInput: {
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
  matchedBanner: {
    backgroundColor: COLORS.positiveSoft,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  matchedBannerText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.positive,
  },
  errorText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.negative,
  },
  primaryBtn: {
    height: 46,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.onAccent,
  },
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
});
