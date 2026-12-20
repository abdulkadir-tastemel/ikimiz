import * as Clipboard from 'expo-clipboard';
import { Cloud, CloudOff, Copy, RotateCcw, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS } from '../theme/tokens';
import type { Gender } from '../types/app';
import { AvatarEditorFields } from './AvatarEditorFields';

export function AvatarSettingsModal() {
  const {
    state,
    avatarModalOpen,
    avatarEditTarget,
    setAvatarEditTarget,
    closeAvatarModal,
    setRelationshipStartDate,
    updateProfile,
    resetCoupleSetup,
    isSupabaseConnected,
    showToast,
  } = useCouple();

  const [dateInput, setDateInput] = useState(state.relationshipStartDate);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (avatarModalOpen) {
      setDateInput(state.relationshipStartDate);
      setConfirmReset(false);
    }
  }, [avatarModalOpen, state.relationshipStartDate]);

  const person = avatarEditTarget === 'me' ? state.me : state.partner;
  const targetGender: Gender =
    avatarEditTarget === 'me'
      ? state.myRole === 'partner_b'
        ? 'female'
        : 'male'
      : state.myRole === 'partner_b'
        ? 'male'
        : 'female';

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(state.pairingCode);
    showToast('check', `Eşleşme kodu (${state.pairingCode}) panoya kopyalandı`);
  };

  const handleSave = () => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
      setRelationshipStartDate(dateInput.trim());
    }
    closeAvatarModal();
    showToast('check', 'Avatar ve eşleşme ayarları eşitlendi');
  };

  const handleResetSetup = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    closeAvatarModal();
    await resetCoupleSetup();
  };

  return (
    <Modal
      visible={avatarModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeAvatarModal}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <View style={styles.header}>
            <Text style={styles.title}>Avatarları ve isimleri düzenle</Text>
            <Pressable
              onPress={closeAvatarModal}
              accessibilityLabel="Kapat"
              style={styles.closeBtn}
            >
              <X size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Ben / Partner Seçimi */}
            <View style={styles.targetSwitch}>
              <Pressable
                onPress={() => setAvatarEditTarget('me')}
                style={[
                  styles.targetBtn,
                  avatarEditTarget === 'me' && styles.targetBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.targetBtnText,
                    {
                      color:
                        avatarEditTarget === 'me'
                          ? COLORS.textPrimary
                          : COLORS.textMuted,
                      fontFamily:
                        avatarEditTarget === 'me'
                          ? FONTS.sansMedium
                          : FONTS.sansRegular,
                    },
                  ]}
                >
                  Senin avatarın
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setAvatarEditTarget('partner')}
                style={[
                  styles.targetBtn,
                  avatarEditTarget === 'partner' && styles.targetBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.targetBtnText,
                    {
                      color:
                        avatarEditTarget === 'partner'
                          ? COLORS.textPrimary
                          : COLORS.textMuted,
                      fontFamily:
                        avatarEditTarget === 'partner'
                          ? FONTS.sansMedium
                          : FONTS.sansRegular,
                    },
                  ]}
                >
                  {state.partner.name}'in avatarı
                </Text>
              </Pressable>
            </View>

            <AvatarEditorFields
              person={{ ...person, gender: targetGender }}
              gender={targetGender}
              namePlaceholder={avatarEditTarget === 'me' ? 'Adın' : 'Sevgilinin adı'}
              onChange={(patch) =>
                updateProfile(avatarEditTarget, {
                  ...patch,
                  gender: targetGender,
                })
              }
            />

            {/* İlişki Başlangıç Tarihi */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                İlişki başlangıç tarihi (YYYY-AA-GG)
              </Text>
              <TextInput
                value={dateInput}
                onChangeText={setDateInput}
                placeholder="2025-10-17"
                placeholderTextColor={COLORS.textMuted}
                style={styles.textInput}
              />
            </View>

            {/* Çift Eşleşme & Bulut Durumu */}
            <View style={styles.pairingBox}>
              <View style={styles.pairingHeader}>
                <View style={styles.pairingStatusRow}>
                  {isSupabaseConnected ? (
                    <Cloud size={14} color={COLORS.positive} strokeWidth={1.5} />
                  ) : (
                    <CloudOff size={14} color={COLORS.honeyInk} strokeWidth={1.5} />
                  )}
                  <Text style={styles.pairingTitle}>
                    {isSupabaseConnected
                      ? state.myRole === 'partner_a'
                        ? 'Oda Sahibi (Partner 1 · Erkek)'
                        : 'Katılımcı (Partner 2 · Kadın)'
                      : 'Yerel Önizleme Modu'}
                  </Text>
                </View>
              </View>

              <View style={styles.codeRow}>
                <View style={styles.codeReadonlyBox}>
                  <Text style={styles.codeReadonlyText}>{state.pairingCode}</Text>
                </View>
                <Pressable onPress={handleCopyCode} style={styles.copyBtn}>
                  <Copy size={13} color={COLORS.textPrimary} strokeWidth={1.5} />
                  <Text style={styles.copyBtnText}>Kopyala</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => void handleResetSetup()}
                style={styles.resetBtn}
              >
                <RotateCcw
                  size={13}
                  color={confirmReset ? COLORS.negative : COLORS.textSecondary}
                  strokeWidth={1.5}
                />
                <Text
                  style={[
                    styles.resetBtnText,
                    confirmReset && { color: COLORS.negative },
                  ]}
                >
                  {confirmReset
                    ? 'Emin misin? Onaylamak için tekrar dokun'
                    : 'Farklı kodla eşleş · Kurulumu sıfırla'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>

          <Pressable onPress={handleSave} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Değişiklikleri kaydet</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '88%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 14,
    paddingBottom: 4,
  },
  targetSwitch: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 8,
    padding: 4,
    gap: 6,
  },
  targetBtn: {
    flex: 1,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  targetBtnActive: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  targetBtnText: {
    fontSize: 12,
    fontFamily: FONTS.sansMedium,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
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
  pairingBox: {
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  pairingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pairingStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pairingTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeReadonlyBox: {
    flex: 1,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    justifyContent: 'center',
  },
  codeReadonlyText: {
    fontFamily: FONTS.monoMedium,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  copyBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  copyBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 2,
  },
  resetBtnText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  saveBtn: {
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
});
