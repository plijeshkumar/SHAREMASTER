from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import json
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(64), unique=True, index=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    
    watchlists = db.relationship('Watchlist', backref='user', lazy='dynamic')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password, method='pbkdf2:sha256')

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class Watchlist(db.Model):
    __tablename__ = 'watchlists'
    id = db.Column(db.String(64), primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(128), nullable=False)
    region = db.Column(db.String(64), default='All')
    is_default = db.Column(db.Boolean, default=False)
    symbols_json = db.Column(db.Text, default='[]')  # Store symbols as JSON string

    def get_symbols(self):
        try:
            return json.loads(self.symbols_json)
        except:
            return []

    def set_symbols(self, symbols_list):
        self.symbols_json = json.dumps(symbols_list)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'region': self.region,
            'isDefault': self.is_default,
            'symbols': self.get_symbols()
        }


class TradePlan(db.Model):
    """Per-user, per-share price plan: what I bought at, where I'll sell, where I'll buy again."""
    __tablename__ = 'trade_plans'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    symbol = db.Column(db.String(32), nullable=False)
    buy_price = db.Column(db.Float, nullable=True)        # Price I purchased at (avg)
    quantity = db.Column(db.Float, nullable=True)         # Shares held (optional)
    sell_price = db.Column(db.Float, nullable=True)       # Target sell price
    next_buy_price = db.Column(db.Float, nullable=True)   # Next target purchase price
    stop_loss = db.Column(db.Float, nullable=True)        # Exit price to cap losses
    notes = db.Column(db.Text, nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (db.UniqueConstraint('user_id', 'symbol', name='uq_tradeplan_user_symbol'),)

    def to_dict(self):
        return {
            'symbol': self.symbol,
            'buyPrice': self.buy_price,
            'quantity': self.quantity,
            'sellPrice': self.sell_price,
            'nextBuyPrice': self.next_buy_price,
            'stopLoss': self.stop_loss,
            'notes': self.notes or '',
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None,
        }


class TradeEntry(db.Model):
    """One past purchase or sale of a share, entered by the user (trade history)."""
    __tablename__ = 'trade_entries'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    symbol = db.Column(db.String(32), nullable=False, index=True)
    side = db.Column(db.String(4), nullable=False)        # 'buy' or 'sell'
    trade_date = db.Column(db.Date, nullable=False)
    price = db.Column(db.Float, nullable=False)           # Price per share
    quantity = db.Column(db.Float, nullable=False)
    notes = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'side': self.side,
            'date': self.trade_date.isoformat(),
            'price': self.price,
            'quantity': self.quantity,
            'notes': self.notes or '',
        }
