import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function CheckoutCancel() {
  const navigate = useNavigate();

  return (
    <main className="pt-[72px] min-h-screen flex items-center justify-center px-4 py-16">
      <div className="fixed bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-error/3 blur-[120px] pointer-events-none" />

      <div className="glass-panel-strong max-w-md w-full mx-auto p-10 rounded-2xl shadow-2xl border border-white/50 text-center animate-fade-in-up relative z-10">
        <div className="w-20 h-20 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="material-symbols-outlined text-[48px] text-error" style={{fontVariationSettings: "'FILL' 1"}}>cancel</span>
        </div>

        <h1 className="font-display-lg text-[28px] font-extrabold text-on-surface mb-2">Payment Cancelled</h1>
        <p className="text-sm text-on-surface-variant font-body-md mb-8 leading-relaxed">
          The transaction was cancelled or failed to complete. No funds have been debited from your account.
        </p>

        <div className="flex flex-col gap-3">
          <button 
            onClick={() => navigate('/checkout')}
            className="w-full bg-secondary text-white font-bold py-3.5 rounded-xl glow-button hover:scale-[1.02] active:scale-95 transition-all font-headline-md text-[14px] flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            Retry Checkout
          </button>
          
          <button 
            onClick={() => navigate('/browse')}
            className="w-full glass-panel-strong text-on-surface border border-outline-variant/20 font-bold py-3.5 rounded-xl hover:bg-white/70 transition-all active:scale-95 font-headline-md text-[14px]"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    </main>
  );
}
