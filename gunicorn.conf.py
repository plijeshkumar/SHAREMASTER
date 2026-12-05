# Loaded automatically by gunicorn when started from the project folder (e.g. on Render).
# The AI market outlook can take up to ~60s for a large watchlist, and the first news
# load fetches price history for every share, so allow longer than the 30s default.
timeout = 120
