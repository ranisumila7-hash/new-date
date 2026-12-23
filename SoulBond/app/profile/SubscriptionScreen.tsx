import React, { useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import { Button, Card } from '../../components/ui/Button';
import { SUBSCRIPTION_PLANS, CURRENCY } from '../../constants/pricing';
import { useAuthStore, useSubscriptionStore } from '../../hooks/useStore';

const SubscriptionScreen = ({ navigation }: any) => {
  const { isSubscribed, subscriptionPlan } = useSubscriptionStore();
  const [loading, setLoading] = useState(false);

  const handleSelectPlan = (plan: any) => {
    setLoading(true);
    Alert.alert(
      'International Payment',
      `Plan: ${plan.name} (${plan.duration})\nTotal: $${plan.price.toFixed(2)} USD`,
      [{ text: 'OK', onPress: () => setLoading(false) }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>SoulBond Premium</Text>
        <Text style={styles.subtitle}>Unlock unlimited likes and send global gifts!</Text>
      </View>

      {isSubscribed && (
        <Card style={styles.statusCard}>
          <Text style={styles.statusTitle}>✓ Currently Subscribed: {subscriptionPlan}</Text>
        </Card>
      )}

      <View style={styles.plansContainer}>
        {SUBSCRIPTION_PLANS.map((plan) => (
          <Card key={plan.id} style={[styles.planCard, plan.popular && styles.popularPlan]}>
            <Text style={styles.planName}>{plan.name} ({plan.duration})</Text>
            <Text style={styles.price}>{CURRENCY.symbol}{plan.price} USD</Text>
            <View style={styles.benefitsContainer}>
              {plan.benefits.map((b, i) => (
                <Text key={i} style={styles.benefitText}>✓ {b}</Text>
              ))}
            </View>
            <Button title="Subscribe Now" onPress={() => handleSelectPlan(plan)} loading={loading} />
          </Card>
        ))}
      </View>

      <TouchableOpacity style={styles.billingLink} onPress={() => navigation.navigate('Wallet')}>
        <Text style={styles.billingLinkText}>Open Creator Wallet & $10 Payouts →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  contentContainer: { padding: SIZES.lg },
  header: { marginBottom: SIZES.lg },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary },
  subtitle: { fontSize: 15, color: COLORS.textLight, marginTop: 4 },
  statusCard: { marginBottom: SIZES.base, backgroundColor: '#F0F8F5' },
  statusTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.verified },
  plansContainer: { gap: SIZES.base },
  planCard: { padding: SIZES.base, borderWidth: 1, borderColor: COLORS.border },
  popularPlan: { borderColor: COLORS.primary, borderWidth: 2 },
  planName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  price: { fontSize: 28, fontWeight: 'bold', color: COLORS.primary, marginVertical: 6 },
  benefitsContainer: { marginBottom: SIZES.base },
  benefitText: { fontSize: 14, color: COLORS.text, marginBottom: 4 },
  billingLink: { marginTop: SIZES.lg, padding: SIZES.base, backgroundColor: COLORS.surface, borderRadius: 8, alignItems: 'center' },
  billingLinkText: { fontSize: 15, fontWeight: 'bold', color: COLORS.primary },
});

export default SubscriptionScreen;
