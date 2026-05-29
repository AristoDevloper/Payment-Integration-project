import hmac
import hashlib
import base64

def generate_esewa_signature(total_amount, transaction_uuid, product_code, secret_key):
    """
    Generates Base64 encoded HMAC-SHA256 signature for eSewa epay v2.
    Format: total_amount=X,transaction_uuid=Y,product_code=Z
    """
    # Create the concatenated string exactly as required by eSewa
    message = f"total_amount={total_amount},transaction_uuid={transaction_uuid},product_code={product_code}"
    
    # Generate HMAC-SHA256 digest
    secret_key_bytes = secret_key.encode('utf-8')
    message_bytes = message.encode('utf-8')
    
    hmac_hash = hmac.new(
        secret_key_bytes, 
        message_bytes, 
        hashlib.sha256
    ).digest()
    
    # Base64 encode and decode to string
    return base64.b64encode(hmac_hash).decode('utf-8')


def generate_fonepay_signature(message, secret_key):
    """
    Generates HMAC-SHA512 hash in Hex format for Fonepay DV validation.
    """
    secret_key_bytes = secret_key.encode('utf-8')
    message_bytes = message.encode('utf-8')
    
    return hmac.new(
        secret_key_bytes,
        message_bytes,
        hashlib.sha512
    ).hexdigest()
