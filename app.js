const API_BASE = 'http://localhost:5000/api';

// Cache DOM Nodes
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchResultsContainer = document.getElementById('search-results');
const catalogListContainer = document.getElementById('catalog-list');

// Initialize Dashboard State
document.addEventListener('DOMContentLoaded', () => {
  fetchCatalog();
});

// --- API ACTIONS ---

// 1. Live Spotify Query
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  searchResultsContainer.innerHTML = `<div class="col-span-full text-center py-12 text-sm text-slate-400 font-mono">Searching live streams...</div>`;

  try {
    const res = await fetch(`${API_BASE}/albums/search?query=${encodeURIComponent(query)}`);
    const data = await res.json();
    renderSearchResults(data.results || []);
  } catch (err) {
    console.error('Frontend Fetch Error:', err);
    searchResultsContainer.innerHTML = `<div class="col-span-full text-center py-12 text-red-400 text-sm font-mono">Failed to handle search requests. Check console.</div>`;
  }
});

// 2. Commit Record to MongoDB Collection
async function saveToCatalog(albumData) {
  try {
    const res = await fetch(`${API_BASE}/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(albumData)
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.error || 'Failed to save album');
      return;
    }

    fetchCatalog(); // Re-index right side on clean save state
  } catch (err) {
    console.error('Error writing schema data:', err);
  }
}

// 3. Fetch Stored Database Catalog
async function fetchCatalog() {
  try {
    const res = await fetch(`${API_BASE}/favorites`);
    const catalog = await res.json();
    renderCatalog(catalog);
  } catch (err) {
    console.error('Database connection interface error:', err);
    catalogListContainer.innerHTML = `<p class="text-xs font-mono text-red-400">Database offline.</p>`;
  }
}

// 4. Delete Record from MongoDB
async function deleteFromCatalog(dbId) {
  try {
    await fetch(`${API_BASE}/favorites/${dbId}`, { method: 'DELETE' });
    fetchCatalog(); // Reactive refresh
  } catch (err) {
    console.error('Deletion failure:', err);
  }
}

// --- RENDER PATTERNS ---

function renderSearchResults(albums) {
  if (albums.length === 0) {
    searchResultsContainer.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500 text-sm font-mono">No matching records indexed.</div>`;
    return;
  }

  searchResultsContainer.innerHTML = albums.map(album => `
    <div class="bg-slate-800 border border-slate-700/50 rounded-xl p-4 flex gap-4 items-center hover:border-slate-600 transition-all group">
      <img src="${album.imageUrl || 'https://via.placeholder.com/150'}" alt="${album.name}" class="w-16 h-16 object-cover rounded-lg bg-slate-900 shadow">
      <div class="flex-1 min-w-0">
        <h4 class="text-sm font-semibold text-white truncate">${album.name}</h4>
        <p class="text-xs text-slate-400 truncate mt-0.5">${album.artist}</p>
        <span class="inline-block text-[10px] font-mono text-slate-500 mt-2">${album.releaseDate.split('-')[0]}</span>
      </div>
      <button onclick='saveToCatalog(${JSON.stringify(album).replace(/'/g, "&apos;")})' 
        class="bg-slate-900 group-hover:bg-emerald-500 group-hover:text-slate-950 text-emerald-400 border border-slate-700 group-hover:border-transparent text-xs px-3 py-2 rounded-lg font-medium transition-all">
        + Vault
      </button>
    </div>
  `).join('');
}

function renderCatalog(catalog) {
  if (catalog.length === 0) {
    catalogListContainer.innerHTML = `<p class="text-sm font-mono text-slate-500 text-center py-6">Your vault is empty.</p>`;
    return;
  }

  catalogListContainer.innerHTML = catalog.map(item => `
    <div class="bg-slate-900/50 border border-slate-800 rounded-xl p-3 flex gap-3 items-center">
      <img src="${item.imageUrl || 'https://via.placeholder.com/150'}" alt="${item.name}" class="w-12 h-12 object-cover rounded-md bg-slate-950">
      <div class="flex-1 min-w-0">
        <h5 class="text-xs font-medium text-slate-200 truncate">${item.name}</h5>
        <p class="text-[11px] text-slate-400 truncate">${item.artist}</p>
      </div>
      <button onclick="deleteFromCatalog('${item._id}')" 
        class="text-xs font-mono text-slate-600 hover:text-red-400 p-2 transition-colors">
        ✕
      </button>
    </div>
  `).join('');
}