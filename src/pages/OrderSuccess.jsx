import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  RiCheckboxCircleFill,
  RiArrowRightSLine,
  RiShoppingBag3Line,
  RiHandCoinLine,
  RiTruckLine,
  RiSecurePaymentLine,
  RiFileCopyLine,
  RiCheckLine,
  RiMapPinLine,
  RiPhoneLine,
  RiMailLine,
  RiUser3Line,
  RiPrinterLine,
  RiBox3Line,
  RiTimeLine
} from 'react-icons/ri';

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const { orders = [], triggerToast } = useApp();

  const orderId = searchParams.get('id') || '';
  const methodParam = searchParams.get('method') || 'cod';

  const [fetchedOrder, setFetchedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  // Find matching order in local context state first
  const contextOrder = useMemo(() => {
    if (!orderId) return orders[0] || null;
    return (
      orders.find(
        (o) =>
          String(o.orderId || o.id || '').toLowerCase() === orderId.toLowerCase()
      ) || null
    );
  }, [orders, orderId]);

  // Fallback fetch from backend if page was refreshed directly
  useEffect(() => {
    if (contextOrder || !orderId) return;
    let active = true;
    fetch(`/api/orders/${encodeURIComponent(orderId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && data.order) {
          setFetchedOrder(data.order);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [contextOrder, orderId]);

  const order = contextOrder || fetchedOrder;
  const displayOrderId = order?.orderId || order?.id || orderId || 'ORD-CONFIRMED';

  const paymentMethodRaw =
    typeof order?.paymentMethod === 'string'
      ? order.paymentMethod
      : order?.paymentMethod?.method || methodParam;
  const isCod =
    String(paymentMethodRaw).toLowerCase().includes('cod') ||
    String(paymentMethodRaw).toLowerCase().includes('cash');

  const items = Array.isArray(order?.items) ? order.items : [];
  const shipping = order?.shippingDetails || {
    fullName: order?.customerName || '',
    email: order?.customerEmail || '',
    phone: order?.customerPhone || '',
    street: order?.shippingAddress || ''
  };

  const totalAmount = Number(
    order?.totals?.total ?? order?.totalAmount ?? 0
  );
  const subtotalAmount = Number(
    order?.totals?.subtotal ??
      items.reduce(
        (sum, it) => sum + Number(it.discountPrice || it.price || 0) * Number(it.quantity || 1),
        0
      )
  );
  const shippingFee = Number(order?.totals?.shipping ?? Math.max(0, totalAmount - subtotalAmount));
  const discountAmount = Number(order?.totals?.discount ?? 0);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(displayOrderId);
      setCopied(true);
      if (triggerToast) triggerToast('Order ID copied!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (_) {}
  };

  const timelineSteps = [
    { label: 'Order Placed', sub: 'Confirmed just now', icon: RiCheckboxCircleFill, done: true },
    { label: 'Preparing Parcel', sub: 'Quality check', icon: RiBox3Line, active: true },
    { label: 'Out for Delivery', sub: 'UAE Courier', icon: RiTruckLine },
    { label: 'Delivered', sub: '1–3 Business Days', icon: RiHandCoinLine }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-2.5 sm:px-6 py-4 sm:py-10">
      {/* Top Hero Confirmation Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 sm:p-8 md:p-10 text-center mb-4 sm:mb-6">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#35152F] via-[#A83E68] to-[#D9A441]" />

        <div className="mx-auto w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mb-3 sm:mb-5">
          <RiCheckboxCircleFill className="w-9 h-9 sm:w-12 sm:h-12 text-emerald-500" />
        </div>

        <span className="inline-block text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-[#A83E68] dark:text-[#D9A441] mb-1">
          Order Confirmation
        </span>
        <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          {shipping.fullName ? `Thank You, ${shipping.fullName.split(' ')[0]}!` : 'Thank You for Your Order!'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto mt-2 leading-relaxed px-1">
          {isCod
            ? 'Your Cash on Delivery order has been confirmed. Our Dubai fulfillment team is preparing your parcel for doorstep delivery.'
            : 'Your payment was processed successfully and your order is confirmed. Our team is preparing your parcel for delivery.'}
        </p>

        {/* Copyable Order Number Pill */}
        <div className="mt-4 sm:mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Order ID:
          </span>
          <span className="text-xs sm:text-base font-mono font-black text-[#35152F] dark:text-[#D9A441] break-all">
            {displayOrderId}
          </span>
          <button
            type="button"
            onClick={handleCopyId}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-[#A83E68] transition cursor-pointer shrink-0"
          >
            {copied ? <RiCheckLine className="w-3.5 h-3.5 text-emerald-500" /> : <RiFileCopyLine className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* 4-Step Responsive Progress Timeline */}
        <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-left sm:text-center">
          {timelineSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className={`flex sm:flex-col items-center gap-2 sm:gap-1.5 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border min-w-0 ${
                  step.done
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-800/40'
                    : step.active
                    ? 'bg-[#35152F]/5 dark:bg-[#A83E68]/10 border-[#A83E68]/25'
                    : 'bg-slate-50/60 dark:bg-slate-950/60 border-slate-100 dark:border-slate-800/60 opacity-70'
                }`}
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step.done
                      ? 'bg-emerald-500 text-white'
                      : step.active
                      ? 'bg-[#35152F] text-[#D9A441]'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                    {step.label}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
                    {step.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column: Items + Payment Notice */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          {/* Ordered Items */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-3.5 sm:mb-4">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <RiShoppingBag3Line className="w-4 h-4 text-[#A83E68]" />
                Ordered Items {items.length > 0 ? `(${items.length})` : ''}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <RiTimeLine className="w-3.5 h-3.5 text-[#D9A441]" />
                1–3 Days UAE Delivery
              </span>
            </div>

            {items.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item, idx) => {
                  const unitPrice = Number(item.discountPrice || item.price || 0);
                  const qty = Number(item.quantity || 1);
                  return (
                    <div key={`${item.id || idx}-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-center gap-2.5 sm:gap-3.5">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || 'Product'}
                          className="w-13 h-13 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl object-cover border border-slate-100 dark:border-slate-800 shrink-0 bg-slate-50"
                        />
                      ) : (
                        <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <RiShoppingBag3Line className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                          {item.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold">Qty: {qty}</span>
                          {item.color && item.color !== 'Standard' && <span>• {item.color}</span>}
                          {item.size && item.size !== 'Standard' && <span>• {item.size}</span>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                          AED {(unitPrice * qty).toFixed(2)}
                        </p>
                        {qty > 1 && (
                          <p className="text-[10px] text-slate-400">
                            AED {unitPrice.toFixed(2)} each
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-2">
                Your order has been registered in our system under ID <strong className="font-mono text-slate-800 dark:text-white">{displayOrderId}</strong>. You can view full tracking updates anytime in My Orders.
              </p>
            )}
          </div>

          {/* COD / Payment Notice */}
          <div
            className={`p-4 sm:p-5 rounded-3xl border flex items-start gap-3.5 text-left ${
              isCod
                ? 'bg-emerald-500/10 border-emerald-500/25'
                : 'bg-[#35152F]/5 dark:bg-[#A83E68]/10 border-[#A83E68]/20'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-white ${
                isCod ? 'bg-emerald-500' : 'bg-[#35152F]'
              }`}
            >
              {isCod ? <RiHandCoinLine className="w-5 h-5" /> : <RiSecurePaymentLine className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                {isCod ? 'Cash on Delivery (COD) Active' : 'Online Payment Confirmed'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {isCod
                  ? `Please keep ${totalAmount > 0 ? `AED ${totalAmount.toFixed(2)}` : 'the exact AED amount'} ready in cash when our courier partner arrives at your doorstep.`
                  : 'Your card payment has been verified. A confirmation receipt has been sent to your email.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Shipping Info + Order Totals */}
        <div className="lg:col-span-5 space-y-5">
          {/* Delivery Information */}
          {(shipping.fullName || shipping.street || shipping.phone || shipping.email) && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs text-left space-y-3">
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                Delivery Details
              </h2>
              {shipping.fullName && (
                <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <RiUser3Line className="w-4 h-4 text-[#A83E68] mt-0.5 shrink-0" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">{shipping.fullName}</span>
                </div>
              )}
              {shipping.phone && (
                <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <RiPhoneLine className="w-4 h-4 text-[#A83E68] mt-0.5 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-300">{shipping.phone}</span>
                </div>
              )}
              {shipping.email && (
                <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <RiMailLine className="w-4 h-4 text-[#A83E68] mt-0.5 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-300 break-all">{shipping.email}</span>
                </div>
              )}
              {shipping.street && (
                <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <RiMapPinLine className="w-4 h-4 text-[#A83E68] mt-0.5 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {shipping.street}
                    {shipping.emirate ? `, ${shipping.emirate}` : ''}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Payment & Totals Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs text-left space-y-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Order Summary
            </h2>

            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-slate-500 dark:text-slate-400">Payment Method</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {isCod ? 'Cash on Delivery' : 'Card Payment'}
              </span>
            </div>

            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-slate-500 dark:text-slate-400">Payment Status</span>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase ${
                  isCod
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {isCod ? 'Pay on Delivery' : 'Paid Online'}
              </span>
            </div>

            {subtotalAmount > 0 && (
              <div className="flex justify-between items-center text-xs sm:text-sm">
                <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  AED {subtotalAmount.toFixed(2)}
                </span>
              </div>
            )}

            {shippingFee > 0 && (
              <div className="flex justify-between items-center text-xs sm:text-sm">
                <span className="text-slate-500 dark:text-slate-400">UAE Delivery</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  AED {shippingFee.toFixed(2)}
                </span>
              </div>
            )}

            {discountAmount > 0 && (
              <div className="flex justify-between items-center text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                <span>Discount</span>
                <span className="font-bold">- AED {discountAmount.toFixed(2)}</span>
              </div>
            )}

            {totalAmount > 0 && (
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
                <span className="text-sm font-black text-slate-900 dark:text-white">
                  {isCod ? 'Total Payable (COD)' : 'Total Paid'}
                </span>
                <span className="text-lg font-black text-[#35152F] dark:text-[#D9A441]">
                  AED {totalAmount.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 print:hidden">
            <Link
              to="/shop"
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl bg-[#35152F] hover:bg-[#A83E68] dark:bg-[#A83E68] dark:hover:bg-[#35152F] text-white font-bold text-sm transition-colors shadow-sm cursor-pointer"
            >
              <RiShoppingBag3Line className="w-4 h-4" />
              Continue Shopping
            </Link>
            <div className="grid grid-cols-2 gap-3 w-full">
              <Link
                to="/orders"
                className="flex items-center justify-center gap-1 py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                My Orders
                <RiArrowRightSLine className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RiPrinterLine className="w-4 h-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
