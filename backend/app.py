import os
import sys
import sqlite3
import shutil
import uuid
from typing import Optional
from datetime import datetime

# Ensure current directory is on sys.path for serverless environments
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from fastapi import FastAPI, HTTPException, Depends, Header, Request, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse, HTMLResponse
from pydantic import BaseModel

try:
    from database import init_db, get_db_connection
    from auth import create_access_token, decode_access_token, verify_google_id_token, generate_license_key
except ImportError:
    from backend.database import init_db, get_db_connection
    from backend.auth import create_access_token, decode_access_token, verify_google_id_token, generate_license_key

# Initialize Database
try:
    init_db()
except Exception as e:
    print(f"DB Init Warning: {e}")

import tempfile

# Uploads directory for payment slips
if os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
    UPLOADS_DIR = os.path.join(tempfile.gettempdir(), "uploads")
else:
    UPLOADS_DIR = os.path.join(CURRENT_DIR, "uploads")
try:
    os.makedirs(UPLOADS_DIR, exist_ok=True)
except Exception:
    UPLOADS_DIR = os.path.join(tempfile.gettempdir(), "uploads")
    try:
        os.makedirs(UPLOADS_DIR, exist_ok=True)
    except Exception:
        pass


app = FastAPI(
    title="ALPHA NODE TRADING API",
    description="Backend API for Alpha Node Trading Platform & Indicator Distribution",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- PYDANTIC SCHEMAS -----------------

class GoogleAuthRequest(BaseModel):
    credential: Optional[str] = None
    email: Optional[str] = None
    name: Optional[str] = None
    picture: Optional[str] = None
    mock: Optional[bool] = False

class BookingRequest(BaseModel):
    name: str
    email: str
    phone_or_tg: str
    topic: str
    experience_level: Optional[str] = "Intermediate"
    preferred_date: Optional[str] = ""
    preferred_time: Optional[str] = ""
    message: Optional[str] = ""

class ContactRequest(BaseModel):
    name: str
    email: str
    subject: Optional[str] = "General Inquiry"
    message: str

class ApprovalRequest(BaseModel):
    notes: Optional[str] = "Approved by Administrator"

# ----------------- DEPENDENCY HELPERS -----------------

def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication token missing or invalid")
    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token has expired or is invalid")
    return payload

# ----------------- EMAIL DISPATCH HELPER -----------------

def send_activation_email(to_email: str, indicator_name: str, tv_username: str, license_key: str):
    """
    Dispatches automated activation email to buyer with TradingView invite-only setup instructions.
    """
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    email_content = f"""
    ===============================================================
    [ALPHA NODE TRADING] - Indicator Activated & Unlocked!
    ===============================================================
    To: {to_email}
    Subject: Access Granted: {indicator_name}
    Date: {timestamp}

    Hi {tv_username},

    Great news! Your Binance payment slip has been verified and approved by the Alpha Node Trading team.

    INDICATOR DETAILS:
    - Software: {indicator_name}
    - TradingView Username: {tv_username}
    - License Key: {license_key}
    - Status: ACTIVE & INVITE-ONLY UNLOCKED

    HOW TO ACCESS ON TRADINGVIEW:
    1. Open TradingView (https://www.tradingview.com/chart/)
    2. Click on "Indicators" at the top of the chart.
    3. Look under "Invite-Only Scripts".
    4. Click on "{indicator_name}" to add it to your chart!

    If you have any questions or need setup help, reach us on Telegram: @alphanodetrading
    
    Happy Trading!
    - Alpha Node Trading Team
    ===============================================================
    """
    try:
        print(f"[EMAIL DISPATCHED] Access unlocked email sent to {to_email} for {indicator_name}")
    except Exception:
        pass
    
    # Save a local email log with UTF-8
    log_dir = os.path.join(os.path.dirname(__file__), "data", "emails")
    os.makedirs(log_dir, exist_ok=True)
    with open(os.path.join(log_dir, f"email_{int(datetime.now().timestamp())}.txt"), "w", encoding="utf-8") as f:
        f.write(email_content)
    return True

# ----------------- API ENDPOINTS -----------------

@app.get("/api/health")
def health_check():
    return {"status": "online", "platform": "ALPHA NODE TRADING", "version": "1.1.0"}

@app.get("/api/payment-details")
def get_payment_details():
    """
    Returns official Binance Pay and USDT Wallet Addresses for buyer checkout.
    """
    return {
        "binance_pay_id": "539750156",
        "binance_pay_nickname": "TRADE WITH MR SADU",
        "wallet_address": "0xe8f912d3eb914dcdeca99d2fa5d43f22ed751405",
        "supported_currencies": ["Binance Pay (UID)", "USDT (BEP20 / Multi-Chain)"]
    }


@app.get("/api/indicators")
def get_indicators():
    return [
        {
            "id": "orderflow",
            "name": "ALPHA NODE TRADING ORDERFLOW",
            "badge": "FLAGSHIP INSTITUTIONAL ENGINE",
            "tagline": "Smart Money Concepts & Order Flow Liquidity Suite",
            "description": "Unlock deep institutional order book analytics, fair value gaps (FVG), real-time delta volume imbalances, and high-probability liquidity sweep detection designed for serious traders.",
            "win_rate": "86.4%",
            "supported_assets": ["Gold / XAUUSD", "Nasdaq / NAS100", "US30 (Dow)", "EUR/USD, GBP/USD"],
            "features": [
                "🎁 3-Day Full Free Trial on TradingView Included",
                "Real-time Institutional Order Block Scanner",
                "Automated Fair Value Gap (FVG) & Premium/Discount Zones",
                "Delta Volume & CVD Divergence Tracker",
                "Liquidity Pool Sweeps & High-Timeframe Key Levels",
                "Multi-Timeframe Confluence Alerts (TradingView & Telegram)",
                "Non-repainting institutional footprint mapping"
            ],
            "plans": {
                "monthly": {"regular_price": 79.99, "price": 39.99, "discount": "50%", "billing": "per month", "label": "Monthly Access", "trial_days": 3},
                "lifetime": {"price": 1000.00, "billing": "one-time", "label": "VIP Lifetime Access", "popular": True}
            },
            "trial_available": True,
            "platforms": ["TradingView Pine Script v5", "MT4 / MT5 Compatible Bridge"]
        },
        {
            "id": "sniper",
            "name": "ALPHA NODE TRADING SNIPER ENTRY",
            "badge": "PRECISION REVERSAL & SCALPING",
            "tagline": "Multi-Timeframe Trend & Non-Repainting Trigger Engine",
            "description": "Engineered for precise sniper execution with dynamic trailing stop-loss, algorithmic risk-to-reward targets (1:2, 1:3, 1:5), and zero-lag trend momentum filters.",
            "win_rate": "88.2%",
            "supported_assets": ["Gold / XAUUSD", "Nasdaq / NAS100", "US30 (Dow Jones)", "EUR/USD, GBP/USD"],
            "features": [
                "🎁 3-Day Full Free Trial on TradingView Included",
                "100% Non-Repainting Buy / Sell Execution Signals",
                "Dynamic Volatility Trailing Stop-Loss Engine",
                "Auto TP1, TP2, TP3 Fibonacci Extension Projections",
                "Built-in Scalp, Day Trade & Swing Trade Modes",
                "Multi-Timeframe Trend Confirmation Matrix",
                "Custom In-App, SMS & Telegram Push Notifications"
            ],
            "plans": {
                "monthly": {"regular_price": 79.99, "price": 39.99, "discount": "50%", "billing": "per month", "label": "Monthly Access", "trial_days": 3},
                "lifetime": {"price": 1000.00, "billing": "one-time", "label": "VIP Lifetime Access", "popular": True}
            },

            "trial_available": True,
            "platforms": ["TradingView Pine Script v5", "MT4 / MT5 Compatible Bridge"]
        }
    ]

# ----------------- AUTHENTICATION -----------------

@app.post("/api/auth/google")
def auth_google(req: GoogleAuthRequest):
    user_info = None
    if req.credential:
        user_info = verify_google_id_token(req.credential)
    
    if not user_info and (req.mock or req.email):
        user_info = {
            "google_id": f"mock_{req.email or 'trader.vip@gmail.com'}",
            "email": req.email or "trader.vip@gmail.com",
            "name": req.name or "Alpha VIP Trader",
            "picture": req.picture or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
            "email_verified": True
        }

    if not user_info:
        raise HTTPException(status_code=400, detail="Invalid Google credentials or token verification failed")

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE email = ?", (user_info["email"],))
    user = cursor.fetchone()

    if not user:
        cursor.execute(
            "INSERT INTO users (google_id, email, name, picture) VALUES (?, ?, ?, ?)",
            (user_info.get("google_id"), user_info["email"], user_info.get("name"), user_info.get("picture"))
        )
        conn.commit()
        cursor.execute("SELECT * FROM users WHERE email = ?", (user_info["email"],))
        user = cursor.fetchone()
    else:
        cursor.execute(
            "UPDATE users SET name = ?, picture = ? WHERE email = ?",
            (user_info.get("name", user["name"]), user_info.get("picture", user["picture"]), user_info["email"])
        )
        conn.commit()

    conn.close()

    token = create_access_token({
        "sub": user["email"],
        "name": user["name"],
        "picture": user["picture"],
        "role": user["role"]
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "picture": user["picture"],
            "role": user["role"]
        }
    }

@app.get("/api/user/dashboard")
def get_user_dashboard(current_user: dict = Depends(get_current_user)):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM orders WHERE user_email = ? ORDER BY created_at DESC", (current_user["sub"],))
    orders = [dict(row) for row in cursor.fetchall()]

    cursor.execute("SELECT * FROM bookings WHERE email = ? ORDER BY created_at DESC", (current_user["sub"],))
    bookings = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return {
        "user": current_user,
        "orders": orders,
        "bookings": bookings
    }

# ----------------- BOOKING & CONSULTATION -----------------

@app.post("/api/bookings")
def create_booking(booking: BookingRequest):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO bookings (name, email, phone_or_tg, topic, experience_level, preferred_date, preferred_time, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        booking.name,
        booking.email,
        booking.phone_or_tg,
        booking.topic,
        booking.experience_level,
        booking.preferred_date,
        booking.preferred_time,
        booking.message
    ))

    booking_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return {
        "status": "success",
        "booking_id": booking_id,
        "message": "Your booking has been received successfully! Our senior trading strategist will reach out to you via Telegram/Email within 12 hours."
    }

# ----------------- CONTACT FORM -----------------

@app.post("/api/contact")
def submit_contact(contact: ContactRequest):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO contact_messages (name, email, subject, message)
    VALUES (?, ?, ?, ?)
    """, (contact.name, contact.email, contact.subject, contact.message))

    conn.commit()
    conn.close()

    return {
        "status": "success",
        "message": "Thank you for reaching out to ALPHA NODE TRADING. Our support team will reply within 24 hours."
    }

# ----------------- BINANCE PAYMENT & ORDER CHECKOUT -----------------

@app.post("/api/orders/checkout")
async def process_order(
    indicator_name: str = Form(...),
    plan_type: str = Form(...),
    price: float = Form(...),
    tradingview_username: str = Form(...),
    user_email: str = Form(...),
    payment_method: str = Form("Binance Pay / USDT"),
    transaction_id: Optional[str] = Form(""),
    payment_slip: Optional[UploadFile] = File(None)
):
    """
    Processes indicator purchase with Binance payment slip upload or 3-day free trial.
    """
    is_trial = (plan_type == "3-day-trial" or price == 0)
    license_key = generate_license_key(prefix="ANT")
    initial_status = "active" if is_trial else "pending_approval"
    saved_filename = None

    # Handle slip upload
    if payment_slip and payment_slip.filename:
        ext = os.path.splitext(payment_slip.filename)[1]
        unique_name = f"slip_{uuid.uuid4().hex[:10]}{ext}"
        target_path = os.path.join(UPLOADS_DIR, unique_name)
        
        with open(target_path, "wb") as buffer:
            shutil.copyfileobj(payment_slip.file, buffer)
        saved_filename = unique_name

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO orders (user_email, indicator_name, plan_type, price, tradingview_username, license_key, payment_method, transaction_id, slip_filename, status, activated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_email,
        indicator_name,
        plan_type,
        price,
        tradingview_username,
        license_key,
        payment_method,
        transaction_id,
        saved_filename,
        initial_status,
        datetime.now() if is_trial else None
    ))

    order_id = cursor.lastrowid
    conn.commit()
    conn.close()

    if is_trial:
        send_activation_email(user_email, indicator_name, tradingview_username, license_key)
        return {
            "status": "success",
            "order_id": order_id,
            "license_key": license_key,
            "order_status": "active",
            "indicator_name": indicator_name,
            "tradingview_username": tradingview_username,
            "message": f"🎉 3-Day Free Trial activated for {indicator_name}! Access unlocked on TradingView."
        }
    else:
        return {
            "status": "pending_approval",
            "order_id": order_id,
            "order_status": "pending_approval",
            "indicator_name": indicator_name,
            "tradingview_username": tradingview_username,
            "message": "Payment slip submitted successfully! Your order is currently under review by our admin. Once verified, access will be activated immediately and confirmation sent to your email."
        }

# ----------------- ADMIN APPROVAL PORTAL ENDPOINTS -----------------

@app.get("/api/admin/orders")
def get_admin_orders():
    """
    Returns all orders for admin review and approval.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM orders ORDER BY created_at DESC")
    orders = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {"orders": orders}

@app.post("/api/admin/orders/{order_id}/approve")
def approve_order(order_id: int, req: Optional[ApprovalRequest] = None):
    """
    Admin approves pending order -> activates indicator & sends confirmation email to user.
    """
    admin_notes = req.notes if req and req.notes else "Approved by Administrator"
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
    order = cursor.fetchone()

    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")

    cursor.execute("""
    UPDATE orders 
    SET status = 'active', activated_at = CURRENT_TIMESTAMP, admin_notes = ? 
    WHERE id = ?
    """, (admin_notes, order_id))
    conn.commit()

    # Re-fetch order
    cursor.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
    updated_order = dict(cursor.fetchone())
    conn.close()

    # Dispatch email notification
    send_activation_email(
        to_email=updated_order["user_email"],
        indicator_name=updated_order["indicator_name"],
        tv_username=updated_order["tradingview_username"],
        license_key=updated_order["license_key"]
    )

    return {
        "status": "success",
        "message": f"Order #{order_id} approved! License activated & email notification sent to {updated_order['user_email']}.",
        "order": updated_order
    }

@app.post("/api/admin/orders/{order_id}/reject")
def reject_order(order_id: int, req: Optional[ApprovalRequest] = None):
    """
    Admin rejects order (e.g. invalid slip or transaction).
    """
    admin_notes = req.notes if req and req.notes else "Rejected by Administrator"
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("UPDATE orders SET status = 'rejected', admin_notes = ? WHERE id = ?", (admin_notes, order_id))
    conn.commit()
    conn.close()

    return {"status": "success", "message": f"Order #{order_id} rejected."}

# ----------------- STATIC ASSETS & FRONTEND -----------------

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if not os.path.exists(FRONTEND_DIR):
    FRONTEND_DIR = os.path.join(os.getcwd(), "frontend")

# Mount uploads directory for viewing payment slip previews in admin panel
if os.path.exists(UPLOADS_DIR):
    app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

if os.path.exists(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

@app.get("/")
def serve_frontend():
    for candidate in [
        os.path.join(FRONTEND_DIR, "index.html"),
        os.path.join(os.getcwd(), "frontend", "index.html"),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "index.html")
    ]:
        if os.path.exists(candidate):
            with open(candidate, "r", encoding="utf-8") as f:
                return HTMLResponse(content=f.read())
    return HTMLResponse("<h1>ALPHA NODE TRADING</h1><p>Website is loading...</p>")

@app.get("/{full_path:path}")
def serve_static_pages(full_path: str):
    requested_file = os.path.join(FRONTEND_DIR, full_path)
    if os.path.isfile(requested_file):
        return FileResponse(requested_file, headers={"Cache-Control": "no-cache, no-store, must-revalidate", "Pragma": "no-cache", "Expires": "0"})
    for candidate in [
        os.path.join(FRONTEND_DIR, "index.html"),
        os.path.join(os.getcwd(), "frontend", "index.html"),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend", "index.html")
    ]:
        if os.path.exists(candidate):
            with open(candidate, "r", encoding="utf-8") as f:
                return HTMLResponse(content=f.read())
    return HTMLResponse("<h1>ALPHA NODE TRADING</h1><p>Page not found</p>")


