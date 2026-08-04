/**
 * SharePulse AI - Watchlist Manager (Backend Integration)
 * Handles CRUD operations for watchlists communicating with Flask API.
 */
const WatchlistManager = (function() {
  let watchlists = [];
  let activeWatchlistId = null;

  async function fetchWatchlists() {
    try {
      const res = await fetch("/api/watchlists");
      if (res.ok) {
        watchlists = await res.json();
        if (watchlists.length > 0 && !activeWatchlistId) {
          activeWatchlistId = watchlists[0].id;
        }
      }
    } catch (e) {
      console.error("Failed to fetch watchlists:", e);
    }
  }

  function getWatchlists() {
    return watchlists;
  }

  function getActiveWatchlistId() {
    return activeWatchlistId;
  }

  function setActiveWatchlistId(id) {
    activeWatchlistId = id;
  }

  function getActiveWatchlist() {
    return watchlists.find(w => w.id === activeWatchlistId);
  }

  async function createWatchlist(name, region = "All", symbols = []) {
    try {
      const res = await fetch("/api/watchlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, region, symbols })
      });
      const data = await res.json();
      if (data.success) {
        watchlists.push(data.watchlist);
        activeWatchlistId = data.watchlist.id;
        return data.watchlist;
      }
    } catch (e) {
      console.error("Create watchlist failed:", e);
    }
    return null;
  }

  async function deleteWatchlist(id) {
    try {
      const res = await fetch(`/api/watchlists/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        watchlists = watchlists.filter(w => w.id !== id);
        if (activeWatchlistId === id && watchlists.length > 0) {
          activeWatchlistId = watchlists[0].id;
        }
      } else {
        alert(data.message);
      }
    } catch (e) {
      console.error("Delete watchlist failed:", e);
    }
  }

  async function renameWatchlist(id, name) {
    const wl = watchlists.find(w => w.id === id);
    if (!wl) return;
    try {
      const res = await fetch(`/api/watchlists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.success) {
        wl.name = name;
      }
    } catch (e) {
      console.error("Rename watchlist failed:", e);
    }
  }

  async function addSymbolToWatchlist(id, symbol) {
    const wl = watchlists.find(w => w.id === id);
    if (!wl || wl.symbols.includes(symbol)) return;
    
    wl.symbols.push(symbol);
    try {
      await fetch(`/api/watchlists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbols: wl.symbols })
      });
    } catch (e) {
      console.error("Add symbol failed:", e);
    }
  }

  async function removeSymbolFromWatchlist(id, symbol) {
    const wl = watchlists.find(w => w.id === id);
    if (!wl) return;
    
    wl.symbols = wl.symbols.filter(s => s !== symbol);
    try {
      await fetch(`/api/watchlists/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbols: wl.symbols })
      });
    } catch (e) {
      console.error("Remove symbol failed:", e);
    }
  }

  function isSymbolInWatchlist(id, symbol) {
    const wl = watchlists.find(w => w.id === id);
    return wl ? wl.symbols.includes(symbol) : false;
  }

  function toggleSymbolInWatchlist(id, symbol) {
    if (isSymbolInWatchlist(id, symbol)) {
      removeSymbolFromWatchlist(id, symbol);
    } else {
      addSymbolToWatchlist(id, symbol);
    }
  }

  return {
    fetchWatchlists,
    getWatchlists,
    getActiveWatchlistId,
    setActiveWatchlistId,
    getActiveWatchlist,
    createWatchlist,
    deleteWatchlist,
    renameWatchlist,
    addSymbolToWatchlist,
    removeSymbolFromWatchlist,
    isSymbolInWatchlist,
    toggleSymbolInWatchlist
  };
})();
