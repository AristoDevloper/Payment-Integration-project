# Full-Stack Payment Integration Sandbox

This project is a full-stack application designed to simulate a real-world payment processing environment. It features a Django backend that provides a RESTful API for multiple payment gateways and a modern React frontend for the user interface. It's configured to work in a sandbox mode, allowing for safe testing of payment flows without using real funds.

## Features

- **Multiple Payment Gateways:** Integrates several popular payment providers:
  - eSewa
  - Khalti
  - Fonepay
  - Stripe (for Debit/Credit Cards)
- **Backend API:** A robust API built with Django and Django REST Framework to handle payment initiation and logging.
- **React Frontend:** A responsive and interactive user interface built with React and Vite, styled with Tailwind CSS.
- **Sandbox Environment:** Clearly delineated sandbox mode for safe testing of all payment flows.
- **CORS Enabled:** Pre-configured to allow communication between the frontend and backend servers.

## Tech Stack

### Backend (`Payment_Integration_Backend/`)

- **Framework:** Django
- **API:** Django REST Framework
- **Dependencies:**
  - `django-cors-headers`: For handling Cross-Origin Resource Sharing (CORS).
  - `requests`: For communicating with external payment gateway APIs.
  - `stripe`: For Stripe payment integration.

### Frontend (`Payment-Integration-Frontend/`)

- **Framework:** React
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Dependencies:**
  - `@stripe/react-stripe-js` & `@stripe/stripe-js`: For secure Stripe integration on the client-side.
  - `react-router-dom`: For client-side routing.

## Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing purposes.

### Prerequisites

- Python (3.8+ recommended)
- Node.js (v18+ recommended) and npm
- Git

### Installation & Setup

1.  **Clone the repository:**

    ```bash
    git clone <your-repository-url>
    cd Payment-Integration-project
    ```

2.  **Backend Setup:**
    - Navigate to the backend directory:
      ```bash
      cd Payment_Integration_Backend
      ```
    - Create a virtual environment and activate it:

      ```bash
      # For Windows
      python -m venv venv
      .\venv\Scripts\activate

      # For macOS/Linux
      python3 -m venv venv
      source venv/bin/activate
      ```

    - Install the required Python packages:
      ```bash
      pip install -r requirements.txt
      ```
    - **Important:** You will also need to install the `stripe` package for the Stripe integration to work:
      ```bash
      pip install stripe
      ```
    - Apply the database migrations:
      ```bash
      python manage.py migrate
      ```

3.  **Frontend Setup:**
    - In a new terminal, navigate to the frontend directory:
      ```bash
      cd Payment-Integration-Frontend
      ```
    - Install the required npm packages:
      ```bash
      npm install
      ```

### Configuration

Before running the application, you need to configure your API keys for the payment gateways.

- **Backend:**
  - Open `Payment_Integration_Backend/PaymentApp/views.py`.
  - Locate the `stripe.api_key` variable and replace `"your_secret_key_here"` with your actual Stripe Secret Key.
- **Frontend:**
  - Open `Payment-Integration-Frontend/src/main.jsx`.
  - Replace `"your_stripe_public_key_here"` with your actual Stripe Publishable Key.
 
    ## Security & Sandbox Disclaimer

⚠️ **Important Notice**

This project is intended solely for **sandbox/testing purposes**. Any API keys, merchant codes, or credentials referenced in the source code or documentation are expected to be **sandbox/test credentials only** and will **not work in production environments**.

### Production Best Practices

When deploying a real application:

* **Never hardcode API keys, secrets, or credentials directly in your source code.**
* Store sensitive information in environment variables using a `.env` file.
* Access those values through your application's configuration settings.
* Add `.env` to your `.gitignore` file to prevent accidental exposure of secrets.
* Never commit or push production API keys, secret keys, database credentials, or other sensitive configuration files to Git repositories.

### Example

Instead of:

```python
stripe.api_key = "sk_live_xxxxxxxxxxxxx"
```

Use:

```python
import os

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
```

And in your `.env` file:

```env
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
```

### Additional Recommendations

* Rotate compromised credentials immediately.
* Use separate credentials for development, staging, and production environments.
* Restrict API key permissions whenever possible.
* Review payment gateway documentation for security requirements before deploying to production.

This repository is provided as a learning and testing project. It is the developer's responsibility to implement proper security practices before using any payment gateway integration in a production environment.


## Usage

To run the application, you need to start both the backend and frontend development servers.

1.  **Start the Backend Server:**
    - In the terminal for the backend (with the virtual environment activated), run:
      ```bash
      python manage.py runserver
      ```
    - The Django server will start, typically on `http://127.0.0.1:8000`.

2.  **Start the Frontend Server:**
    - In the terminal for the frontend, run:
      ```bash
      npm run dev
      ```
    - The Vite development server will start, typically on `http://localhost:5173`.

3.  **Access the Application:**
    - Open your web browser and navigate to `http://localhost:5173` to use the application.
