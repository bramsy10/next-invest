import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function executeTrade(
  userId: string,
  symbol: string,
  action: 'BUY' | 'SELL',
  shares: number,
  price: number
) {
  const supabase = createClient(supabaseUrl!, supabaseKey!);
  
  const totalAmount = shares * price;
  const fees = totalAmount * 0.0005; // 0.05%
  const totalCost = action === 'BUY' ? totalAmount + fees : totalAmount - fees;
  
  // 1. Update cash
  const { data: account } = await supabase
    .from('paper_accounts')
    .select('cash_balance')
    .eq('user_id', userId)
    .single();
  
  if (!account) {
    throw new Error('Account not found');
  }
  
  const newCashBalance = action === 'BUY' 
    ? account.cash_balance - totalCost
    : account.cash_balance + totalCost;
  
  if (newCashBalance < 0) {
    throw new Error('Insufficient funds');
  }
  
  await supabase
    .from('paper_accounts')
    .update({ 
      cash_balance: newCashBalance,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId);
  
  // 2. Update position
  const { data: existingPosition } = await supabase
    .from('paper_positions')
    .select('*')
    .eq('user_id', userId)
    .eq('symbol', symbol)
    .single();
  
  if (action === 'BUY') {
    if (existingPosition) {
      const newShares = existingPosition.shares + shares;
      const newAvgCost = (existingPosition.avg_cost * existingPosition.shares + totalAmount) / newShares;
      
      await supabase
        .from('paper_positions')
        .update({
          shares: newShares,
          avg_cost: newAvgCost,
          current_price: price,
          last_updated: new Date().toISOString()
        })
        .eq('id', existingPosition.id);
    } else {
      await supabase
        .from('paper_positions')
        .insert({
          user_id