import React, { useEffect, useContext, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { formatIDR } from '../utils/currency';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart, apiUrl, token } = useContext(CartContext);
  const [order, setOrder] = useState(null);
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    clearCart();

    if (orderId) {
      fetch(`${apiUrl}/admin/orders`, {
        headers: {
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        }
      })
        .then((res) => res.json())
        .then((data) => {
          const orders = Array.isArray(data) ? data : (data.orders || []);
          const found = orders.find(o => o.id === parseInt(orderId));
          if (found) setOrder(found);
        })
        .catch((err) => console.error(err));
    }
  }, [orderId, apiUrl, token]);

  return (
    <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
      <div className="fixed top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-tertiary/5 blur-[150px] pointer-events-none" />

      <div className="glass-panel-strong max-w-lg w-full mx-auto p-10 rounded-2xl shadow-2xl border border-white/50 text-center animate-fade-in-up relative z-10">
        <div className="w-20 h-20 bg-tertiary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-[48px] text-tertiary" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
        </div>
        
        <h1 className="font-display-lg text-[28px] font-extrabold text-on-surface mb-2">Payment Successful!</h1>
        <p className="text-sm text-on-surface-variant font-body-md mb-8">Your transaction has been processed securely via Pakasir.</p>

        {order && (
          <div className="bg-white/50 border border-white/30 p-5 rounded-xl text-left space-y-3 mb-8">
            <h3 className="font-headline-md font-bold text-sm border-b border-on-surface/5 pb-2">Order #{order.id} Invoice Summary</h3>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant font-body-md">Customer:</span>
              <span className="font-semibold font-headline-md">{order.shipping_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant font-body-md">Shipping Courier:</span>
              <span className="font-semibold capitalize font-headline-md">{order.courier}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant font-body-md">Destination:</span>
              <span className="font-semibold max-w-[200px] truncate font-headline-md" title={order.shipping_address}>{order.shipping_address}</span>
            </div>
            <div className="flex justify-between border-t border-on-surface/5 pt-3">
              <span className="font-bold text-on-surface">Total Paid:</span>
              <span className="font-extrabold text-secondary text-lg">{formatIDR(order.total)}</span>
            </div>
          </div>
        )}

        <div className="bg-white/50 border border-white/30 p-5 rounded-xl mb-8 text-left">
          <span className="font-headline-md font-bold text-sm block mb-2">What's Next?</span>
          <ul className="space-y-2 text-sm text-on-surface-variant font-body-md">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tertiary text-[16px] mt-0.5" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
              Our curators will inspect your sneaker condition one final time before packing.
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tertiary text-[16px] mt-0.5" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
              We will ship via your selected courier within 24 hours.
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-tertiary text-[16px] mt-0.5" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
              You'll receive an email with your tracking number once dispatched.
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button 
            onClick={() => navigate('/browse')}
            className="bg-secondary text-white font-bold px-8 py-3.5 rounded-xl glow-button hover:scale-[1.02] active:scale-95 transition-all font-headline-md text-[14px] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            Continue Shopping
          </button>
          <button 
            onClick={() => navigate('/')}
            className="glass-panel-strong text-on-surface font-bold px-8 py-3.5 rounded-xl border border-outline-variant/20 hover:bg-white/70 transition-all active:scale-95 font-headline-md text-[14px]"
          >
            Back to Home
          </button>
        </div>
      </div>
    </main>
  );
}
