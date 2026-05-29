import { useState } from 'react';
import './PaymentPage.css';
import { initiateEsewa, initiateKhalti, initiateFonepay } from '../services/paymentService';

export function MobilePaymentPage() {
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState('esewa');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const toggleSummary = () => {
        setIsSummaryOpen(!isSummaryOpen);
    };

    const selectProvider = (provider) => {
        setSelectedProvider(provider);
        setError(null);
    };

    const handlePay = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const amount = 1250; // NPR — matches the displayed order total
            if (selectedProvider === 'esewa') {
                await initiateEsewa(amount);
            } else if (selectedProvider === 'khalti') {
                await initiateKhalti(amount);
            } else if (selectedProvider === 'fonepay') {
                await initiateFonepay(amount);
            }
        } catch (err) {
            setError(err.message || 'Payment initiation failed. Is the backend running?');
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className="sandbox-banner-pattern w-full h-8 flex items-center justify-center sticky top-0 z-[60] bg-surface/80 backdrop-blur-md border-b border-outline-variant/30">
                <span className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    SANDBOX ENVIRONMENT
                </span>
            </div>

            {/* Main Content Area */}
            <main className="flex-grow flex flex-col pb-32">
                {/* Header & Collapsible Order Summary */}
                <header className="w-full pt-6 px-gutter">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="font-headline-md-mobile text-headline-md-mobile text-primary font-bold">eSewa Sandbox</h1>
                        <div className="w-10 h-10 rounded-full bg-primary-container/20 flex items-center justify-center">
                            <span className="material-symbols-outlined text-primary">account_balance_wallet</span>
                        </div>
                    </div>

                    {/* Collapsible Summary Card */}
                    <div className="glass-panel rounded-xl shadow-sm overflow-hidden transition-all duration-300 border border-white/40" id="order-summary-container">
                        <button className="w-full flex items-center justify-between p-4 cursor-pointer" onClick={toggleSummary}>
                            <div className="text-left">
                                <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Amount to Pay</p>
                                <p className="font-headline-md-mobile text-headline-md-mobile font-bold text-on-surface">NPR 1,250.00</p>
                            </div>
                            <span
                                className="material-symbols-outlined transition-transform duration-300"
                                id="summary-chevron"
                                style={{ transform: isSummaryOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                            >
                                expand_more
                            </span>
                        </button>
                        <div className={`${isSummaryOpen ? '' : 'hidden'} px-4 pb-4 border-t border-white/20`} id="summary-details">
                            <div className="pt-4 space-y-3">
                                <div className="flex justify-between text-body-base">
                                    <span className="text-on-surface-variant">Merchant</span>
                                    <span className="font-medium">Acme Store (Sandbox)</span>
                                </div>
                                <div className="flex justify-between text-body-base">
                                    <span className="text-on-surface-variant">Transaction ID</span>
                                    <span className="font-code-sm text-code-sm">#TXN-88291-B</span>
                                </div>
                                <div className="flex justify-between text-body-base">
                                    <span className="text-on-surface-variant">Product</span>
                                    <span className="font-medium">Premium Membership</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Payment Method Grid */}
                <section className="mt-8 px-gutter">
                    <h2 className="font-label-caps text-label-caps text-on-surface-variant mb-4 uppercase tracking-widest">Select Payment Provider</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {/* eSewa */}
                        <div
                            className={`provider-card glass-panel rounded-xl p-4 flex items-center gap-4 border cursor-pointer transition-all ${selectedProvider === 'esewa' ? 'active-provider' : 'border-white/40'
                                }`}
                            onClick={() => selectProvider('esewa')}
                        >
                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-2 shadow-sm">
                                <img alt="eSewa Logo" className="w-full h-auto object-contain" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAp_cFGQBKkXZ5NTJzTy8B87w_HOvlMzEIGHqpZue6w0-wVJumq37gjhTZI9VcatW7PXpaXQVlEIIy5mE7-Vo_7RTsqlKSlVEBjhRZ7rP7ojD4yA57AgwN0C7qwrtp8Z50dTE_FtXw7td2XUxT3FPaSUuTCo0b5dLy8dYfL4AA9rBlcutVcn9xI3Beje1EegEOcIIR6BjlzHGYgFXIfPZSzPtb91CZPpKQiBhoL7dUqTXK8CoQc9YqQWZwit5dQ9-c9JntFL3kICh6e" />
                            </div>
                            <div className="flex-grow">
                                <p className="font-body-base text-body-base font-bold text-on-surface">eSewa</p>
                                <p className="text-[12px] text-on-surface-variant">Nepal's Digital Payment Icon</p>
                            </div>
                            <span
                                className={`material-symbols-outlined ${selectedProvider === 'esewa' ? 'text-primary' : 'text-outline-variant'}`}
                                style={selectedProvider === 'esewa' ? { fontVariationSettings: "'FILL' 1" } : {}}
                            >
                                {selectedProvider === 'esewa' ? 'check_circle' : 'circle'}
                            </span>
                        </div>

                        {/* Fonepay */}
                        <div
                            className={`provider-card glass-panel rounded-xl p-4 flex items-center gap-4 border cursor-pointer transition-all ${selectedProvider === 'fonepay' ? 'active-provider' : 'border-white/40'
                                }`}
                            onClick={() => selectProvider('fonepay')}
                        >
                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-2 shadow-sm">
                                <span className="material-symbols-outlined text-red-600 text-3xl">qr_code_2</span>
                            </div>
                            <div className="flex-grow">
                                <p className="font-body-base text-body-base font-bold text-on-surface">Fonepay</p>
                                <p className="text-[12px] text-on-surface-variant">Instant Bank Transfer via QR</p>
                            </div>
                            <span
                                className={`material-symbols-outlined ${selectedProvider === 'fonepay' ? 'text-primary' : 'text-outline-variant'}`}
                                style={selectedProvider === 'fonepay' ? { fontVariationSettings: "'FILL' 1" } : {}}
                            >
                                {selectedProvider === 'fonepay' ? 'check_circle' : 'circle'}
                            </span>
                        </div>

                        {/* Khalti */}
                        <div
                            className={`provider-card glass-panel rounded-xl p-4 flex items-center gap-4 border cursor-pointer transition-all ${selectedProvider === 'khalti' ? 'active-provider' : 'border-white/40'
                                }`}
                            onClick={() => selectProvider('khalti')}
                        >
                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-2 shadow-sm">
                                <span className="material-symbols-outlined text-tertiary text-3xl">wallet</span>
                            </div>
                            <div className="flex-grow">
                                <p className="font-body-base text-body-base font-bold text-on-surface">Khalti</p>
                                <p className="text-[12px] text-on-surface-variant">Secure Digital Wallet</p>
                            </div>
                            <span
                                className={`material-symbols-outlined ${selectedProvider === 'khalti' ? 'text-primary' : 'text-outline-variant'}`}
                                style={selectedProvider === 'khalti' ? { fontVariationSettings: "'FILL' 1" } : {}}
                            >
                                {selectedProvider === 'khalti' ? 'check_circle' : 'circle'}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Error Message */}
                {error && (
                    <section className="mt-4 px-gutter">
                        <div className="glass-panel rounded-xl p-4 bg-error-container/20 border-error/30 border flex items-start gap-3">
                            <span className="material-symbols-outlined text-error text-lg">error</span>
                            <p className="text-sm text-error font-medium">{error}</p>
                        </div>
                    </section>
                )}

                {/* Sandbox Notice */}
                <section className="mt-8 px-gutter">
                    <div className="glass-panel rounded-xl p-6 bg-error-container/10 border-error/20 border">
                        <div className="flex items-start gap-3">
                            <span className="material-symbols-outlined text-error">info</span>
                            <div>
                                <p className="font-body-base text-body-base font-bold text-error mb-1">Testing Mode</p>
                                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                                    This is a <strong className="text-on-surface">Sandbox environment</strong>. No real currency will be debited from your account. Use test credentials provided in the documentation to simulate success or failure scenarios.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Technical Footer */}
                <footer className="mt-auto px-gutter py-8 text-center">
                    <p className="font-label-caps text-label-caps text-outline-variant uppercase tracking-tighter">Powered by eSewa SDK v2.4.1</p>
                    <div className="mt-4 flex justify-center gap-6">
                        <a className="text-[12px] text-on-surface-variant font-medium underline" href="#">API Logs</a>
                        <a className="text-[12px] text-on-surface-variant font-medium underline" href="#">Docs</a>
                        <a className="text-[12px] text-on-surface-variant font-medium underline" href="#">Security</a>
                    </div>
                </footer>
            </main>

            {/* Sticky Action Button */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface/40 backdrop-blur-xl border-t border-white/40 z-50">
                <button
                    onClick={handlePay}
                    disabled={isLoading}
                    className={`w-full bg-primary text-white py-4 rounded-xl font-headline-md-mobile text-headline-md-mobile font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-wait' : ''}`}
                >
                    {isLoading ? (
                        <>
                            <span className="material-symbols-outlined animate-spin">progress_activity</span>
                            <span>Connecting...</span>
                        </>
                    ) : (
                        <>
                            <span>Pay with {selectedProvider === 'esewa' ? 'eSewa' : selectedProvider === 'fonepay' ? 'Fonepay' : 'Khalti'}</span>
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </>
                    )}
                </button>
            </div>
        </>
    );
}