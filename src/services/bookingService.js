import { calculateDaysInclusive, datesOverlap } from '../utils/formatters';
import { calculateBookingPricing } from '../utils/pricing';
import { isSupabaseConfigured, readDb, supabase, writeDb } from './supabase';

const BLOCKING_STATUSES = ['pending', 'confirmed', 'active', 'return_pending', 'disputed'];

export async function fetchBookings({ borrowerId, lenderId, productId, all = false } = {}) {
  let bookings = [];
  let products = [];
  let users = [];
  let deposits = [];
  let returns = [];

  if (isSupabaseConfigured && supabase) {
    const [bRes, pRes, uRes, dRes, rRes] = await Promise.all([
      supabase.from('rental_bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('security_deposits').select('*'),
      supabase.from('returns').select('*'),
    ]);
    if (bRes.error) throw bRes.error;
    bookings = bRes.data || [];
    products = pRes.data || [];
    users = uRes.data || [];
    deposits = dRes.data || [];
    returns = rRes.data || [];
  } else {
    const db = readDb();
    bookings = [...db.bookings].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    products = db.products;
    users = db.users;
    deposits = db.deposits;
    returns = db.returns;
  }

  let filtered = bookings;
  if (!all) {
    if (borrowerId) filtered = filtered.filter((b) => b.borrower_id === borrowerId);
    if (lenderId) filtered = filtered.filter((b) => b.lender_id === lenderId);
    if (productId) filtered = filtered.filter((b) => b.product_id === productId);
  }

  return filtered.map((b) => ({
    ...b,
    product: products.find((p) => p.id === b.product_id) || null,
    borrower: users.find((u) => u.id === b.borrower_id) || null,
    lender: users.find((u) => u.id === b.lender_id) || null,
    deposit: deposits.find((d) => d.booking_id === b.id) || null,
    returnRecord: returns.find((r) => r.booking_id === b.id) || null,
  }));
}

export async function checkProductDateAvailability(productId, startDate, endDate) {
  if (!startDate || !endDate) return { available: false, conflicts: [] };
  const productBookings = await fetchBookings({ productId });
  const conflicts = productBookings.filter(
    (b) => BLOCKING_STATUSES.includes(b.status) && datesOverlap(startDate, endDate, b.start_date, b.end_date)
  );
  return {
    available: conflicts.length === 0,
    conflicts,
  };
}

export async function createRentalBooking({
  product,
  borrowerId,
  startDate,
  endDate,
  paymentMethod = 'Visa •••• 4242',
  notes = '',
}) {
  if (!borrowerId) throw new Error('Please sign in to book this item.');
  if (product.owner_id === borrowerId) {
    throw new Error('You cannot rent your own listed item.');
  }

  const daysCount = calculateDaysInclusive(startDate, endDate);
  if (daysCount <= 0) {
    throw new Error('Return date must be on or after the pickup date.');
  }

  const { available } = await checkProductDateAvailability(product.id, startDate, endDate);
  if (!available) {
    throw new Error('Those dates overlap with an existing booking. Please choose different dates.');
  }

  const pricing = calculateBookingPricing({
    pricePerDay: product.price_per_day,
    securityDeposit: product.security_deposit,
    daysCount,
  });

  if (isSupabaseConfigured && supabase) {
    const { data: booking, error } = await supabase
      .from('rental_bookings')
      .insert({
        product_id: product.id,
        borrower_id: borrowerId,
        lender_id: product.owner_id,
        start_date: startDate,
        end_date: endDate,
        days_count: pricing.daysCount,
        rental_cost: pricing.rentalCost,
        security_deposit: pricing.securityDeposit,
        platform_fee: pricing.platformFee,
        total_amount: pricing.totalPayment,
        status: 'pending',
        notes,
      })
      .select()
      .single();
    if (error) throw error;

    await Promise.all([
      supabase.from('payments').insert({
        booking_id: booking.id,
        payer_id: borrowerId,
        recipient_id: product.owner_id,
        amount: pricing.totalPayment,
        platform_fee: pricing.platformFee,
        type: 'rental_payment',
        payment_method: paymentMethod,
        status: 'completed',
      }),
      supabase.from('security_deposits').insert({
        booking_id: booking.id,
        borrower_id: borrowerId,
        amount: pricing.securityDeposit,
        status: 'held',
      }),
      supabase.from('notifications').insert({
        user_id: product.owner_id,
        title: 'New Booking Request',
        message: `New ${pricing.daysCount}-day request for ${product.title}.`,
        type: 'booking',
        link: '/my-listings',
      }),
    ]);

    return booking;
  }

  const db = readDb();
  const bookingId = `bkg-${Date.now()}`;
  const newBooking = {
    id: bookingId,
    product_id: product.id,
    borrower_id: borrowerId,
    lender_id: product.owner_id,
    start_date: startDate,
    end_date: endDate,
    days_count: pricing.daysCount,
    rental_cost: pricing.rentalCost,
    security_deposit: pricing.securityDeposit,
    platform_fee: pricing.platformFee,
    total_amount: pricing.totalPayment,
    status: 'pending',
    notes,
    created_at: new Date().toISOString(),
  };

  db.bookings.unshift(newBooking);
  db.payments.unshift({
    id: `pay-${Date.now()}`,
    booking_id: bookingId,
    payer_id: borrowerId,
    recipient_id: product.owner_id,
    amount: pricing.totalPayment,
    platform_fee: pricing.platformFee,
    type: 'rental_payment',
    payment_method: paymentMethod,
    status: 'completed',
    transaction_ref: `TXN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    created_at: new Date().toISOString(),
  });
  db.payments.unshift({
    id: `pay-lender-${Date.now()}`,
    booking_id: bookingId,
    payer_id: borrowerId,
    recipient_id: product.owner_id,
    amount: pricing.lenderEarnings,
    platform_fee: Number((pricing.rentalCost - pricing.lenderEarnings).toFixed(2)),
    type: 'lender_payout',
    payment_method: 'Rent & Return Wallet',
    status: 'pending',
    transaction_ref: `PAY-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    created_at: new Date().toISOString(),
  });
  db.deposits.unshift({
    id: `dep-${Date.now()}`,
    booking_id: bookingId,
    borrower_id: borrowerId,
    amount: pricing.securityDeposit,
    status: 'held',
    refunded_amount: 0,
    released_at: null,
    created_at: new Date().toISOString(),
  });
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: product.owner_id,
    title: 'New Booking Request',
    message: `You received a ${pricing.daysCount}-day rental request for "${product.title}".`,
    type: 'booking',
    is_read: false,
    link: '/my-listings',
    created_at: new Date().toISOString(),
  });

  const pIdx = db.products.findIndex((p) => p.id === product.id);
  if (pIdx >= 0) {
    db.products[pIdx].rental_count = (db.products[pIdx].rental_count || 0) + 1;
  }

  writeDb(db);
  return newBooking;
}

export async function updateBookingStatus(bookingId, status, extra = {}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('rental_bookings')
      .update({ status, ...extra })
      .eq('id', bookingId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const idx = db.bookings.findIndex((b) => b.id === bookingId);
  if (idx === -1) throw new Error('Booking not found.');
  const booking = db.bookings[idx];
  db.bookings[idx] = { ...booking, status, ...extra, updated_at: new Date().toISOString() };

  const product = db.products.find((p) => p.id === booking.product_id);
  if (status === 'confirmed' || status === 'active') {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      user_id: booking.borrower_id,
      title: `Booking ${status === 'confirmed' ? 'Approved' : 'Started'}`,
      message: `Your rental for "${product?.title || 'item'}" is now ${status}.`,
      type: 'booking',
      is_read: false,
      link: '/my-rentals',
      created_at: new Date().toISOString(),
    });
  }

  if (status === 'cancelled') {
    const dIdx = db.deposits.findIndex((d) => d.booking_id === bookingId);
    if (dIdx >= 0) {
      db.deposits[dIdx].status = 'refunded';
      db.deposits[dIdx].refunded_amount = db.deposits[dIdx].amount;
      db.deposits[dIdx].released_at = new Date().toISOString();
    }
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      user_id: booking.lender_id,
      title: 'Booking Cancelled',
      message: `Booking #${bookingId.slice(-4)} for "${product?.title || 'item'}" was cancelled.`,
      type: 'booking',
      is_read: false,
      link: '/my-listings',
      created_at: new Date().toISOString(),
    });
  }

  writeDb(db);
  return db.bookings[idx];
}

export async function submitItemReturn({
  booking,
  borrowerId,
  conditionStatus,
  borrowerNotes,
  afterPhotos = [],
}) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('returns')
      .insert({
        booking_id: booking.id,
        product_id: booking.product_id,
        borrower_id: borrowerId,
        lender_id: booking.lender_id,
        condition_status: conditionStatus,
        borrower_notes: borrowerNotes,
        before_photos: booking.product?.images?.slice(0, 1) || [],
        after_photos: afterPhotos,
        approval_status: 'pending',
      })
      .select()
      .single();
    if (error) throw error;
    await supabase.from('rental_bookings').update({ status: 'return_pending' }).eq('id', booking.id);
    return data;
  }

  const db = readDb();
  const returnRecord = {
    id: `ret-${Date.now()}`,
    booking_id: booking.id,
    product_id: booking.product_id,
    borrower_id: borrowerId,
    lender_id: booking.lender_id,
    condition_status: conditionStatus,
    borrower_notes: borrowerNotes,
    lender_notes: '',
    before_photos: booking.product?.images?.slice(0, 1) || [],
    after_photos: afterPhotos.length
      ? afterPhotos
      : booking.product?.images?.slice(0, 1) || [],
    return_timestamp: new Date().toISOString(),
    approval_status: 'pending',
    approved_at: null,
  };

  db.returns.unshift(returnRecord);
  const bIdx = db.bookings.findIndex((b) => b.id === booking.id);
  if (bIdx >= 0) db.bookings[bIdx].status = 'return_pending';

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: booking.lender_id,
    title: 'Return Submitted for Inspection',
    message: `Borrower submitted return photos for "${booking.product?.title || 'item'}". Review to release deposit.`,
    type: 'return',
    is_read: false,
    link: '/returns',
    created_at: new Date().toISOString(),
  });

  writeDb(db);
  return returnRecord;
}

export async function fetchReturns({ userId, all = false } = {}) {
  let returns = [];
  let bookings = [];
  let products = [];
  let users = [];
  let deposits = [];

  if (isSupabaseConfigured && supabase) {
    const [rRes, bRes, pRes, uRes, dRes] = await Promise.all([
      supabase.from('returns').select('*').order('created_at', { ascending: false }),
      supabase.from('rental_bookings').select('*'),
      supabase.from('products').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('security_deposits').select('*'),
    ]);
    if (rRes.error) throw rRes.error;
    returns = rRes.data || [];
    bookings = bRes.data || [];
    products = pRes.data || [];
    users = uRes.data || [];
    deposits = dRes.data || [];
  } else {
    const db = readDb();
    returns = db.returns;
    bookings = db.bookings;
    products = db.products;
    users = db.users;
    deposits = db.deposits;
  }

  let filtered = returns;
  if (!all && userId) {
    filtered = filtered.filter((r) => r.lender_id === userId || r.borrower_id === userId);
  }

  return filtered.map((r) => ({
    ...r,
    booking: bookings.find((b) => b.id === r.booking_id) || null,
    product: products.find((p) => p.id === r.product_id) || null,
    borrower: users.find((u) => u.id === r.borrower_id) || null,
    lender: users.find((u) => u.id === r.lender_id) || null,
    deposit: deposits.find((d) => d.booking_id === r.booking_id) || null,
  }));
}

export async function approveReturn(returnId, lenderNotes = '') {
  if (isSupabaseConfigured && supabase) {
    const { data: ret, error } = await supabase
      .from('returns')
      .update({
        approval_status: 'approved',
        lender_notes: lenderNotes,
        approved_at: new Date().toISOString(),
      })
      .eq('id', returnId)
      .select()
      .single();
    if (error) throw error;
    await Promise.all([
      supabase.from('rental_bookings').update({ status: 'completed' }).eq('id', ret.booking_id),
      supabase
        .from('security_deposits')
        .update({ status: 'refunded', released_at: new Date().toISOString() })
        .eq('booking_id', ret.booking_id),
    ]);
    return ret;
  }

  const db = readDb();
  const rIdx = db.returns.findIndex((r) => r.id === returnId);
  if (rIdx === -1) throw new Error('Return record not found.');

  const ret = db.returns[rIdx];
  db.returns[rIdx] = {
    ...ret,
    approval_status: 'approved',
    lender_notes: lenderNotes || 'Condition verified. Approved for full deposit refund.',
    approved_at: new Date().toISOString(),
  };

  const bIdx = db.bookings.findIndex((b) => b.id === ret.booking_id);
  if (bIdx >= 0) db.bookings[bIdx].status = 'completed';

  const dIdx = db.deposits.findIndex((d) => d.booking_id === ret.booking_id);
  if (dIdx >= 0) {
    const dep = db.deposits[dIdx];
    db.deposits[dIdx] = {
      ...dep,
      status: 'refunded',
      refunded_amount: dep.amount,
      released_at: new Date().toISOString(),
    };
    db.payments.unshift({
      id: `pay-ref-${Date.now()}`,
      booking_id: ret.booking_id,
      payer_id: ret.lender_id,
      recipient_id: ret.borrower_id,
      amount: dep.amount,
      platform_fee: 0,
      type: 'deposit_refund',
      payment_method: 'Original Payment Method',
      status: 'refunded',
      transaction_ref: `REF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      created_at: new Date().toISOString(),
    });
  }

  // Release lender payout from pending to completed and credit wallet
  const pIdx = db.payments.findIndex(
    (p) => p.booking_id === ret.booking_id && p.type === 'lender_payout'
  );
  if (pIdx >= 0 && db.payments[pIdx].status === 'pending') {
    db.payments[pIdx].status = 'completed';
    const uIdx = db.users.findIndex((u) => u.id === ret.lender_id);
    if (uIdx >= 0) {
      db.users[uIdx].wallet_balance = Number(
        (Number(db.users[uIdx].wallet_balance || 0) + Number(db.payments[pIdx].amount)).toFixed(2)
      );
    }
  }

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: ret.borrower_id,
    title: 'Return Approved & Deposit Refunded',
    message: 'Your return passed inspection and your refundable security deposit has been released.',
    type: 'return',
    is_read: false,
    link: '/wallet',
    created_at: new Date().toISOString(),
  });

  writeDb(db);
  return db.returns[rIdx];
}

export async function rejectReturnAndDispute(returnId, { reason, description, raisedBy }) {
  const db = readDb();
  const rIdx = db.returns.findIndex((r) => r.id === returnId);
  if (rIdx === -1) throw new Error('Return record not found.');
  const ret = db.returns[rIdx];

  if (isSupabaseConfigured && supabase) {
    await supabase
      .from('returns')
      .update({ approval_status: 'rejected', lender_notes: description })
      .eq('id', returnId);
    await supabase.from('rental_bookings').update({ status: 'disputed' }).eq('id', ret.booking_id);
    const { data, error } = await supabase
      .from('disputes')
      .insert({
        booking_id: ret.booking_id,
        return_id: returnId,
        raised_by: raisedBy,
        against_user: ret.borrower_id,
        reason,
        description,
        evidence_photos: ret.after_photos || [],
        status: 'open',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  db.returns[rIdx].approval_status = 'rejected';
  db.returns[rIdx].lender_notes = description;

  const bIdx = db.bookings.findIndex((b) => b.id === ret.booking_id);
  if (bIdx >= 0) db.bookings[bIdx].status = 'disputed';

  const dispute = {
    id: `disp-${Date.now()}`,
    booking_id: ret.booking_id,
    return_id: returnId,
    raised_by: raisedBy,
    against_user: ret.borrower_id,
    reason,
    description,
    evidence_photos: ret.after_photos || [],
    status: 'open',
    resolution_notes: '',
    resolved_by: null,
    created_at: new Date().toISOString(),
  };
  db.disputes.unshift(dispute);

  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: ret.borrower_id,
    title: 'Dispute Opened on Return',
    message: `A condition dispute was raised: "${reason}". Our trust team is reviewing the photos.`,
    type: 'dispute',
    is_read: false,
    link: '/returns',
    created_at: new Date().toISOString(),
  });

  writeDb(db);
  return dispute;
}

export async function fetchDisputes() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('disputes').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  const db = readDb();
  return db.disputes.map((d) => ({
    ...d,
    raiser: db.users.find((u) => u.id === d.raised_by) || null,
    against: db.users.find((u) => u.id === d.against_user) || null,
    booking: db.bookings.find((b) => b.id === d.booking_id) || null,
  }));
}

export async function resolveDispute(disputeId, { status, resolutionNotes, adminId }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('disputes')
      .update({ status, resolution_notes: resolutionNotes, resolved_by: adminId })
      .eq('id', disputeId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const idx = db.disputes.findIndex((d) => d.id === disputeId);
  if (idx === -1) throw new Error('Dispute not found.');
  db.disputes[idx] = {
    ...db.disputes[idx],
    status,
    resolution_notes: resolutionNotes,
    resolved_by: adminId,
    updated_at: new Date().toISOString(),
  };

  const bIdx = db.bookings.findIndex((b) => b.id === db.disputes[idx].booking_id);
  if (bIdx >= 0) db.bookings[bIdx].status = 'completed';

  const dIdx = db.deposits.findIndex((d) => d.booking_id === db.disputes[idx].booking_id);
  if (dIdx >= 0) {
    db.deposits[dIdx].status = status === 'resolved_forfeit' ? 'forfeited' : 'refunded';
    db.deposits[dIdx].refunded_amount = status === 'resolved_forfeit' ? 0 : db.deposits[dIdx].amount;
    db.deposits[dIdx].released_at = new Date().toISOString();
  }

  writeDb(db);
  return db.disputes[idx];
}

export async function fetchMessagesForUser(userId) {
  if (!userId) return [];
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order('created_at', { ascending: true });
    return data || [];
  }
  const db = readDb();
  return db.messages
    .filter((m) => m.sender_id === userId || m.recipient_id === userId)
    .map((m) => ({
      ...m,
      sender: db.users.find((u) => u.id === m.sender_id) || null,
      recipient: db.users.find((u) => u.id === m.recipient_id) || null,
      product: db.products.find((p) => p.id === m.product_id) || null,
    }))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

export async function sendMessage({ senderId, recipientId, productId = null, bookingId = null, body }) {
  if (!body?.trim()) throw new Error('Message cannot be empty.');
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: senderId,
        recipient_id: recipientId,
        product_id: productId,
        booking_id: bookingId,
        body: body.trim(),
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const msg = {
    id: `msg-${Date.now()}`,
    sender_id: senderId,
    recipient_id: recipientId,
    product_id: productId,
    booking_id: bookingId,
    body: body.trim(),
    is_read: false,
    created_at: new Date().toISOString(),
  };
  db.messages.push(msg);
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: recipientId,
    title: 'New Message',
    message: body.trim().slice(0, 90),
    type: 'message',
    is_read: false,
    link: '/profile',
    created_at: new Date().toISOString(),
  });
  writeDb(db);
  return msg;
}

export async function fetchNotifications(userId) {
  if (!userId) return [];
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return data || [];
  }
  return readDb()
    .notifications.filter((n) => n.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function markNotificationsRead(userId) {
  if (!userId) return;
  if (isSupabaseConfigured && supabase) {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId);
    return;
  }
  const db = readDb();
  db.notifications = db.notifications.map((n) =>
    n.user_id === userId ? { ...n, is_read: true } : n
  );
  writeDb(db);
}
