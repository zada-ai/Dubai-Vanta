import React, { useState } from 'react';
import SelectField from '../components/SelectField';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Breadcrumb from '../components/Breadcrumb';
import { 
  RiSecurePaymentLine, 
  RiTruckLine, 
  RiWallet3Line, 
  RiArrowRightLine,
  RiMoneyDollarCircleLine,
  RiHandCoinLine,
  RiShieldCheckLine,
  RiCheckLine,
  RiMapPinLine,
  RiTimeLine,
  RiPhoneLine,
  RiSubtractLine
} from 'react-icons/ri';

const UAE_EMIRATES = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain'
];

const DELIVERY_TIMES = [
  'Anytime (Fastest Dispatch)',
  'Morning (9:00 AM – 1:00 PM)',
  'Afternoon (1:00 PM – 6:00 PM)',
  'Evening (6:00 PM – 10:00 PM)'
];

const CHANGE_OPTIONS = [
  'I will have exact cash ready',
  'Need change for AED 500 note',
  'Need change for AED 1000 note',
  'Will pay with Card on Delivery (POS Machine)'
];

const Checkout = () => {
  const navigate = useNavigate();
  const {
    cart,
    user,
    getCartSubtotal,
    getCartDiscount,
    getShippingCost,
    getTaxAmount,
    getCartTotal,
    createOrder,
    triggerToast,
    removeFromCart
  } = useApp();

  // Set default shipping form details (UAE & Dubai default)
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '+971 ',
    emirate: user?.addresses?.[0]?.state || 'Dubai',
    area: '',
    street: user?.addresses?.[0]?.street || '',
    city: user?.addresses?.[0]?.city || 'Dubai',
    state: user?.addresses?.[0]?.state || 'Dubai',
    zip: '00000',
    country: 'United Arab Emirates'
  });

  const [deliveryMethod, setDeliveryMethod] = useState('standard'); // standard (free/15) vs express (25)
  const [paymentMethod, setPaymentMethod] = useState('cod'); // 'cod' (Cash on Delivery) vs 'card' (Credit/Debit Card)
  const [paymentDetails, setPaymentDetails] = useState({
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: ''
  });


  // If cart is empty, redirect to shop
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h1 className="text-xl font-bold mb-4">Your cart is empty</h1>
        <Link to="/shop" className="px-6 py-3 bg-slate-900 text-white rounded-full font-bold">
          Go to Shop
        </Link>
      </div>
    );
  }
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPaymentDetails((prev) => ({ ...prev, [name]: value }));
  };

  const calculateFinalShipping = () => {
    const baseShipping = getShippingCost();
    return deliveryMethod === 'express' ? baseShipping + 25.00 : baseShipping;
  };

  const calculateFinalTotal = () => {
    const subtotal = getCartSubtotal();
    const discount = getCartDiscount();
    const shipping = calculateFinalShipping();
    const tax = getTaxAmount();
    return Math.max(0, subtotal - discount + shipping + tax);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Validation for Doorstep Delivery in UAE
    if (!shippingDetails.fullName.trim()) {
      triggerToast('Please enter your full receiver name.', 'warning');
      return;
    }

    const cleanPhone = (shippingDetails.phone || '').trim();
    if (!cleanPhone || cleanPhone === '+971' || cleanPhone.length < 9) {
      triggerToast('Please provide a valid UAE mobile number for the delivery rider.', 'warning');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((shippingDetails.email || '').trim())) {
      triggerToast('Please enter a valid email so we can send your order confirmation and delivery updates.', 'warning');
      return;
    }

    if (!shippingDetails.street.trim()) {
      triggerToast('Please enter your full address (area, building and flat or villa).', 'warning');
      return;
    }

    if (paymentMethod === 'card') {
      const requiredPaymentFields = ['cardName', 'cardNumber', 'cardExpiry', 'cardCvv'];
      const isPaymentValid = requiredPaymentFields.every((field) => (paymentDetails[field] || '').trim() !== '');
      if (!isPaymentValid) {
        triggerToast('Please fill out your billing card details.', 'warning');
        return;
      }
    }

    // Call Context action to clear cart and create order
    const paymentPayload = paymentMethod === 'cod'
      ? {
          method: 'Cash on Delivery',
          details: `Doorstep Cash on Delivery in ${shippingDetails.emirate}`,
          status: 'Pending (Pay upon arrival)'
        }
      : {
          method: 'Credit Card',
          cardNumber: `•••• •••• •••• ${paymentDetails.cardNumber.slice(-4) || '4321'}`,
          status: 'Paid'
        };

    const finalShippingDetails = {
      ...shippingDetails,
      city: shippingDetails.emirate,
      state: shippingDetails.emirate,
      country: 'United Arab Emirates'
    };

    const orderId = await createOrder(finalShippingDetails, paymentPayload);

    // Redirect to success screen with method param
    navigate(`/order-success?id=${orderId}&method=${paymentMethod}`);
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      {/* Page Breadcrumb */}
      <Breadcrumb
        items={[
          { name: 'Cart', path: '/cart' },
          { name: 'Checkout' }
        ]}
      />

      <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white text-left mb-2">
        Checkout Shipping & Billing
      </h1>

      {!user && (
        <p className="text-xs sm:text-sm text-left text-slate-500 dark:text-slate-400 -mt-1">
          You are ordering as a guest — no account needed.{' '}
          <Link to="/login?redirect=checkout" className="font-bold text-primary-600 dark:text-primary-400 hover:underline">
            Log in
          </Link>{' '}
          if you already have one.
        </p>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
        {/* Left Column: Form Details (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8 text-left">
          
          {/* Shipping Address section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <RiTruckLine className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Shipping Information</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Receiver's Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={shippingDetails.fullName}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Mohammed Al Mansoori"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-850 dark:text-slate-100"
                />
              </div>

              {/* UAE Mobile */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  UAE Mobile / WhatsApp * (For Rider)
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={shippingDetails.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="+971 50 123 4567"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-850 dark:text-slate-100"
                />
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Email Address (Order Confirmation & Delivery Updates) *
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={shippingDetails.email}
                  onChange={handleInputChange}
                  placeholder="name@example.com"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-850 dark:text-slate-100"
                />
              </div>

              {/* Emirate Selection */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Emirate (State) *
                </label>
                <SelectField name="emirate" value={shippingDetails.emirate} onChange={handleInputChange} options={UAE_EMIRATES} ariaLabel="Emirate" />
              </div>

              {/* Full address: area + building + flat in one box */}
              <div className="flex flex-col gap-1 sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Full Address (Area, Building, Flat / Villa) *
                </label>
                <input
                  type="text"
                  name="street"
                  value={shippingDetails.street}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Dubai Marina, Marina Gate Tower 1, Flat 1402"
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-850 dark:text-slate-100"
                />
              </div>

            </div>
          </div>

          {/* Payment: Cash on Delivery only */}
          <div className="p-4 rounded-2xl bg-primary-500/10 border border-primary-500/30 flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-xl bg-primary-700 text-white flex items-center justify-center shrink-0">
              <RiMoneyDollarCircleLine className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <strong className="text-primary-700 dark:text-primary-400">Cash on Delivery</strong>: pay{' '}
              <strong className="font-mono text-slate-900 dark:text-white">AED {calculateFinalTotal().toFixed(2)}</strong> in cash when your order arrives. No advance payment.
            </p>
          </div>
        </div>

        {/* Right Column: Order Summary (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs text-left">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Checkout Summary</h3>

            {/* Cart products check */}
            <div className="flex flex-col gap-3.5 mb-5 max-h-[200px] overflow-y-auto pr-2 border-b border-slate-100 dark:border-slate-800 pb-5">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex gap-2.5 items-center group">
                  {/* Remove Minus Button (Only shown when more than 1 item in checkout) */}
                  {cart.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        removeFromCart(item.cartItemId);
                        triggerToast(`Removed "${item.name}" from order`, 'info');
                      }}
                      className="w-5 h-5 rounded-full bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/70 dark:hover:bg-rose-900 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-800/80 flex items-center justify-center transition-all cursor-pointer shrink-0 shadow-2xs hover:scale-110 active:scale-95"
                      title="Remove product from order"
                      aria-label={`Remove ${item.name}`}
                    >
                      <RiSubtractLine className="w-3 h-3" />
                    </button>
                  )}

                  <div className="relative shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{item.name}</h5>
                    <p className="text-[10px] text-slate-400">Qty: {item.quantity} • {item.color}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    AED {((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Summary list */}
            <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5 text-sm font-semibold text-slate-650 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-slate-900 dark:text-white">AED {getCartSubtotal().toFixed(2)}</span>
              </div>

              {getCartDiscount() > 0 && (
                <div className="flex justify-between text-primary-600 dark:text-primary-500">
                  <span>Coupon Discount</span>
                  <span>-AED {getCartDiscount().toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {calculateFinalShipping() === 0 ? (
                    <span className="text-primary-600 dark:text-primary-500 font-bold uppercase text-xs">Free</span>
                  ) : (
                    `AED ${calculateFinalShipping().toFixed(2)}`
                  )}
                </span>
              </div>

              {getTaxAmount() > 0 && (
                <div className="flex justify-between">
                  <span>Tax (8%)</span>
                  <span className="text-slate-900 dark:text-white">AED {getTaxAmount().toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-xs pt-1">
                <span className="text-slate-500">Payment</span>
                <span className="font-bold text-primary-600 dark:text-primary-400 flex items-center gap-1">
                  {paymentMethod === 'cod' ? (
                    <>
                      <RiHandCoinLine className="w-3.5 h-3.5" /> Cash on Delivery
                    </>
                  ) : (
                    <>
                      <RiSecurePaymentLine className="w-3.5 h-3.5" /> Credit/Debit Card
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Grand Total */}
            <div className="flex justify-between items-baseline mb-6">
              <span className="font-bold text-slate-800 dark:text-slate-200">Final Total</span>
              <span className="text-xl md:text-2xl font-black text-slate-950 dark:text-white">
                AED {calculateFinalTotal().toFixed(2)}
              </span>
            </div>

            {/* Place Order CTA - Dynamic for COD or Card */}
            {paymentMethod === 'cod' ? (
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-primary-700 hover:bg-primary-800 text-white font-extrabold transition-all shadow-md hover:shadow-lg cursor-pointer text-sm"
              >
                <RiHandCoinLine className="w-5 h-5" />
                Place Order (Cash on Delivery)
                <RiArrowRightLine className="w-4 h-4 ml-1" />
              </button>
            ) : (
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-slate-900 dark:bg-white dark:text-slate-950 text-white font-bold transition-all shadow-md hover:shadow-lg cursor-pointer text-sm"
              >
                <RiSecurePaymentLine className="w-5 h-5" />
                Pay & Place Order
                <RiArrowRightLine className="w-4 h-4 ml-1" />
              </button>
            )}

            <p className="text-[11px] text-center text-slate-400 mt-3 flex items-center justify-center gap-1">
              <RiShieldCheckLine className="w-3.5 h-3.5 text-primary-500" />
              Safe & Secure Checkout • Dubai, UAE
            </p>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
