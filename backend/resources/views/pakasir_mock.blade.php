<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pakasir Payment Simulator | GutShoes</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;800&family=Hanken+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
    <style>
        body {
            background-color: #BDC2FF;
            background-image: radial-gradient(at 0% 0%, hsla(233,100%,90%,1) 0, transparent 50%), 
                              radial-gradient(at 50% 0%, hsla(225,100%,85%,1) 0, transparent 50%);
        }
        .glass-panel {
            background: rgba(255, 255, 255, 0.4);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
    </style>
</head>
<body class="min-h-screen font-['Hanken_Grotesk'] flex items-center justify-center p-4">
    <div class="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-8 text-[#0F172A]">
        <div class="text-center mb-6">
            <h1 class="font-['Sora'] font-extrabold text-3xl text-[#6366F1] tracking-tight">pakasir.com</h1>
            <p class="text-sm font-['JetBrains_Mono'] tracking-widest text-[#0F172A]/60 mt-1">SECURE TRANSACTION PORTAL</p>
        </div>

        <div class="border-t border-b border-black/10 py-4 my-4 space-y-2">
            <div class="flex justify-between">
                <span class="text-sm text-[#0F172A]/70">Merchant:</span>
                <span class="font-bold">GutShoes Resell</span>
            </div>
            <div class="flex justify-between">
                <span class="text-sm text-[#0F172A]/70">Reference:</span>
                <span class="font-['JetBrains_Mono'] text-sm font-semibold">{{ $payment->provider_reference }}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-sm text-[#0F172A]/70">Customer:</span>
                <span class="font-bold">{{ $order->shipping_name }}</span>
            </div>
            <div class="flex justify-between items-center pt-2">
                <span class="text-sm text-[#0F172A]/70 font-semibold">Total Amount:</span>
                <span class="text-2xl font-['Sora'] font-extrabold text-[#6366F1]">${{ number_numeric = number_format($order->total, 2) }}</span>
            </div>
        </div>

        <div class="bg-white/40 border border-white/20 p-4 rounded-xl mb-6">
            <h3 class="font-bold text-sm mb-2 text-[#0F172A]">Payment Simulator Details</h3>
            <p class="text-xs text-[#0F172A]/80 leading-relaxed">
                This is a secure mock integration. Click "PAY NOW" to trigger the webhook and confirm successful transfer, or "CANCEL" to abort.
            </p>
        </div>

        <div class="space-y-3">
            <form action="{{ route('pakasir.success', ['order_id' => $order->id]) }}" method="POST">
                @csrf
                <button type="submit" class="w-full bg-[#6366F1] hover:bg-[#4f46e5] text-white font-bold py-3 rounded-xl transition-all shadow-[0_16px_32px_rgba(99,102,241,0.3)] active:scale-95 flex items-center justify-center gap-2">
                    PAY NOW (SIMULATE)
                </button>
            </form>
            
            <form action="{{ route('pakasir.cancel', ['order_id' => $order->id]) }}" method="POST">
                @csrf
                <button type="submit" class="w-full bg-white/20 border border-black/10 hover:bg-white/40 text-[#0F172A] font-bold py-3 rounded-xl transition-all active:scale-95 text-center">
                    CANCEL PAYMENT
                </button>
            </form>
        </div>
    </div>
</body>
</html>
