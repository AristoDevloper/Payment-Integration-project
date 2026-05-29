import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

// Function to initiate eSewa payment
export const initiateEsewa = async (amount) => {
    const transaction_uuid = self.crypto.randomUUID();
    const product_code = "EPAYTEST";
    // In a real application, the signature must be generated on the backend
    // to protect the secret key. This is a mock for frontend-only testing.
    // const message = `total_amount=${amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    
    // This is a placeholder for the backend-generated signature
    const signature = "dummy_signature_from_frontend"; 

    const formData = {
        amount: amount,
        failure_url: "http://localhost:5173/",
        product_delivery_charge: "0",
        product_service_charge: "0",
        product_code: product_code,
        signature: signature, // Use the generated signature
        signed_field_names: "total_amount,transaction_uuid,product_code",
        success_url: "http://localhost:5173/success",
        tax_amount: "0",
        total_amount: amount,
        transaction_uuid: transaction_uuid,
    };

    // Create a form and submit it programmatically
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

    for (const key in formData) {
        const hiddenField = document.createElement('input');
        hiddenField.type = 'hidden';
        hiddenField.name = key;
        hiddenField.value = formData[key];
        form.appendChild(hiddenField);
    }

    document.body.appendChild(form);
    form.submit();
};

// Function to initiate Khalti payment
export const initiateKhalti = async (amount) => {
    const response = await axios.post(`${API_URL}/khalti/initiate/`, { amount: amount });
    if (response.data.payment_url) {
        window.location.href = response.data.payment_url;
    } else {
        throw new Error('Khalti payment initiation failed.');
    }
};

// Function to initiate Fonepay payment
export const initiateFonepay = async (amount) => {
    const response = await axios.post(`${API_URL}/fonepay/initiate/`, { amount: amount });
    if (response.data.status === 'SUCCESS' && response.data.fonepay_url) {
        const params = new URLSearchParams(response.data.payload).toString();
        window.location.href = `${response.data.fonepay_url}?${params}`;
    } else {
        throw new Error('Fonepay portal URL not received');
    }
};

// Function to initiate Stripe payment
export const initiateStripe = async (amount) => {
    const response = await axios.post(`${API_URL}/stripe/initiate/`, { amount: amount });
    if (response.data.clientSecret) {
        return response.data;
    } else {
        throw new Error('Stripe payment initiation failed.');
    }
};

/**
 * Fetches all transaction logs from the backend.
 */
export async function fetchTransactionLogs() {
    const res = await axios.get(`${API_URL}/transactions/`);
    return res.data;
}
