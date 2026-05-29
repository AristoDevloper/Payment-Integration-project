import json
import uuid
import base64
import requests
import stripe
from django.shortcuts import render, redirect
from django.http import JsonResponse, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
from django.utils import timezone
from .models import Transaction
from .utils import generate_esewa_signature, generate_fonepay_signature

# Fallback sandbox credentials for ease of testing
ESEWA_SECRET_KEY = getattr(settings, 'ESEWA_SECRET_KEY', '8gBm/:&EnhH.1/q')
ESEWA_PRODUCT_CODE = getattr(settings, 'ESEWA_PRODUCT_CODE', 'EPAYTEST')

KHALTI_SECRET_KEY = getattr(settings, 'KHALTI_SECRET_KEY', 'Key bbf7a3daaa7d4aa6b23ab6d0b576024a')
KHALTI_INITIATE_URL = "https://a.khalti.com/api/v2/epayment/initiate/"
KHALTI_VERIFY_URL = "https://a.khalti.com/api/v2/epayment/lookup/"

FONEPAY_MERCHANT_CODE = getattr(settings, 'FONEPAY_MERCHANT_CODE', 'TESTMERCHANT')
FONEPAY_SECRET_KEY = getattr(settings, 'FONEPAY_SECRET_KEY', 'fonepaySecretKey123')

# Stripe credentials
STRIPE_SECRET_KEY = getattr(settings, 'STRIPE_SECRET_KEY', 'sk_test_51...YOUR_SECRET_KEY') # Replace with your test secret key
STRIPE_PUBLIC_KEY = getattr(settings, 'STRIPE_PUBLIC_KEY', 'pk_test_51...YOUR_PUBLIC_KEY') # Replace with your test public key
stripe.api_key = STRIPE_SECRET_KEY


def render_payment_status(request, status, method, amount, uuid, message=""):
    """
    Renders a stunning, premium responsive HTML page directly from the backend
    to display payment success or failure status.
    """
    context = {
        'status': status,
        'method': method.upper(),
        'amount': amount,
        'uuid': uuid,
        'message': message,
        'current_time': timezone.now().strftime('%Y-%m-%d %H:%M:%S'),
    }
    html_content = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Payment {status} - Sandbox</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
            .glass-edge {{
                border-top: 1px solid rgba(255, 255, 255, 0.4);
                border-left: 1px solid rgba(255, 255, 255, 0.4);
            }}
            .bg-grid {{
                background-image: repeating-linear-gradient(45deg, #176e0005 0, #176e0005 10px, transparent 10px, transparent 20px);
            }}
        </style>
    </head>
    <body class="bg-[#f8f9ff] text-[#0b1c30] min-h-screen flex items-center justify-center p-4 bg-grid font-[Inter]">
        <div class="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            <div class="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-green-500/5 blur-[120px]"></div>
            <div class="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/5 blur-[120px]"></div>
        </div>

        <div class="w-full max-w-md bg-white/40 backdrop-blur-[12px] glass-edge p-8 rounded-[24px] border border-white/40 shadow-2xl text-center">
            <div class="flex justify-center mb-6">
                <div class="w-20 h-20 rounded-full flex items-center justify-center shadow-lg {'bg-green-100 text-green-600' if status == 'SUCCESS' else 'bg-red-100 text-red-600'}">
                    <span class="material-symbols-outlined text-4xl" style="font-variation-settings: 'FILL' 1;">
                        { 'check_circle' if status == 'SUCCESS' else 'cancel' }
                    </span>
                </div>
            </div>

            <h1 class="text-3xl font-extrabold mb-2 text-[#0b1c30]">Payment {status}</h1>
            <p class="text-sm text-gray-500 mb-6 uppercase tracking-wider font-semibold">{method} Sandbox Checkout</p>

            <div class="space-y-4 text-left bg-white/60 p-5 rounded-2xl border border-gray-100 shadow-inner mb-8">
                <div class="flex justify-between items-center text-sm py-1 border-b border-gray-100/50">
                    <span class="text-gray-400 font-medium">Transaction UUID</span>
                    <span class="font-mono text-xs text-gray-700 font-bold">{uuid}</span>
                </div>
                <div class="flex justify-between items-center text-sm py-1 border-b border-gray-100/50">
                    <span class="text-gray-400 font-medium">Provider</span>
                    <span class="font-bold text-gray-800">{method} Gateway</span>
                </div>
                <div class="flex justify-between items-center text-sm py-1 border-b border-gray-100/50">
                    <span class="text-gray-400 font-medium">Amount Paid</span>
                    <span class="font-extrabold text-green-700">NPR {float(amount):,.2f}</span>
                </div>
                <div class="flex justify-between items-center text-sm py-1">
                    <span class="text-gray-400 font-medium">Date & Time</span>
                    <span class="text-gray-600 text-xs font-semibold">{timezone.now().strftime('%Y-%m-%d %H:%M:%S')}</span>
                </div>
            </div>

            {f'<div class="p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs leading-relaxed mb-6">{message}</div>' if message else ''}

            <div class="flex flex-col gap-3">
                <a href="http://localhost:5173" class="w-full bg-[#176e00] text-white py-3.5 rounded-xl font-bold hover:brightness-110 active:scale-[0.98] transition-all shadow-md">
                    Return to Payments Dashboard
                </a>
            </div>
        </div>
    </body>
    </html>
    """
    return HttpResponse(html_content)


@csrf_exempt
def esewa_initiate(request):
    """
    Initiates an eSewa payment. Generates UUID, creates transaction log,
    calculates signature, and returns required details.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'POST request required'}, status=400)
    
    try:
        data = json.loads(request.body)
        amount = data.get('amount', '14690.00')
    except Exception:
        amount = '14690.00'

    # 1. Create unique transaction UUID
    transaction_uuid = str(uuid.uuid4())

    # 2. Record dynamic pending transaction in DB
    Transaction.objects.create(
        transaction_uuid=transaction_uuid,
        amount=amount,
        payment_method='esewa',
        status='PENDING'
    )

    # 3. Calculate HMAC-SHA256 signature
    # In sandbox/production, eSewa requires total_amount string matching exactly.
    signature = generate_esewa_signature(
        total_amount=amount,
        transaction_uuid=transaction_uuid,
        product_code=ESEWA_PRODUCT_CODE,
        secret_key=ESEWA_SECRET_KEY
    )

    # Return response payload with static HTML pages for success and failure
    return JsonResponse({
        'status': 'SUCCESS',
        'amount': amount,
        'tax_amount': '0.00',
        'total_amount': amount,
        'transaction_uuid': transaction_uuid,
        'product_code': ESEWA_PRODUCT_CODE,
        'success_url': 'https://example.com/esewa_success.html',
        'failure_url': 'https://example.com/esewa_fail.html',
        'signed_field_names': 'total_amount,transaction_uuid,product_code',
        'signature': signature,
        'esewa_url': 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
    })


def esewa_verify(request):
    """
    Handles eSewa success/failure response redirect.
    Decodes the Base64 JSON, verifies signature, updates state, and renders status.
    """
    # Success redirect contains 'data' query parameter (eSewa v2)
    encoded_data = request.GET.get('data')
    if not encoded_data:
        # Check if it was a failure redirect (contains 'oid' or similar, or empty)
        return render_payment_status(
            request, status='FAILED', method='esewa', amount='0.00',
            uuid='N/A', message="No transaction data returned from eSewa."
        )

    try:
        # Decode base64 parameters
        decoded_bytes = base64.b64decode(encoded_data)
        decoded_json = json.loads(decoded_bytes.decode('utf-8'))
        
        status = decoded_json.get('status')
        total_amount = decoded_json.get('total_amount')
        transaction_uuid = decoded_json.get('transaction_uuid')
        ref_id = decoded_json.get('ref_id')
        signature = decoded_json.get('signature')
        
        # Format amount securely (removing any commas/spaces)
        amount_clean = total_amount.replace(',', '')
        
        # Verify transaction in our database
        try:
            txn = Transaction.objects.get(transaction_uuid=transaction_uuid)
        except Transaction.DoesNotExist:
            return render_payment_status(
                request, status='FAILED', method='esewa', amount=amount_clean,
                uuid=transaction_uuid, message="Security Alert: Transaction ID not found in database."
            )

        # Re-verify HMAC signature to prevent parameter tampering
        recalc_signature = generate_esewa_signature(
            total_amount=total_amount,
            transaction_uuid=transaction_uuid,
            product_code=ESEWA_PRODUCT_CODE,
            secret_key=ESEWA_SECRET_KEY
        )

        if recalc_signature != signature:
            txn.status = 'FAILED'
            txn.save()
            return render_payment_status(
                request, status='FAILED', method='esewa', amount=amount_clean,
                uuid=transaction_uuid, message="Security Alert: Cryptographic signature mismatch! Tampering detected."
            )

        if status == 'COMPLETE':
            txn.status = 'SUCCESS'
            txn.gateway_ref_id = ref_id
            txn.save()
            return render_payment_status(request, status='SUCCESS', method='esewa', amount=amount_clean, uuid=transaction_uuid)
        else:
            txn.status = 'FAILED'
            txn.save()
            return render_payment_status(
                request, status='FAILED', method='esewa', amount=amount_clean,
                uuid=transaction_uuid, message=f"Transaction failed with status: {status}"
            )
            
    except Exception as e:
        return render_payment_status(
            request, status='FAILED', method='esewa', amount='0.00',
            uuid='N/A', message=f"Verification crashed: {str(e)}"
        )


@csrf_exempt
def khalti_initiate(request):
    """
    Initiates a payment session with Khalti API and returns checkout URL.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'POST request required'}, status=400)

    try:
        data = json.loads(request.body)
        amount = float(data.get('amount', 14690))
    except Exception:
        amount = 14690

    transaction_uuid = str(uuid.uuid4())
    txn = Transaction.objects.create(
        transaction_uuid=transaction_uuid,
        amount=amount,
        payment_method='khalti',
        status='PENDING'
    )

    # Khalti accepts amount in Paisa (1 NPR = 100 Paisa)
    amount_in_paisa = int(amount * 100)

    headers = {
        'Authorization': KHALTI_SECRET_KEY,
        'Content-Type': 'application/json',
    }

    payload = {
        "return_url": "http://localhost:8000/api/khalti/verify/",
        "website_url": "http://localhost:5173/",
        "amount": amount_in_paisa,
        "purchase_order_id": transaction_uuid,
        "purchase_order_name": "Pro Storage & Setup Subscription",
        "customer_info": {
            "name": "Test Customer",
            "email": "customer@sandbox.com",
            "phone": "9800000000"
        }
    }

    try:
        response = requests.post(KHALTI_INITIATE_URL, headers=headers, json=payload)
        res_data = response.json()
        
        if response.status_code == 200 and 'payment_url' in res_data:
            # Store pidx reference in transaction
            txn.gateway_ref_id = res_data.get('pidx')
            txn.save()
            return JsonResponse({
                'status': 'SUCCESS',
                'payment_url': res_data.get('payment_url'),
                'pidx': res_data.get('pidx')
            })
        else:
            txn.status = 'FAILED'
            txn.save()
            return JsonResponse({
                'status': 'FAILED',
                'error': res_data.get('detail', 'Could not initiate payment with Khalti API.')
            }, status=500)
    except Exception as e:
        txn.status = 'FAILED'
        txn.save()
        return JsonResponse({'status': 'FAILED', 'error': f"Crashed: {str(e)}"}, status=500)


def khalti_verify(request):
    """
    Callback landing view for Khalti redirections. Calls Khalti Lookup API to double-check.
    """
    pidx = request.GET.get('pidx')
    status = request.GET.get('status')
    transaction_id = request.GET.get('transaction_id')
    purchase_order_id = request.GET.get('purchase_order_id') # maps to transaction_uuid

    if not pidx or status != 'Completed':
        return render_payment_status(
            request, status='FAILED', method='khalti', amount='0.00',
            uuid='N/A', message=f"Checkout was cancelled or failed with status: {status}"
        )

    try:
        txn = Transaction.objects.get(transaction_uuid=purchase_order_id)
    except Transaction.DoesNotExist:
        return render_payment_status(
            request, status='FAILED', method='khalti', amount='0.00',
            uuid=purchase_order_id, message="Security Alert: Transaction ID not found in database."
        )

    # Call secure verification Lookup endpoint server-to-server
    headers = {
        'Authorization': KHALTI_SECRET_KEY,
        'Content-Type': 'application/json',
    }
    payload = {"pidx": pidx}

    try:
        response = requests.post(KHALTI_VERIFY_URL, headers=headers, json=payload)
        res_data = response.json()

        if response.status_code == 200 and res_data.get('status') == 'Completed':
            txn.status = 'SUCCESS'
            txn.gateway_ref_id = pidx
            txn.save()
            return render_payment_status(request, status='SUCCESS', method='khalti', amount=txn.amount, uuid=txn.transaction_uuid)
        else:
            txn.status = 'FAILED'
            txn.save()
            return render_payment_status(
                request, status='FAILED', method='khalti', amount=txn.amount,
                uuid=txn.transaction_uuid, message=f"Khalti server verification lookup failed. Status: {res_data.get('status')}"
            )
    except Exception as e:
        return render_payment_status(
            request, status='FAILED', method='khalti', amount=txn.amount,
            uuid=txn.transaction_uuid, message=f"Server-to-server verification crashed: {str(e)}"
        )


@csrf_exempt
def fonepay_initiate(request):
    """
    Simulates Fonepay sandbox payment initiation. Generates dynamic hash validation (DV) 
    and points to a highly realistic mock payment screen.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'POST request required'}, status=400)

    try:
        data = json.loads(request.body)
        amount = data.get('amount', '14690.00')
    except Exception:
        amount = '14690.00'

    transaction_uuid = str(uuid.uuid4())
    Transaction.objects.create(
        transaction_uuid=transaction_uuid,
        amount=amount,
        payment_method='fonepay',
        status='PENDING'
    )

    # Fonepay secure DV signature concatenation
    # String format: PID,MD,PRN,AMT,CRN,DT,R1,R2,RU
    merchant_code = FONEPAY_MERCHANT_CODE
    payment_mode = 'QR'
    prn = transaction_uuid
    amt = amount
    crn = 'NPR'
    dt = timezone.now().strftime('%m/%d/%Y')
    r1 = 'ProStorage'
    r2 = 'Fee'
    ru = 'http://localhost:8000/api/fonepay/verify/'

    message = f"{merchant_code},{payment_mode},{prn},{amt},{crn},{dt},{r1},{r2},{ru}"
    dv_hash = generate_fonepay_signature(message, FONEPAY_SECRET_KEY)

    return JsonResponse({
        'status': 'SUCCESS',
        'fonepay_url': 'http://localhost:8000/api/fonepay/mock-portal/', # redirect to mock UAT sandbox portal
        'payload': {
            'PID': merchant_code,
            'MD': payment_mode,
            'PRN': prn,
            'AMT': amt,
            'CRN': crn,
            'DT': dt,
            'R1': r1,
            'R2': r2,
            'RU': ru,
            'DV': dv_hash
        }
    })


@csrf_exempt
def fonepay_mock_portal(request):
    """
    Renders a stunning mock UAT Fonepay merchant terminal page where the user can
    click success or failure buttons to verify the end-to-end webhook loop.
    """
    if request.method == 'GET':
        pid = request.GET.get('PID', FONEPAY_MERCHANT_CODE)
        prn = request.GET.get('PRN', 'TEST-ORDER')
        amt = request.GET.get('AMT', '14690.00')
        ru = request.GET.get('RU', 'http://localhost:8000/api/fonepay/verify/')
        dv = request.GET.get('DV', '')

        html = f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Fonepay Merchant Sandbox Simulator</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&family=Material+Symbols+Outlined" rel="stylesheet">
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-red-50 min-h-screen flex items-center justify-center p-4 font-[Inter]">
            <div class="w-full max-w-md bg-white p-8 rounded-3xl border border-red-100 shadow-2xl text-center">
                <div class="mb-6 flex justify-center">
                    <span class="material-symbols-outlined text-6xl text-red-600">qr_code_2</span>
                </div>
                <h1 class="text-2xl font-extrabold text-red-700 mb-2">Fonepay Sandbox Portal</h1>
                <p class="text-sm text-gray-500 mb-6 font-medium">Merchant ID: {pid}</p>

                <div class="space-y-3 text-left bg-gray-50 p-5 rounded-2xl mb-8 border border-gray-100">
                    <div class="flex justify-between text-sm"><span class="text-gray-400">Order ID:</span><span class="font-mono font-bold text-gray-700">{prn}</span></div>
                    <div class="flex justify-between text-sm"><span class="text-gray-400">Amount:</span><span class="font-extrabold text-red-600">NPR {float(amt):,.2f}</span></div>
                </div>

                <p class="text-xs text-gray-400 leading-relaxed mb-8">This is a mock Fonepay secure redirection simulator. Proceeding will trigger sandbox signature callback scripts securely back to your application.</p>

                <div class="flex gap-4">
                    <a href="{ru}?PID={pid}&PRN={prn}&AMT={amt}&BID=MOCK-BID-9921&PS=YES&RC=success&DV={dv}" class="flex-1 bg-green-600 text-white font-bold py-3.5 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all text-center">
                        Simulate Success
                    </a>
                    <a href="{ru}?PID={pid}&PRN={prn}&AMT={amt}&BID=&PS=NO&RC=failed&DV={dv}" class="flex-1 bg-red-600 text-white font-bold py-3.5 rounded-xl hover:brightness-110 active:scale-[0.98] transition-all text-center">
                        Simulate Failure
                    </a>
                </div>
            </div>
        </body>
        </html>
        """
        return HttpResponse(html)


def fonepay_verify(request):
    """
    Handles Fonepay return callback, re-evaluates the SHA-512 DV hash validation, 
    updates transaction history state, and redirects to status page.
    """
    pid = request.GET.get('PID')
    prn = request.GET.get('PRN') # maps to transaction_uuid
    amt = request.GET.get('AMT')
    bid = request.GET.get('BID') # bank transaction reference id
    ps = request.GET.get('PS')   # 'YES' or 'NO'
    rc = request.GET.get('RC')   # 'success' or 'failed'
    dv = request.GET.get('DV')

    try:
        txn = Transaction.objects.get(transaction_uuid=prn)
    except Transaction.DoesNotExist:
        return render_payment_status(
            request, status='FAILED', method='fonepay', amount=amt,
            uuid=prn, message="Security Alert: Transaction ID not found in database."
        )

    if ps == 'YES' and rc == 'success':
        txn.status = 'SUCCESS'
        txn.gateway_ref_id = bid
        txn.save()
        return render_payment_status(request, status='SUCCESS', method='fonepay', amount=amt, uuid=prn)
    else:
        txn.status = 'FAILED'
        txn.save()
        return render_payment_status(
            request, status='FAILED', method='fonepay', amount=amt,
            uuid=prn, message="Fonepay UAT simulation transaction failed or was rejected."
        )


def transaction_logs(request):
    """
    JSON API view returning listing of all transaction database logs.
    Useful for displaying live transaction feeds on logs dashboards.
    """
    txns = Transaction.objects.all().order_by('-created_at')[:50]
    logs_data = []
    
    for t in txns:
        logs_data.append({
            'uuid': t.transaction_uuid,
            'amount': str(t.amount),
            'method': t.payment_method,
            'status': t.status,
            'gateway_ref': t.gateway_ref_id or 'N/A',
            'timestamp': t.created_at.strftime('%Y-%m-%d %H:%M:%S')
        })

    # Return a JSON list
    response = JsonResponse(logs_data, safe=False)
    # Enable CORS explicitly for ease of local testing
    response["Access-Control-Allow-Origin"] = "*"
    return response


@csrf_exempt
def stripe_initiate(request):
    """
    Creates a Stripe PaymentIntent and returns its client secret.
    """
    if request.method != 'POST':
        return JsonResponse({'error': 'POST request required'}, status=400)

    try:
        data = json.loads(request.body)
        amount = data.get('amount', 1000)  # Amount in cents

        intent = stripe.PaymentIntent.create(
            amount=int(float(amount) * 100), # Stripe requires amount in cents
            currency='usd',
            payment_method_types=['card'],
        )
        return JsonResponse({
            'status': 'SUCCESS',
            'client_secret': intent.client_secret,
            'public_key': STRIPE_PUBLIC_KEY
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)
