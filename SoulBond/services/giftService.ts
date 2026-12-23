export async function sendGiftToCreator(
  supabase: any,
  senderId: string,
  receiverId: string,
  coinsSpent: number
) {
  const { data, error } = await supabase.rpc('send_gift_auto_split', {
    p_sender_id: senderId,
    p_receiver_id: receiverId,
    p_coins_spent: coinsSpent,
  });

  if (error) throw new Error(error.message);
  return data;
}

export async function requestCreatorPayout(
  supabase: any,
  userId: string,
  amountUsd: number,
  payoutMethod: 'Payoneer' | 'Wise' | 'USDT (TRC20)',
  payoutDetails: string
) {
  if (amountUsd < 10) {
    throw new Error('Minimum withdrawal amount is $10.00');
  }

  const { data, error } = await supabase
    .from('payout_requests')
    .insert({
      user_id: userId,
      amount_usd: amountUsd,
      payout_method: payoutMethod,
      payout_details: payoutDetails,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
