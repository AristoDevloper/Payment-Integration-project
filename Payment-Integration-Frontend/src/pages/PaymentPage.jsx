import { useState, useEffect } from 'react';
import { MobilePaymentPage } from './MobilePaymentPage';
import { DesktopPaymentPage } from './DesktopPaymentPage';

function PaymentPage() {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Only renders the relevant layout component in memory/DOM for ultimate performance
    return isMobile ? <MobilePaymentPage /> : <DesktopPaymentPage />;
}

export default PaymentPage;