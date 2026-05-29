import { CardElement } from '@stripe/react-stripe-js';

const cardElementOptions = {
    style: {
        base: {
            color: "#32325d",
            fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
            fontSmoothing: "antialiased",
            fontSize: "16px",
            "::placeholder": {
                color: "#aab7c4"
            }
        },
        invalid: {
            color: "#fa755a",
            iconColor: "#fa755a"
        }
    }
};

const StripeCheckoutForm = ({ onCardChange }) => {
    return (
        <div className="p-4 border rounded-lg bg-white">
            <CardElement options={cardElementOptions} onChange={onCardChange} />
        </div>
    );
};

export default StripeCheckoutForm;
