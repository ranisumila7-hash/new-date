import axios from 'axios';
import { supabase } from './supabase';

const RAZORPAY_KEY_ID = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || 'your-key-id';

export class PaymentService {
  static async initiateRazorpayPayment(
    userId: string,
    amount: number,
    description: string,
    transactionType: string,
    transactionSubtype?: string
  ) {
    try {
      // Calculate GST
      const gstAmount = amount * 0.18;
      const totalAmount = amount + gstAmount;

      // Create transaction record
      const { data: transaction, error } = await supabase
        .from('transactions')
        .insert([
          {
            user_id: userId,
            transaction_type: transactionType,
            transaction_subtype: transactionSubtype,
            amount_inr: amount,
            gst_amount: gstAmount,
            total_amount_inr: totalAmount,
            payment_method: 'razorpay',
            status: 'pending',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Return order details for Razorpay
      return {
        transactionId: transaction.id,
        amount: Math.round(totalAmount * 100), // Amount in paise
        description,
        keyId: RAZORPAY_KEY_ID,
      };
    } catch (error) {
      console.error('Payment initiation error:', error);
      throw error;
    }
  }

  static async verifyRazorpayPayment(
    transactionId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    secret: string
  ) {
    try {
      // Verify signature (backend should do this more securely)
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(razorpayPaymentId);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== razorpaySignature) {
        throw new Error('Invalid payment signature');
      }

      // Update transaction as successful
      const { data: transaction, error } = await supabase
        .from('transactions')
        .update({
          status: 'success',
          razorpay_payment_id: razorpayPaymentId,
        })
        .eq('id', transactionId)
        .select()
        .single();

      if (error) throw error;

      // Add coins to wallet based on transaction type
      await this.processTransactionReward(transaction.user_id, transaction);

      // Generate invoice
      await this.generateInvoice(transaction.id);

      return transaction;
    } catch (error) {
      console.error('Payment verification error:', error);
      throw error;
    }
  }

  private static async processTransactionReward(userId: string, transaction: any) {
    let coinsToAdd = 0;

    if (transaction.transaction_type === 'coin_purchase') {
      // Map pack size to coins
      const packPrices: { [key: number]: number } = {
        49: 50,
        149: 200,
        299: 500,
        799: 1500,
      };
      coinsToAdd = packPrices[Math.round(transaction.amount_inr)] || 0;
    }

    if (coinsToAdd > 0) {
      // Update wallet
      const { error } = await supabase
        .from('wallets')
        .update({
          soul_coins: supabase.rpc('increment_coins', {
            user_id: userId,
            amount: coinsToAdd,
          }),
        })
        .eq('user_id', userId);

      if (error) throw error;

      // Update transaction with coins given
      await supabase
        .from('transactions')
        .update({ coins_given: coinsToAdd })
        .eq('id', transaction.id);
    }

    // Handle subscription
    if (transaction.transaction_type === 'subscription') {
      await this.createSubscription(userId, transaction);
    }
  }

  private static async createSubscription(userId: string, transaction: any) {
    const planDurationMap: { [key: string]: number } = {
      'gold_1month': 30,
      'gold_3months': 90,
      'platinum_6months': 180,
    };

    // Parse plan from transaction data - would be stored in a separate field
    const planDuration = 30; // Default to 1 month

    const { error } = await supabase
      .from('subscriptions')
      .insert([
        {
          user_id: userId,
          plan_name: transaction.transaction_subtype || 'SoulBond Gold',
          plan_duration_days: planDuration,
          plan_price_inr: transaction.amount_inr,
          subscription_start: new Date().toISOString(),
          subscription_end: new Date(Date.now() + planDuration * 24 * 60 * 60 * 1000).toISOString(),
          status: 'active',
        },
      ]);

    if (error) throw error;
  }

  private static async generateInvoice(transactionId: string) {
    const { data: transaction } = await supabase
      .from('transactions')
      .select('*, users(full_name, email)')
      .eq('id', transactionId)
      .single();

    if (!transaction) return;

    // Generate invoice number
    const invoiceNumber = `SB-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create invoice HTML/PDF (simplified version)
    const invoiceContent = `
      <html>
        <body>
          <h1>SoulBond - Tax Invoice</h1>
          <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
          <p><strong>Bill To:</strong> ${transaction.users.full_name}</p>
          <p><strong>Email:</strong> ${transaction.users.email}</p>
          <table>
            <tr>
              <th>Description</th>
              <th>Amount (₹)</th>
            </tr>
            <tr>
              <td>${transaction.transaction_subtype || 'SoulBond Service'}</td>
              <td>${transaction.amount_inr.toFixed(2)}</td>
            </tr>
            <tr>
              <td>GST (18%)</td>
              <td>${transaction.gst_amount.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>Total</strong></td>
              <td><strong>₹${transaction.total_amount_inr.toFixed(2)}</strong></td>
            </tr>
          </table>
          <p>Thank you for using SoulBond!</p>
        </body>
      </html>
    `;

    // Store invoice URL
    await supabase
      .from('transactions')
      .update({
        invoice_number: invoiceNumber,
        invoice_url: `https://soulbond.com/invoices/${invoiceNumber}.pdf`,
      })
      .eq('id', transactionId);
  }

  static async getWallet(userId: string) {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code === 'PGRST116') {
      // Wallet doesn't exist, create it
      const { data: newWallet } = await supabase
        .from('wallets')
        .insert([{ user_id: userId, soul_coins: 0 }])
        .select()
        .single();

      return newWallet;
    }

    if (error) throw error;
    return data;
  }

  static async spendCoins(userId: string, coinsToSpend: number, reason: string) {
    const wallet = await this.getWallet(userId);

    if (wallet.soul_coins < coinsToSpend) {
      throw new Error('Insufficient coins');
    }

    // Update wallet
    const { error } = await supabase
      .from('wallets')
      .update({
        soul_coins: wallet.soul_coins - coinsToSpend,
        total_coins_spent: wallet.total_coins_spent + coinsToSpend,
      })
      .eq('user_id', userId);

    if (error) throw error;

    // Log transaction
    await supabase.from('transactions').insert([
      {
        user_id: userId,
        transaction_type: 'feature_purchase',
        transaction_subtype: reason,
        amount_inr: 0,
        gst_amount: 0,
        total_amount_inr: 0,
        payment_method: 'wallet',
        status: 'success',
        coins_given: -coinsToSpend,
      },
    ]);
  }

  static async getTransactionHistory(userId: string, limit = 50) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  }

  static async createReferralCode(userId: string) {
    const code = `SB${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const { data, error } = await supabase
      .from('referrals')
      .insert([
        {
          referrer_id: userId,
          referral_code: code,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async claimReferralReward(userId: string, referralCode: string) {
    const { data: referral, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('referral_code', referralCode)
      .single();

    if (error) throw error;
    if (!referral) throw new Error('Invalid referral code');
    if (referral.referred_user_id) throw new Error('Code already used');

    // Link referred user
    await supabase
      .from('referrals')
      .update({ referred_user_id: userId })
      .eq('id', referral.id);

    // Add coins to both users once referred user completes verification
    return referral;
  }

  static async claimReferralCoins(userId: string) {
    // Find referral where this user was referred
    const { data: referral } = await supabase
      .from('referrals')
      .select('*')
      .eq('referred_user_id', userId)
      .single();

    if (!referral) return;

    // Add coins to referred user
    const wallet = await this.getWallet(userId);
    await supabase
      .from('wallets')
      .update({
        soul_coins: wallet.soul_coins + 50,
        total_coins_earned: wallet.total_coins_earned + 50,
      })
      .eq('user_id', userId);

    // Add coins to referrer
    const referrerWallet = await this.getWallet(referral.referrer_id);
    await supabase
      .from('wallets')
      .update({
        soul_coins: referrerWallet.soul_coins + 50,
        total_coins_earned: referrerWallet.total_coins_earned + 50,
      })
      .eq('user_id', referral.referrer_id);

    // Mark as completed
    await supabase
      .from('referrals')
      .update({
        status: 'completed',
        referred_user_verified: true,
        referrer_reward_given: true,
      })
      .eq('id', referral.id);
  }
}
