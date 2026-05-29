import { useState, useEffect, useRef } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import './PaymentPage.css';
import { initiateEsewa, initiateKhalti, initiateFonepay, initiateStripe } from '../services/paymentService';
import StripeCheckoutForm from '../components/StripeCheckoutForm';

export function DesktopPaymentPage() {
    const [selectedPayment, setSelectedPayment] = useState('esewa');
    const [parallax, setParallax] = useState({ x: 9.64, y: 8.55 });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isCardComplete, setIsCardComplete] = useState(false);
    const glassRef = useRef(null);
    const stripe = useStripe();
    const elements = useElements();

    // Parallax effect (only runs on desktop viewport when mounted)
    useEffect(() => {
        const handleMouseMove = (e) => {
            const moveX = (e.clientX - window.innerWidth / 2) / 50;
            const moveY = (e.clientY - window.innerHeight / 2) / 50;
            setParallax({ x: moveX, y: -moveY });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="hidden md:block">
            {/* Atmospheric Background Layers */}
            <div className="fixed inset-0 z-[-1] pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px] animate-float" style={{ animationDelay: '0s' }}></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/10 blur-[120px] animate-float" style={{ animationDelay: '-3s' }}></div>
                <div className="absolute top-[20%] right-[10%] w-[20%] h-[20%] rounded-full bg-tertiary/10 blur-[80px]" />
            </div>
            {/* SANDBOX MODE BANNER */}
            <div className="w-full sticky top-0 z-[60] sandbox-stripes border-b border-white/20 py-2 overflow-hidden">
                <div className="max-w-7xl mx-auto px-container-padding flex flex-col md:flex-row justify-center items-center gap-2">
                    <span className="font-label-caps text-label-caps text-on-surface bg-yellow-400 px-3 py-0.5 rounded-full shadow-sm">SANDBOX MODE</span>
                    <p className="text-on-surface-variant text-sm text-center">
                        In a real system, only the <span className="font-code-sm text-secondary px-1 bg-white/50 rounded">API keys</span> and <span className="font-code-sm text-secondary px-1 bg-white/50 rounded">endpoints</span> change.
                    </p>
                </div>
            </div>
            {/* Top Navigation */}
            <nav className="w-full sticky top-12 z-50 bg-surface/40 backdrop-blur-xl border-b border-white/40 shadow-sm">
                <div className="flex justify-between items-center px-glass-padding h-20 max-w-7xl mx-auto">
                    <div className="flex items-center gap-2">
                        <span className="font-headline-md text-headline-md font-bold text-primary">Payments</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8">
                        <a className="text-primary font-bold border-b-2 border-primary pb-1 font-body-base text-body-base cursor-pointer active:opacity-80" href="#">Payments</a>
                        <a className="text-on-surface-variant font-medium font-body-base text-body-base hover:text-primary transition-colors cursor-pointer active:opacity-80" href="paymentLogs.html">Logs</a>
                    </div>
                </div>
            </nav>
            {/* Main Payment Canvas */}
            <main className="max-w-7xl mx-auto px-container-padding py-12 flex items-center justify-center min-h-[calc(100vh-160px)]">
                <div
                    ref={glassRef}
                    className="w-full max-w-5xl glass-edge bg-surface-container-low/30 backdrop-blur-[12px] rounded-[32px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.05)] grid grid-cols-1 md:grid-cols-12 overflow-hidden border border-white/40"
                    style={{ transform: `rotateY(${parallax.x}deg) rotateX(${parallax.y}deg)` }}
                >
                    {/* Left Side: Order Summary */}
                    <aside className="md:col-span-5 bg-white/10 p-glass-padding border-r border-white/20">
                        <div className="mb-10">
                            <h2 className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest mb-4">Merchant Details</h2>
                            <div className="flex items-center gap-4 p-4 rounded-xl bg-white/20 glass-edge">
                                <img className="w-12 h-12 rounded-lg object-cover" alt="Merchant Logo" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxamIBs1fukmY1IwjO1-7fTXJFOMjxsAbPdzUcB4P9NCMVTziw_doOQXv_2JKMS_CX0dtMfcZFEQSWn20PcRZRl9cMtUamR2BpIABEC-P2Lh_m-Niwit-kX7LqRxQIVj4GTzLEQdDDaK_WETGXQeUG46prNhv4lV-iNxA3wmvDHmmsMi1lcVcX1_-8KwmizuwO63_v_Ag7PKUmVoSla_iIWGAL4hqLhwnTEHJEqrZ4Zkz_xlpvq8OzgtMTz5spHYv6_HGpBnXX7LGq" />
                                <div>
                                    <p className="font-headline-md text-headline-md font-bold text-on-surface">Ace Retailers Ltd.</p>
                                    <p className="text-on-surface-variant text-sm">Verified Merchant #88291</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <h2 className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">Order Summary</h2>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-body-base">
                                    <span className="text-on-surface-variant">Cloud Storage Pro (1yr)</span>
                                    <span className="font-medium">NPR 12,500.00</span>
                                </div>
                                <div className="flex justify-between items-center text-body-base">
                                    <span className="text-on-surface-variant">Setup Fee</span>
                                    <span className="font-medium">NPR 500.00</span>
                                </div>
                                <div className="flex justify-between items-center text-body-base">
                                    <span className="text-on-surface-variant">VAT (13%)</span>
                                    <span className="font-medium">NPR 1,690.00</span>
                                </div>
                                <div className="h-px bg-white/20 my-2"></div>
                                <div className="flex justify-between items-end">
                                    <span className="font-headline-md text-headline-md font-bold text-on-surface">Order Total</span>
                                    <span className="font-display-lg text-[32px] text-primary font-extrabold">NPR 14,690.00</span>
                                </div>
                            </div>
                        </div>
                        <div className="mt-12 p-4 rounded-xl border border-dashed border-primary/40 bg-primary/5">
                            <div className="flex items-center gap-2 text-primary mb-2">
                                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
                                <span className="font-label-caps text-label-caps uppercase">Secure Transaction</span>
                            </div>
                            <p className="text-xs text-on-surface-variant">This sandbox transaction uses mock tokens. No actual funds will be transferred from your eSewa account.</p>
                        </div>
                    </aside>
                    {/* Right Side: Payment Selection */}
                    <section className="md:col-span-7 p-glass-padding bg-white/5 flex flex-col justify-between">
                        <div>
                            <h2 className="font-headline-md text-headline-md font-bold text-on-surface mb-8">Select Payment Method</h2>
                            <div className="grid grid-cols-1 gap-4 mb-10">
                                {/* eSewa Primary Option */}
                                <label
                                    className={`relative flex items-center justify-between p-6 rounded-2xl cursor-pointer transition-all hover:shadow-lg border-2 ${selectedPayment === 'esewa'
                                        ? 'bg-primary-container/10 border-primary shadow-md'
                                        : 'bg-white/30 border-white/40'
                                        }`}
                                    onClick={() => setSelectedPayment('esewa')}
                                >
                                    <input
                                        checked={selectedPayment === 'esewa'}
                                        onChange={() => setSelectedPayment('esewa')}
                                        className="absolute right-6 top-6 accent-primary w-5 h-5"
                                        name="payment"
                                        type="radio"
                                        value="esewa"
                                    />
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-10 bg-primary rounded flex items-center justify-center">
                                            <span className="text-white font-black text-xl">e</span>
                                        </div>
                                        <div>
                                            <p className="font-bold text-on-surface text-lg">eSewa Wallet</p>
                                            <p className="text-on-surface-variant text-sm">Recommended • Redirect to Portal</p>
                                        </div>
                                    </div>
                                </label>
                                {/* Other Options Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <label
                                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer hover:bg-white/50 transition-all ${selectedPayment === 'fonepay'
                                            ? 'bg-primary-container/10 border-primary shadow-sm'
                                            : 'bg-white/30 border-white/40'
                                            }`}
                                        onClick={() => setSelectedPayment('fonepay')}
                                    >
                                        <input
                                            checked={selectedPayment === 'fonepay'}
                                            onChange={() => setSelectedPayment('fonepay')}
                                            className="accent-primary"
                                            name="payment"
                                            type="radio"
                                            value="fonepay"
                                        />
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm">Fonepay QR</span>
                                            <span className="text-[10px] text-on-surface-variant uppercase font-bold">Interbank</span>
                                        </div>
                                    </label>
                                    <label
                                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer hover:bg-white/50 transition-all ${selectedPayment === 'khalti'
                                            ? 'bg-primary-container/10 border-primary shadow-sm'
                                            : 'bg-white/30 border-white/40'
                                            }`}
                                        onClick={() => setSelectedPayment('khalti')}
                                    >
                                        <input
                                            checked={selectedPayment === 'khalti'}
                                            onChange={() => setSelectedPayment('khalti')}
                                            className="accent-primary"
                                            name="payment"
                                            type="radio"
                                            value="khalti"
                                        />
                                        <span className="font-bold text-sm">Khalti</span>
                                    </label>
                                    <label
                                        className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer hover:bg-white/50 transition-all ${selectedPayment === 'cards'
                                            ? 'bg-primary-container/10 border-primary shadow-sm'
                                            : 'bg-white/30 border-white/40'
                                            }`}
                                        onClick={() => setSelectedPayment('cards')}
                                    >
                                        <input
                                            checked={selectedPayment === 'cards'}
                                            onChange={() => setSelectedPayment('cards')}
                                            className="accent-primary"
                                            name="payment"
                                            type="radio"
                                            value="cards"
                                        />
                                        <span className="font-bold text-sm">Debit/Credit Card</span>
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-6">
                            {error && (
                                <div className="p-4 bg-red-50 rounded-xl border border-red-200 flex items-start gap-3 mb-2">
                                    <span className="material-symbols-outlined text-red-600">error</span>
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            )}
                            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex items-start gap-3">
                                <span className="material-symbols-outlined text-primary">info</span>
                                <p className="text-sm text-on-surface-variant leading-relaxed">
                                    {selectedPayment === 'esewa' && "You will be redirected to eSewa's secure payment portal to complete this transaction. Please have your login credentials ready."}
                                    {selectedPayment === 'fonepay' && "A secure dynamic QR code will be generated for Fonepay. Scan the QR code using any Fonepay-supported mobile banking app."}
                                    {selectedPayment === 'khalti' && "You will be redirected to Khalti's secure checkout page to initiate the transaction using your Khalti wallet credentials."}
                                    {selectedPayment === 'cards' && "Enter your card details below to pay with Stripe. We accept domestic and international Visa, MasterCard, and UnionPay cards."}
                                </p>
                            </div>
                            {selectedPayment === 'cards' && (
                                <div className="mt-4">
                                    <StripeCheckoutForm amount={14690} onCardChange={(e) => setIsCardComplete(e.complete)} />
                                </div>
                            )}
                            <button
                                onClick={async () => {
                                    if (selectedPayment === 'cards') {
                                        if (!stripe || !elements) {
                                            setError("Stripe.js has not loaded yet. Please wait and try again.");
                                            return;
                                        }
                                        setIsLoading(true);
                                        setError(null);
                                        try {
                                            const { clientSecret } = await initiateStripe(14690);
                                            const cardElement = elements.getElement(CardElement);

                                            const { error: paymentError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                                                payment_method: {
                                                    card: cardElement,
                                                    billing_details: {
                                                        name: 'Test User', // Replace with actual user data
                                                    },
                                                },
                                            });

                                            if (paymentError) {
                                                throw new Error(paymentError.message);
                                            }

                                            if (paymentIntent.status === 'succeeded') {
                                                // Handle successful payment (e.g., show success message, redirect)
                                                alert('Payment successful!');
                                            }
                                        } catch (err) {
                                            setError(err.message || 'Stripe payment failed. Please check the details and try again.');
                                        } finally {
                                            setIsLoading(false);
                                        }
                                        return;
                                    }
                                    setIsLoading(true);
                                    setError(null);
                                    try {
                                        const amount = 14690; // NPR — matches the desktop order total
                                        if (selectedPayment === 'esewa') await initiateEsewa(amount);
                                        else if (selectedPayment === 'khalti') await initiateKhalti(amount);
                                        else if (selectedPayment === 'fonepay') await initiateFonepay(amount);
                                    } catch (err) {
                                        setError(err.message || 'Payment initiation failed. Is the backend running on port 8000?');
                                        setIsLoading(false);
                                    }
                                }}
                                disabled={isLoading || (selectedPayment === 'cards' && !isCardComplete)}
                                className={`w-full bg-primary text-on-primary py-4 rounded-xl font-bold text-lg shadow-[0_10px_20px_-5px_rgba(23,110,0,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 ${isLoading || (selectedPayment === 'cards' && !isCardComplete) ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {isLoading ? (
                                    <>
                                        <span className="material-symbols-outlined animate-spin">progress_activity</span>
                                        <span>Connecting to gateway...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>open_in_new</span>
                                        {selectedPayment === 'esewa' && "Pay to eSewa"}
                                        {selectedPayment === 'fonepay' && "Pay with Fonepay QR"}
                                        {selectedPayment === 'khalti' && "Pay to Khalti"}
                                        {selectedPayment === 'cards' && "Pay with Card"}
                                    </>
                                )}
                            </button>
                            <p className="text-center text-on-surface-variant text-xs">
                                By clicking "Proceed", you agree to Ace Retailers Ltd.'s Terms of Service.
                            </p>
                        </div>
                    </section>
                </div>
            </main>
            {/* Floating Action Indicators */}
            <div className="fixed bottom-10 right-10 flex flex-col gap-4">
                <button className="w-14 h-14 bg-surface-container-high/60 backdrop-blur-md rounded-full border border-white/40 shadow-lg flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all duration-300">
                    <span className="material-symbols-outlined">help</span>
                </button>
                <button className="w-14 h-14 bg-surface-container-high/60 backdrop-blur-md rounded-full border border-white/40 shadow-lg flex items-center justify-center text-on-surface-variant hover:text-primary transition-all duration-300">
                    <span className="material-symbols-outlined">terminal</span>
                </button>
            </div>
            {/* Footer */}
            <footer className="w-full py-8 border-t border-white/20 bg-transparent">
                <div className="flex flex-col md:flex-row justify-between items-center px-glass-padding max-w-7xl mx-auto gap-4">
                    <p className="font-label-caps text-label-caps text-on-surface-variant">© 2024 eSewa Sandbox. For testing purposes only.</p>
                    <div className="flex gap-8"></div>
                </div>
            </footer>
        </div>
    );
}
