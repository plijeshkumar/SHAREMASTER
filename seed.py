from app import app, db
from models import User, Watchlist
import uuid

def seed_db():
    with app.app_context():
        # Create all tables
        db.create_all()

        # Check if admin user already exists
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            print("Creating default admin user...")
            admin = User(username='admin')
            admin.set_password('admin')
            db.session.add(admin)
            db.session.commit()
            print("Admin user created successfully!")

            # Create default watchlists for the admin
            print("Creating default watchlists...")
            w1 = Watchlist(
                id="default_main_" + str(uuid.uuid4())[:8],
                user_id=admin.id,
                name="🚀 Main Growth Watchlist",
                region="All",
                is_default=True
            )
            w1.set_symbols(["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "AAPL", "NVDA", "TSLA"])

            w2 = Watchlist(
                id="default_india_" + str(uuid.uuid4())[:8],
                user_id=admin.id,
                name="🇮🇳 India Nifty Bluechips",
                region="India",
                is_default=False
            )
            w2.set_symbols(["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "TATAMOTORS.NS", "INFY.NS"])

            w3 = Watchlist(
                id="default_global_" + str(uuid.uuid4())[:8],
                user_id=admin.id,
                name="🌐 Global Tech & AI Giants",
                region="Global",
                is_default=False
            )
            w3.set_symbols(["NVDA", "AAPL", "TSLA", "MSFT", "AMZN"])

            db.session.add_all([w1, w2, w3])
            db.session.commit()
            print("Default watchlists created.")
        else:
            print("Admin user already exists. Skipping seed.")

if __name__ == '__main__':
    seed_db()
