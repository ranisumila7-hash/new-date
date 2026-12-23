import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import { Button, Card } from '../../components/ui/Button';
import { supabase } from '../../services/database/supabase';
import { requestCreatorPayout } from '../../services/giftService';
import { useAuthStore } from '../../hooks/useStore';

const WalletScreen = () => {
  const { user } = useAuthStore();
  const [coins, setCoins] = useState(0);
  const [withdrawableUsd, setWithdrawableUsd] = useState(0);
  const [payoutMethod, setPayoutMethod] = useState<'Payoneer' | 'Wise' | 'USDT (TRC20)'>('Payoneer');
  const [payoutDetails, setPayoutDetails] = useState('');
  const [loading, setLoading] = useState(false);

  const loadWallet = async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('wallets')
      .select('soul_coins, withdrawable_usd')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setCoins(data.soul_coins || 0);
      setWithdrawableUsd(Number(data.withdrawable_usd || 0));
    }
  };

  useEffect(() => {
    loadWallet();
  }, [user?.id]);

  const handleWithdraw = async () => {
    if (withdrawableUsd < 10) {
      Alert.alert('Minimum $10 Required', 'You need at least $10.00 in creator earnings to withdraw.');
      return;
    }
    if (!payoutDetails.trim()) {
      Alert.alert('Missing Details', 'Please enter your Payoneer/Wise email or USDT wallet address.');
      return;
    }

    try {
      setLoading(true);
      await requestCreatorPayout(supabase, user.id, withdrawableUsd, payoutMethod, payoutDetails.trim());
      Alert.alert('Withdrawal Requested!', `$${withdrawableUsd.toFixed(2)} payout request submitted via ${payoutMethod}.`);
      setPayoutDetails('');
      loadWallet();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to request payout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>SoulBond Wallet & Earnings</Text>

      <Card style={styles.balanceCard}>
        <Text style={styles.label}>Available Gift Coins (100 Coins = $1)</Text>
        <Text style={styles.coinBalance}>{coins} Coins</Text>
        <Text style={styles.subtext}>Get 10% cashback coins every time you send a gift!</Text>
      </Card>

      <Card style={styles.earningCard}>
        <Text style={styles.label}>Creator Withdrawable Balance</Text>
        <Text style={styles.usdBalance}>${withdrawableUsd.toFixed(2)} USD</Text>
        <Text style={styles.subtext}>Minimum withdrawal limit: $10.00 (50% creator share on gifts)</Text>
      </Card>

      <Card style={styles.withdrawCard}>
        <Text style={styles.sectionTitle}>Request Payout (Min $10.00)</Text>

        <View style={styles.methodRow}>
          {(['Payoneer', 'Wise', 'USDT (TRC20)'] as const).map((method) => (
            <TouchableOpacity
              key={method}
              style={[styles.methodBtn, payoutMethod === method && styles.methodBtnActive]}
              onPress={() => setPayoutMethod(method)}
            >
              <Text style={[styles.methodText, payoutMethod === method && styles.methodTextActive]}>
                {method}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder={payoutMethod === 'USDT (TRC20)' ? 'Enter USDT TRC20 Wallet Address' : `Enter ${payoutMethod} Email Address`}
          value={payoutDetails}
          onChangeText={setPayoutDetails}
          autoCapitalize="none"
        />

        <Button
          title={withdrawableUsd >= 10 ? `Withdraw $${withdrawableUsd.toFixed(2)}` : 'Minimum $10.00 Required'}
          onPress={handleWithdraw}
          disabled={withdrawableUsd < 10 || loading}
          loading={loading}
        />
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.lg, gap: SIZES.base },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.primary, marginBottom: SIZES.sm },
  balanceCard: { padding: SIZES.lg, backgroundColor: '#FFF9E6', borderColor: '#FFD700', borderWidth: 1 },
  earningCard: { padding: SIZES.lg, backgroundColor: '#F0F8F5', borderColor: COLORS.verified, borderWidth: 1 },
  label: { fontSize: 13, color: COLORS.textLight, marginBottom: 4 },
  coinBalance: { fontSize: 28, fontWeight: 'bold', color: '#D97706' },
  usdBalance: { fontSize: 28, fontWeight: 'bold', color: COLORS.verified },
  subtext: { fontSize: 12, color: COLORS.textLight, marginTop: 6 },
  withdrawCard: { padding: SIZES.lg, marginTop: SIZES.sm },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text, marginBottom: SIZES.base },
  methodRow: { flexDirection: 'row', gap: 8, marginBottom: SIZES.base },
  methodBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  methodBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  methodText: { fontSize: 12, fontWeight: '600', color: COLORS.text },
  methodTextActive: { color: '#FFFFFF' },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, marginBottom: SIZES.base, color: COLORS.text },
});

export default WalletScreen;
