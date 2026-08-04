import os
from flask import Flask, request, jsonify, session, send_from_directory, send_file
from werkzeug.security import check_password_hash
from flask_session import Session
import yfinance as yf
import uuid

from models import db, User, Watchlist

app = Flask(__name__, static_folder='.', static_url_path='')

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'sharepulse-super-secret-key')

# Handle Render's postgres:// -> postgresql:// dialect issue
db_url = os.environ.get('DATABASE_URL', 'sqlite:///sharepulse.db')
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = db_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Session configuration for simple filesystem sessions
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

db.init_app(app)

# -------------------------------------------------------------------
# Static File Routes
# -------------------------------------------------------------------
@app.route('/')
def index():
    return send_file('index.html')

@app.route('/css/<path:path>')
def send_css(path):
    return send_from_directory('css', path)

@app.route('/js/<path:path>')
def send_js(path):
    return send_from_directory('js', path)

# -------------------------------------------------------------------
# Authentication Routes
# -------------------------------------------------------------------
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()
    if user and user.check_password(password):
        session['user_id'] = user.id
        return jsonify({'success': True, 'message': 'Login successful'})
    return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'success': True, 'message': 'Logout successful'})

@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    if 'user_id' in session:
        user = User.query.get(session['user_id'])
        if user:
            return jsonify({'authenticated': True, 'username': user.username})
    return jsonify({'authenticated': False})

# -------------------------------------------------------------------
# Helper: Require Authentication
# -------------------------------------------------------------------
def login_required(f):
    def wrapper(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    wrapper.__name__ = f.__name__
    return wrapper

# -------------------------------------------------------------------
# Watchlists API
# -------------------------------------------------------------------
@app.route('/api/watchlists', methods=['GET'])
@login_required
def get_watchlists():
    user_id = session['user_id']
    watchlists = Watchlist.query.filter_by(user_id=user_id).all()
    return jsonify([w.to_dict() for w in watchlists])

@app.route('/api/watchlists', methods=['POST'])
@login_required
def create_watchlist():
    user_id = session['user_id']
    data = request.json
    
    new_id = "wl_" + str(uuid.uuid4())[:8]
    new_wl = Watchlist(
        id=new_id,
        user_id=user_id,
        name=data.get('name', 'New Watchlist'),
        region=data.get('region', 'All'),
        is_default=False
    )
    new_wl.set_symbols(data.get('symbols', []))
    
    db.session.add(new_wl)
    db.session.commit()
    
    return jsonify({'success': True, 'watchlist': new_wl.to_dict()})

@app.route('/api/watchlists/<watchlist_id>', methods=['PUT'])
@login_required
def update_watchlist(watchlist_id):
    user_id = session['user_id']
    wl = Watchlist.query.filter_by(id=watchlist_id, user_id=user_id).first()
    if not wl:
        return jsonify({'success': False, 'message': 'Watchlist not found'}), 404
        
    data = request.json
    if 'name' in data:
        wl.name = data['name']
    if 'symbols' in data:
        wl.set_symbols(data['symbols'])
        
    db.session.commit()
    return jsonify({'success': True, 'watchlist': wl.to_dict()})

@app.route('/api/watchlists/<watchlist_id>', methods=['DELETE'])
@login_required
def delete_watchlist(watchlist_id):
    user_id = session['user_id']
    wl = Watchlist.query.filter_by(id=watchlist_id, user_id=user_id).first()
    if not wl:
        return jsonify({'success': False, 'message': 'Watchlist not found'}), 404
        
    if wl.is_default:
        return jsonify({'success': False, 'message': 'Cannot delete default watchlist'}), 400
        
    db.session.delete(wl)
    db.session.commit()
    return jsonify({'success': True})

# -------------------------------------------------------------------
# Stock Data Proxy via yfinance
# -------------------------------------------------------------------
@app.route('/api/stock/<symbol>', methods=['GET'])
@login_required
def get_stock_data(symbol):
    try:
        ticker = yf.Ticker(symbol)
        
        # Get historical data for the last month to calculate change & trend
        hist = ticker.history(period="1mo")
        if hist.empty:
            return jsonify({'success': False, 'message': 'No data found for symbol'})
            
        info = ticker.info
        
        current_price = info.get('currentPrice') or hist['Close'].iloc[-1]
        previous_close = info.get('previousClose') or (hist['Close'].iloc[-2] if len(hist) > 1 else current_price)
        
        change = current_price - previous_close
        change_percent = (change / previous_close) * 100 if previous_close else 0
        
        # Build the payload to match what frontend expects
        stock_data = {
            'symbol': symbol,
            'name': info.get('shortName', symbol),
            'region': "India 🇮🇳" if symbol.endswith(".NS") or symbol.endswith(".BO") else "Global 🌐",
            'exchange': info.get('exchange', 'Unknown'),
            'sector': info.get('sector', 'Diversified'),
            'price': round(current_price, 2),
            'change': round(change, 2),
            'changePercent': round(change_percent, 2),
            'marketCap': info.get('marketCap', 'N/A'),
            'pe': round(info.get('trailingPE', 0), 2) if info.get('trailingPE') else 'N/A',
            'high52': info.get('fiftyTwoWeekHigh', round(current_price * 1.1, 2)),
            'low52': info.get('fiftyTwoWeekLow', round(current_price * 0.9, 2)),
            'divYield': f"{round(info.get('dividendYield', 0) * 100, 2)}%" if info.get('dividendYield') else "0.00%",
            'beta': round(info.get('beta', 1.0), 2) if info.get('beta') else 1.0,
        }
        
        return jsonify({'success': True, 'data': stock_data})
    except Exception as e:
        print(f"Error fetching data for {symbol}: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/log_error', methods=['POST'])
def log_error():
    data = request.json
    print(f"FRONTEND ERROR: {data}", flush=True)
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
