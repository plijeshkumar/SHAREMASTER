from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import json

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
