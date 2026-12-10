import React, { useState } from 'react';
import { View, ScrollView, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import { Button, Card } from '../../components/ui/Button';
import { SUBSCRIPTION_PLANS, GST_RATE } from '../../constants/pricing';
import { PaymentService } from '../../services/payment/paymentService';
import { useAuthStore, useSubscriptionStore } from '../../hooks/useStore';

const SubscriptionScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { isSubscribed, subscriptionPlan } = useSubscriptionStore();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSelectPlan = async (plan: any) => {
    setSelectedPlan(plan);
    // Proceed to payment
    await initiatePayment(plan);
  };

  const initiatePayment = async (plan: any) => {
    try {
      setLoading(true);

      // Initiate payment through Razorpay
      const paymentDetails = await PaymentService.initiateRazorpayPayment(
        user.id,
        plan.price,
        `${plan.name} - ${plan.duration}`,
        'subscription',
        plan.name
      );

      // In a real app, integrate with Razorpay SDK
      // For now, show a mock payment screen
      Alert.alert(
        'Payment',
        `Amount: ₹${(paymentDetails.amount / 100).toFixed(2)}\nThis is a demo. In production, Razorpay will handle payment.`,
        [
          {
            text: 'Cancel',
            onPress: () => setLoading(false),
            style: 'cancel',
          },
          {
            text: 'Complete Payment (Demo)',
            onPress: async () => {
              // Simulate successful payment
              try {
                await PaymentService.verifyRazorpayPayment(
                  paymentDetails.transactionId,
                  'pay_demo_' + Date.now(),
                  'demo_signature_' + Date.now(),
                  'demo_secret'
                );
                Alert.alert('Success', 'Subscription activated!');
                navigation.goBack();
              } catch (error) {
                Alert.alert('Error', 'Payment verification failed');
              } finally {
                setLoading(false);
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Payment initiation error:', error);
      Alert.alert('Error', 'Failed to initiate payment');
      setLoading(false);
    }
  };

  const calculatePriceWithGST = (price: number) => {
    const gst = price * GST_RATE;
    return { base: price, gst, total: price + gst };
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>SoulBond Premium</Text>
        <Text style={styles.subtitle}>
          Unlock unlimited likes, see who liked you, and much more!
        </Text>
      </View>

      {/* Current Status */}
      {isSubscribed && (
        <Card style={styles.statusCard}>
          <Text style={styles.statusTitle}>✓ Currently Subscribed</Text>
          <Text style={styles.statusText}>Plan: {subscriptionPlan}</Text>
          <Text style={styles.statusSubtext}>Renews automatically each month</Text>
        </Card>
      )}

      {/* Plans */}
      <View style={styles.plansContainer}>
        {SUBSCRIPTION_PLANS.map((plan) => {
          const pricing = calculatePriceWithGST(plan.price);
          return (
            <Card
              key={plan.id}
              style={[
                styles.planCard,
                plan.popular && styles.popularPlan,
              ]}
            >
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>Most Popular</Text>
                </View>
              )}

              <Text style={styles.planName}>{plan.name}</Text>
              <Text style={styles.planDuration}>{plan.duration}</Text>

              <View style={styles.priceContainer}>
                <Text style={styles.price}>₹{plan.price}</Text>
                <Text style={styles.monthlyPrice}>₹{plan.monthlyPrice}/mo</Text>
              </View>

              {plan.discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>Save {plan.discount}%</Text>
                </View>
              )}

              <View style={styles.gstInfo}>
                <Text style={styles.gstLabel}>+ ₹{pricing.gst.toFixed(2)} GST (18%)</Text>
                <Text style={styles.totalPrice}>Total: ₹{pricing.total.toFixed(2)}</Text>
              </View>

              {/* Benefits */}
              <View style={styles.benefitsContainer}>
                {plan.benefits.map((benefit, index) => (
                  <View key={index} style={styles.benefitRow}>
                    <Text style={styles.benefitIcon}>✓</Text>
                    <Text style={styles.benefitText}>{benefit}</Text>
                  </View>
                ))}
              </View>

              <Button
                title={isSubscribed && subscriptionPlan === plan.name ? 'Current Plan' : 'Subscribe Now'}
                onPress={() => handleSelectPlan(plan)}
                disabled={isSubscribed && subscriptionPlan === plan.name}
                loading={loading && selectedPlan?.id === plan.id}
                style={styles.subscribeButton}
              />
            </Card>
          );
        })}
      </View>

      {/* FAQs */}
      <View style={styles.faqContainer}>
        <Text style={styles.faqTitle}>Frequently Asked Questions</Text>

        <Card style={styles.faqItem}>
          <Text style={styles.faqQuestion}>Can I cancel anytime?</Text>
          <Text style={styles.faqAnswer}>
            Yes! You can cancel your subscription anytime from your account settings.
          </Text>
        </Card>

        <Card style={styles.faqItem}>
          <Text style={styles.faqQuestion}>Is the first month free?</Text>
          <Text style={styles.faqAnswer}>
            No, but you get a 7-day money-back guarantee if unsatisfied.
          </Text>
        </Card>

        <Card style={styles.faqItem}>
          <Text style={styles.faqQuestion}>What payment methods do you accept?</Text>
          <Text style={styles.faqAnswer}>
            We accept all major payment methods including UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, and Net Banking.
          </Text>
        </Card>
      </View>

      {/* Billing History Link */}
      <TouchableOpacity
        style={styles.billingLink}
        onPress={() => navigation.navigate('Wallet')}
      >
        <Text style={styles.billingLinkText}>View Billing History & Invoice</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingVertical: SIZES.lg,
  },
  header: {
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SIZES.sm,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    lineHeight: 24,
  },
  statusCard: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.lg,
    backgroundColor: '#F0F8F5',
    borderColor: COLORS.verified,
    borderWidth: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.verified,
    marginBottom: SIZES.sm,
  },
  statusText: {
    fontSize: 14,
    color: COLORS.text,
  },
  statusSubtext: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: SIZES.xs,
  },
  plansContainer: {
    paddingHorizontal: SIZES.lg,
    gap: SIZES.base,
  },
  planCard: {
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  popularPlan: {
    borderColor: COLORS.primary,
    backgroundColor: '#FEF7F7',
  },
  popularBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: 6,
    marginBottom: SIZES.sm,
  },
  popularBadgeText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  planDuration: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: SIZES.base,
  },
  priceContainer: {
    marginBottom: SIZES.base,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  monthlyPrice: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  discountBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.warning,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: 6,
    marginBottom: SIZES.base,
  },
  discountText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: 'bold',
  },
  gstInfo: {
    backgroundColor: COLORS.surface,
    padding: SIZES.sm,
    borderRadius: 6,
    marginBottom: SIZES.base,
  },
  gstLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  totalPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SIZES.xs,
  },
  benefitsContainer: {
    marginBottom: SIZES.lg,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  benefitIcon: {
    fontSize: 16,
    color: COLORS.verified,
    marginRight: SIZES.sm,
    fontWeight: 'bold',
  },
  benefitText: {
    fontSize: 14,
    color: COLORS.text,
  },
  subscribeButton: {
    width: '100%',
  },
  faqContainer: {
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.lg,
  },
  faqTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.base,
  },
  faqItem: {
    marginBottom: SIZES.base,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: SIZES.sm,
  },
  faqAnswer: {
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  billingLink: {
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.xl,
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    alignItems: 'center',
  },
  billingLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
});

export default SubscriptionScreen;
