import sqlite3
import json
import os
from datetime import datetime

import tempfile

# Serverless writable database fallback
TEMP_DB = os.path.join(tempfile.gettempdir(), "alphanode.db")
if os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
    DB_PATH = TEMP_DB
else:
    DEFAULT_DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
    try:
        os.makedirs(DEFAULT_DATA_DIR, exist_ok=True)
        DB_PATH = os.path.join(DEFAULT_DATA_DIR, "alphanode.db")
    except Exception:
        DB_PATH = TEMP_DB

def get_db_path():
    if os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
        return TEMP_DB
    try:
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
        return DB_PATH
    except Exception:
        return TEMP_DB

def init_db():
    db_file = get_db_path()
    conn = sqlite3.connect(db_file)

    cursor = conn.cursor()

    # Users Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        google_id TEXT UNIQUE,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        picture TEXT,
        role TEXT DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Bookings & Consultations Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone_or_tg TEXT NOT NULL,
        topic TEXT NOT NULL,
        experience_level TEXT,
        preferred_date TEXT,
        preferred_time TEXT,
        message TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Orders & Indicator Licenses Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_email TEXT NOT NULL,
        indicator_name TEXT NOT NULL,
        plan_type TEXT NOT NULL,
        price REAL NOT NULL,
        tradingview_username TEXT,
        license_key TEXT UNIQUE NOT NULL,
        payment_method TEXT DEFAULT 'Binance Pay / USDT',
        transaction_id TEXT,
        slip_filename TEXT,
        status TEXT DEFAULT 'pending_approval',
        activated_at TIMESTAMP,
        admin_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Safe migration for existing DB
    cursor.execute("PRAGMA table_info(orders)")
    existing_cols = [row[1] for row in cursor.fetchall()]
    if "payment_method" not in existing_cols:
        cursor.execute("ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'Binance Pay / USDT'")
    if "transaction_id" not in existing_cols:
        cursor.execute("ALTER TABLE orders ADD COLUMN transaction_id TEXT")
    if "slip_filename" not in existing_cols:
        cursor.execute("ALTER TABLE orders ADD COLUMN slip_filename TEXT")
    if "activated_at" not in existing_cols:
        cursor.execute("ALTER TABLE orders ADD COLUMN activated_at TIMESTAMP")
    if "admin_notes" not in existing_cols:
        cursor.execute("ALTER TABLE orders ADD COLUMN admin_notes TEXT")

    # Contact Inquiries Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()

def get_db_connection():
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn

