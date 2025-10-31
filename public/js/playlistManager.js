// playlistManager.js (soft isolation, public state)

window.allPlaylists = window.allPlaylists || [];
window.allAds = window.allAds || []; // keep public ads reference as requested
window.currentPlaylistId = window.currentPlaylistId || null;

const playlistContainer = document.getElementById("playlists-container");
const API_PLAYLISTS = "/api/playlists";
const API_ADS = "/api/ads";

// -------------------- Playlist CRUD --------------------

window.openPlaylistModal = (id = "", name = "", description = "") => {
  const idEl = document.getElementById("playlist-id");
  const nameEl = document.getElementById("playlist-name");
  const descEl = document.getElementById("playlist-description");
  if (idEl) idEl.value = id;
  if (nameEl) nameEl.value = name;
  if (descEl) descEl.value = description;
  openModal("playlist-modal");
};

async function fetchPlaylists() {
  if (!playlistContainer) return;
  playlistContainer.innerHTML =
    '<p class="header-subtitle" style="grid-column: 1 / -1;">Loading playlists...</p>';
  try {
    const res = await fetch(API_PLAYLISTS);
    if (!res.ok) throw new Error("Failed to fetch playlists");
    window.allPlaylists = await res.json();
    renderPlaylists(window.allPlaylists);
  } catch (error) {
    playlistContainer.innerHTML = `<p style="color: #ef4444;">Error loading playlists: ${error.message}</p>`;
  }
}

function renderPlaylists(playlists) {
  if (!playlistContainer) return;
  playlistContainer.innerHTML = "";
  if (!playlists || !playlists.length) {
    playlistContainer.innerHTML =
      '<p class="header-subtitle" style="grid-column: 1 / -1;">No playlists created yet.</p>';
    return;
  }

  playlists.forEach((p) => {
    // sanitize strings used in html attributes to avoid breaking quotes
    const safeName = (p.name || "").replace(/'/g, "\\'");
    const safeDesc = (p.description || "").replace(/'/g, "\\'");
    const card = `
      <div class="card" data-id="${p._id}">
        <h3 class="text-xl font-bold mb-2">${p.name}</h3>
        <p class="text-gray-600 mb-4">${p.description || ""}</p>
        <div class="flex gap-2 justify-end">
          <button onclick="openPlaylistModal('${p._id}', '${safeName}', '${safeDesc}')" class="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition">
            Edit
          </button>
          <button onclick="window.location.href='/playlist-ads.html?playlistId=${p._id}'"
          class="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition">
            Manage Ads
          </button>

          <button onclick="deletePlaylist('${p._1d || p._id}')" class="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition">
            Delete
          </button>
        </div>
      </div>`;
    playlistContainer.insertAdjacentHTML("beforeend", card);
  });
}

// Submit playlist form (Create/Edit)
const playlistForm = document.getElementById("playlist-form");
if (playlistForm) {
  playlistForm.addEventListener("submit", async (e) => {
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
        const index = window.allPlaylists.findIndex((p) => p._id === id);
        if (index > -1) window.allPlaylists[index] = playlist;
      } else {
        window.allPlaylists.push(playlist);
      }

      renderPlaylists(window.allPlaylists);
      closeModal("playlist-modal");
      showNotification(`Playlist "${playlist.name}" saved successfully!`);
    } catch (err) {
      showNotification(`Error saving playlist: ${err.message}`, "error");
    }
  });
}

// Delete playlist
window.deletePlaylist = async (id) => {
  showConfirmModal(
    "Are you sure you want to delete this playlist?",
    async (confirmed) => {
      if (!confirmed) return;
      try {
        const res = await fetch(`${API_PLAYLISTS}/${id}`, { method: "DELETE" });
        if (!res.ok) {
          const json = await res.json().catch(() => ({}));
          throw new Error(json.message || "Delete failed");
        }

        window.allPlaylists = window.allPlaylists.filter((p) => p._id !== id);
        renderPlaylists(window.allPlaylists);
        showNotification("Playlist deleted successfully", "error");
      } catch (err) {
        showNotification(`Error deleting playlist: ${err.message}`, "error");
      }
    },
  );
};

// -------------------- Playlist Ads Management --------------------

async function fetchAllAds() {
  try {
    const res = await fetch(API_ADS);
    if (!res.ok) throw new Error("Failed to fetch ads");
    window.allAds = await res.json();
  } catch (err) {
    showNotification(`Error fetching ads: ${err.message}`, "error");
  }
}

window.openPlaylistAdsModal = async (playlistId) => {
  window.currentPlaylistId = playlistId;
  await fetchAllAds();

  const playlist = window.allPlaylists.find((p) => p._id === playlistId) || {
    ads: [],
  };
  const adsContainer = document.getElementById("playlist-ads-container");
  if (!adsContainer) return;
  adsContainer.innerHTML = "";

  window.allAds.forEach((ad) => {
    const checked = (playlist.ads || []).some((a) => a._id === ad._id)
      ? "checked"
      : "";
    const checkbox = `
      <label class="flex items-center gap-2">
        <input type="checkbox" value="${ad._id}" ${checked}>
        ${ad.title || ad.filename || ad._id}
      </label>`;
    adsContainer.insertAdjacentHTML("beforeend", checkbox);
  });

  openModal("playlist-ads-modal");
};

const playlistAdsForm = document.getElementById("playlist-ads-form");
if (playlistAdsForm) {
  playlistAdsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const selectedAdIds = Array.from(
      document.querySelectorAll(
        "#playlist-ads-container input[type=checkbox]:checked",
      ),
    ).map((input) => input.value);

    try {
      const res = await fetch(
        `${API_PLAYLISTS}/${window.currentPlaylistId}/ads`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ads: selectedAdIds }),
        },
      );
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.message || "Failed to update ads");
      }

      const updatedPlaylist = await res.json();
      const index = window.allPlaylists.findIndex(
        (p) => p._id === window.currentPlaylistId,
      );
      if (index > -1) window.allPlaylists[index] = updatedPlaylist;

      renderPlaylists(window.allPlaylists);
      closeModal("playlist-ads-modal");
      showNotification("Playlist ads updated successfully!");
    } catch (err) {
      showNotification(`Error updating ads: ${err.message}`, "error");
    }
  });
}

// -------------------- Tab Switch Listener --------------------

// Listen for tabChanged so we don't override switchTab
document.addEventListener("tabChanged", (e) => {
  const tab = e.detail;
  if (tab === "playlists") {
    fetchPlaylists();
  } else {
    // optional cleanup when leaving playlists: clear container (keeps DOM clean)
    // but not necessary if your section is hidden. uncomment if you prefer:
    // if (playlistContainer) playlistContainer.innerHTML = "";
  }
});
