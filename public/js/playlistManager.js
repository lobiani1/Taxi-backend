let allPlaylists = [];
allAds = allAds || [];
let currentPlaylistId = null;

const playlistContainer = document.getElementById("playlists-container");
const API_PLAYLISTS = "/api/playlists";
const API_ADS = "/api/ads";

// -------------------- Playlist CRUD --------------------

// Open modal for creating or editing playlist
window.openPlaylistModal = (id = "", name = "", description = "") => {
  document.getElementById("playlist-id").value = id;
  document.getElementById("playlist-name").value = name;
  document.getElementById("playlist-description").value = description;
  openModal("playlist-modal");
};

// Fetch all playlists
async function fetchPlaylists() {
  playlistContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading playlists...</p>';
  try {
    const res = await fetch(API_PLAYLISTS);
    if (!res.ok) throw new Error("Failed to fetch playlists");
    allPlaylists = await res.json();
    renderPlaylists(allPlaylists);
  } catch (error) {
    playlistContainer.innerHTML = `<p style="color: #ef4444;">Error loading playlists: ${error.message}</p>`;
  }
}

// Render playlists in DOM
function renderPlaylists(playlists) {
  playlistContainer.innerHTML = "";
  if (!playlists.length) {
    playlistContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No playlists created yet.</p>';
    return;
  }

  playlists.forEach((p) => {
    const card = `
      <div class="card" data-id="${p._id}">
        <h3 class="text-xl font-bold mb-2">${p.name}</h3>
        <p class="text-gray-600 mb-4">${p.description || ""}</p>
        <div class="flex gap-2 justify-end">
          <button onclick="openPlaylistModal('${p._id}', '${p.name}', '${p.description || ""}')" class="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition">
            Edit
          </button>
          <button onclick="openPlaylistAdsModal('${p._id}')" class="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition">
            Manage Ads
          </button>
          <button onclick="deletePlaylist('${p._id}')" class="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition">
            Delete
          </button>
        </div>
      </div>`;
    playlistContainer.insertAdjacentHTML("beforeend", card);
  });
}

// Submit playlist form (Create/Edit)
document
  .getElementById("playlist-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("playlist-id").value;
    const name = document.getElementById("playlist-name").value;
    const description = document.getElementById("playlist-description").value;

    try {
      const res = await fetch(id ? `${API_PLAYLISTS}/${id}` : API_PLAYLISTS, {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });

      const playlist = await res.json();
      if (!res.ok)
        throw new Error(playlist.message || "Failed to save playlist");

      if (id) {
        const index = allPlaylists.findIndex((p) => p._id === id);
        if (index > -1) allPlaylists[index] = playlist;
      } else {
        allPlaylists.push(playlist);
      }

      renderPlaylists(allPlaylists);
      closeModal("playlist-modal");
      showNotification(`Playlist "${playlist.name}" saved successfully!`);
    } catch (err) {
      showNotification(`Error saving playlist: ${err.message}`, "error");
    }
  });

// Delete playlist
window.deletePlaylist = async (id) => {
  showConfirmModal(
    "Are you sure you want to delete this playlist?",
    async (confirmed) => {
      if (!confirmed) return;
      try {
        const res = await fetch(`${API_PLAYLISTS}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");

        allPlaylists = allPlaylists.filter((p) => p._id !== id);
        renderPlaylists(allPlaylists);
        showNotification("Playlist deleted successfully", "error");
      } catch (err) {
        showNotification(`Error deleting playlist: ${err.message}`, "error");
      }
    },
  );
};

// -------------------- Playlist Ads Management --------------------

// Fetch all ads from backend
async function fetchAllAds() {
  try {
    const res = await fetch(API_ADS);
    if (!res.ok) throw new Error("Failed to fetch ads");
    allAds = await res.json();
  } catch (err) {
    showNotification(`Error fetching ads: ${err.message}`, "error");
  }
}

// Open modal to manage ads for a playlist
window.openPlaylistAdsModal = async (playlistId) => {
  currentPlaylistId = playlistId;
  await fetchAllAds();

  const playlist = allPlaylists.find((p) => p._id === playlistId);
  const adsContainer = document.getElementById("playlist-ads-container");
  adsContainer.innerHTML = "";

  allAds.forEach((ad) => {
    const checked = playlist.ads.some((a) => a._id === ad._id) ? "checked" : "";
    const checkbox = `
      <label class="flex items-center gap-2">
        <input type="checkbox" value="${ad._id}" ${checked}>
        ${ad.title || ad.filename}
      </label>`;
    adsContainer.insertAdjacentHTML("beforeend", checkbox);
  });

  openModal("playlist-ads-modal");
};

// Submit playlist ads form
document
  .getElementById("playlist-ads-form")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const selectedAdIds = Array.from(
      document.querySelectorAll(
        "#playlist-ads-container input[type=checkbox]:checked",
      ),
    ).map((input) => input.value);

    try {
      const res = await fetch(`${API_PLAYLISTS}/${currentPlaylistId}/ads`, {
        method: "PUT", // backend should accept PUT to update ads
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ads: selectedAdIds }),
      });
      if (!res.ok) throw new Error("Failed to update ads");

      const updatedPlaylist = await res.json();
      const index = allPlaylists.findIndex((p) => p._id === currentPlaylistId);
      if (index > -1) allPlaylists[index] = updatedPlaylist;

      renderPlaylists(allPlaylists);
      closeModal("playlist-ads-modal");
      showNotification("Playlist ads updated successfully!");
    } catch (err) {
      showNotification(`Error updating ads: ${err.message}`, "error");
    }
  });

// -------------------- Tab Switch --------------------

const originalSwitchTab = window.switchTab;
window.switchTab = (tab) => {
  originalSwitchTab(tab);
  if (tab === "playlists") fetchPlaylists();
};
