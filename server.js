/**
 * ENAFRI Solar – server.js
 * Node.js + Express backend that connects the frontend to PostgreSQL.
 *
 * Setup:
 *   npm install express pg bcryptjs cors dotenv
 *   node server.js
 *
 */

require('dotenv').config();
const express  = require('express');
const { Pool } = require('pg');
const bcrypt   = require('bcryptjs');
const cors     = require('cors');
const path     = require('path');

const app = express();


// ── Middleware ──
app.use(cors());
app.use(express.json());

// Serve the frontend files from the same folder as server.js
app.use(express.static(__dirname));

// ── PostgreSQL connection pool ──
const pool = new Pool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME     || 'solar_sizing',
    user:     process.env.DB_USER     || 'postgres',
    password: process.env.DB_PASSWORD || '',
});

pool.connect()
    .then(() => console.log('✅ Connected to PostgreSQL database'))
    .catch(err => console.error('❌ Database connection error:', err.message));

// ──────────────────────────────────────────────────────────────
//  POST /api/register
//  Body: { full_name, email, password, phone }
//  Creates a new user in the public.users table
// ──────────────────────────────────────────────────────────────
app.post('/api/register', async (req, res) => {
    const { full_name, email, password, phone } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'Full name, email, and password are required.' });
    }

    try {
        // Check if email already exists
        const existing = await pool.query(
            'SELECT user_id FROM public.users WHERE email = $1',
            [email]
        );
        if (existing.rows.length > 0) {
            return res.status(409).json({ message: 'An account with that email already exists.' });
        }

        // Hash the password before storing
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO public.users (full_name, email, phone, role, password)
             VALUES ($1, $2, $3, 'customer', $4)
             RETURNING user_id, full_name, email, phone, role`,
            [full_name, email, phone || null, hashedPassword]
        );

        const user = result.rows[0];
        res.status(201).json({
            message: 'Account created successfully.',
            user: { id: user.user_id, name: user.full_name, email: user.email, role: user.role }
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
});

// ──────────────────────────────────────────────────────────────
//  POST /api/login
//  Body: { email, password }
//  Returns the user object on success
// ──────────────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }

    try {
        const result = await pool.query(
            'SELECT user_id, full_name, email, phone, role, password FROM public.users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const dbUser = result.rows[0];
        const passwordMatch = await bcrypt.compare(password, dbUser.password);

        if (!passwordMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        res.json({
            message: 'Login successful.',
            user: { id: dbUser.user_id, name: dbUser.full_name, email: dbUser.email, role: dbUser.role }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error. Please try again.' });
    }
});

// ──────────────────────────────────────────────────────────────
//  POST /api/save-calculation
//  Body: { user_id, monthlyBill, roofArea, sunlightHours,
//          recommended_watts, battery_capacity,
//          inverter_sizewatts, number_ofpanels }
// ──────────────────────────────────────────────────────────────
app.post('/api/save-calculation', async (req, res) => {
    const {
        user_id, monthlyBill, roofArea, sunlightHours,
        recommended_watts, battery_capacity,
        inverter_sizewatts, number_ofpanels
    } = req.body;

    if (!user_id) {
        return res.status(401).json({ message: 'Not authenticated.' });
    }

    try {
        await pool.query(
            `INSERT INTO public.solar_calculation
             (user_id, monthlybill, roof_area, sun_hours,
              recommended_watts, battery_capacity, inverter_sizewatts, number_ofpanels)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [user_id, monthlyBill, roofArea, sunlightHours,
             recommended_watts, battery_capacity, inverter_sizewatts, number_ofpanels]
        );
        res.json({ message: 'Calculation saved.' });
    } catch (err) {
        console.error('Save calculation error:', err);
        res.status(500).json({ message: 'Could not save calculation.' });
    }
});

// ──────────────────────────────────────────────────────────────
//  POST /api/contact
//  Body: { name, email, message }
//  Logs the contact message (extend to send email if needed)
// ──────────────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ message: 'All fields are required.' });
    }
    // Log it — you can extend this to save to a DB table or send an email via Nodemailer
    console.log(`📩 Contact form — Name: ${name} | Email: ${email} | Message: ${message}`);
    res.json({ message: 'Message received. We will get back to you within 24 hours.' });
});

//  ORDERS
 
app.get('/api/orders/:user_id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM public.orders WHERE user_id = $1 ORDER BY created_at DESC',
            [req.params.user_id]);
        res.json(result.rows);
    } catch (err) {
        console.error('Orders fetch error:', err);
        res.status(500).json({ message: 'Could not fetch orders.' });
    }
});
 
 

//  M-PESA / DARAJA  (using your .env credentials)
 
async function getDarajaToken() {
    const auth = Buffer.from(
        `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString('base64');
 
    const response = await fetch(
        'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
        { headers: { Authorization: `Basic ${auth}` } }
    );
    const data = await response.json();
    return data.access_token;
}
 
// STK Push — sends payment prompt to customer's phone
app.post('/api/mpesa/stk-push', async (req, res) => {
    const {
        phone, amount, user_id,
        recommended_watts, battery_capacity,
        inverter_sizewatts, number_ofpanels
    } = req.body;
 
    try {
        const token     = await getDarajaToken();
        const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
        const password  = Buffer.from(
            `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
        ).toString('base64');
 
        const stkBody = {
            BusinessShortCode: process.env.MPESA_SHORTCODE,
            Password:          password,
            Timestamp:         timestamp,
            TransactionType:   'CustomerPayBillOnline',
            Amount:            amount,
            PartyA:            phone.replace(/^0/, '254'),
            PartyB:            process.env.MPESA_SHORTCODE,
            PhoneNumber:       phone.replace(/^0/, '254'),
            CallBackURL:       `${process.env.APP_URL}/api/mpesa/callback`,
            AccountReference:  `ENAFRI-${user_id}`,
            TransactionDesc:   'Solar System Deposit',
        };
 
        const stkRes  = await fetch(
            'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
            {
                method:  'POST',
                headers: {
                    Authorization:  `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(stkBody),
            }
        );
        const stkData = await stkRes.json();
 
        // If Safaricom accepted the request, create a pending order immediately
        // so the customer can see it in My Orders straight away
        if (stkData.ResponseCode === '0') {
            await pool.query(
                `INSERT INTO public.orders
                 (user_id, phone, amount, status, checkout_request_id,
                  recommended_watts, battery_capacity, inverter_sizewatts, number_ofpanels)
                 VALUES ($1,$2,$3,'pending',$4,$5,$6,$7,$8)`,
                [
                    user_id,
                    phone.replace(/^0/, '254'),
                    amount,
                    stkData.CheckoutRequestID,
                    recommended_watts  || null,
                    battery_capacity   || null,
                    inverter_sizewatts || null,
                    number_ofpanels    || null,
                ]
            );
        }
 
        res.json({ success: stkData.ResponseCode === '0', ...stkData });
 
    } catch (err) {
        console.error('STK Push error:', err);
        res.status(500).json({ success: false, message: 'Payment request failed. Try again.' });
    }
});
 
// Callback — Safaricom calls this URL after the customer pays or cancels
app.post('/api/mpesa/callback', async (req, res) => {
    try {
        const callback = req.body.Body.stkCallback;
 
        if (callback.ResultCode === 0) {
            // Payment confirmed — update order status and store M-Pesa ref
            const items    = callback.CallbackMetadata.Item;
            const mpesaRef = items.find(i => i.Name === 'MpesaReceiptNumber').Value;
 
            await pool.query(
                `UPDATE public.orders
                 SET status = 'processing', mpesa_ref = $1
                 WHERE checkout_request_id = $2`,
                [mpesaRef, callback.CheckoutRequestID]
            );
        } else {
            // Payment cancelled or failed
            await pool.query(
                `UPDATE public.orders SET status = 'canceled'
                 WHERE checkout_request_id = $1`,
                [callback.CheckoutRequestID]
            );
        }
    } catch (err) {
        console.error('Callback error:', err);
    }
 
    // Always respond 200 to Safaricom
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
});
 
 

//  FALLBACK — serves index.html for any non-API route
//  IMPORTANT: this MUST stay at the very bottom

app.use((req, res) => {
    res.status(200)
       .set('Cache-Control', 'public, max-age=3600')
       .sendFile(path.join(__dirname, 'index.html'));
});
 
 
// Start server 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 ENAFRI server running at http://localhost:${PORT}`);
});

 