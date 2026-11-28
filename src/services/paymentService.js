import { isSupabaseConfigured, readDb, supabase, writeDb } from './supabase';

export async function fetchWalletSummary(userId) {
  if (!userId) {
    return {
      availableBalance: 0,
      totalEarnings: 0,
      pendingEarnings: 0,
      heldDeposits: 0,
      transactions: [],
    };
  }

  let user = null;
  let payments = [];
  let deposits = [];

  if (isSupabaseConfigured && supabase) {
    const [uRes, pRes, dRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase
        .from('payments')
        .select('*')
        .or(`payer_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false }),
      supabase.from('security_deposits').select('*').eq('borrower_id', userId),
    ]);
    user = uRes.data;
    payments = pRes.data || [];
    deposits = dRes.data || [];
  } else {
    const db = readDb();
    user = db.users.find((u) => u.id === userId);
    payments = db.payments
      .filter((p) => p.payer_id === userId || p.recipient_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    deposits = db.deposits.filter((d) => d.borrower_id === userId);
  }

  const completedEarnings = payments
    .filter((p) => p.recipient_id === userId && p.type === 'lender_payout' && p.status === 'completed')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingEarnings = payments
    .filter((p) => p.recipient_id === userId && p.type === 'lender_payout' && p.status === 'pending')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const heldDeposits = deposits
    .filter((d) => d.status === 'held')
    .reduce((sum, d) => sum + Number(d.amount), 0);

  return {
    availableBalance: Number(user?.wallet_balance || 0),
    totalEarnings: Number((completedEarnings + Number(user?.wallet_balance || 0)).toFixed(2)),
    pendingEarnings: Number(pendingEarnings.toFixed(2)),
    heldDeposits: Number(heldDeposits.toFixed(2)),
    transactions: payments,
  };
}

export async function withdrawFromWallet(userId, amount, paymentMethodLabel) {
  const numericAmount = Number(amount);
  if (Number.isNaN(numericAmount) || numericAmount <= 0) {
    throw new Error('Enter a valid withdrawal amount.');
  }

  if (isSupabaseConfigured && supabase) {
    const { data: user } = await supabase.from('profiles').select('wallet_balance').eq('id', userId).single();
    if (Number(user?.wallet_balance || 0) < numericAmount) {
      throw new Error('Insufficient available balance.');
    }
    await supabase
      .from('profiles')
      .update({ wallet_balance: Number(user.wallet_balance) - numericAmount })
      .eq('id', userId);
    const { data: txn, error } = await supabase
      .from('payments')
      .insert({
        payer_id: userId,
        recipient_id: userId,
        amount: numericAmount,
        type: 'withdrawal',
        payment_method: paymentMethodLabel,
        status: 'completed',
      })
      .select()
      .single();
    if (error) throw error;
    return txn;
  }

  const db = readDb();
  const uIdx = db.users.findIndex((u) => u.id === userId);
  if (uIdx === -1) throw new Error('Account not found.');
  const current = Number(db.users[uIdx].wallet_balance || 0);
  if (numericAmount > current) {
    throw new Error('Withdrawal amount exceeds your available wallet balance.');
  }

  db.users[uIdx].wallet_balance = Number((current - numericAmount).toFixed(2));
  const txn = {
    id: `pay-wd-${Date.now()}`,
    booking_id: null,
    payer_id: userId,
    recipient_id: userId,
    amount: numericAmount,
    platform_fee: 0,
    type: 'withdrawal',
    payment_method: paymentMethodLabel,
    status: 'completed',
    transaction_ref: `WDR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    created_at: new Date().toISOString(),
  };
  db.payments.unshift(txn);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: userId,
    title: 'Withdrawal Processed',
    message: `₹${numericAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} sent to ${paymentMethodLabel}.`,
    type: 'payment',
    is_read: false,
    link: '/wallet',
    created_at: new Date().toISOString(),
  });
  writeDb(db);
  return txn;
}

export async function fetchAllPayments() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  const db = readDb();
  return db.payments.map((p) => ({
    ...p,
    payer: db.users.find((u) => u.id === p.payer_id) || null,
    recipient: db.users.find((u) => u.id === p.recipient_id) || null,
  }));
}
