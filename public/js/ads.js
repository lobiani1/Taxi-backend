// js/ads.js (Update and Delete feedback)

// Update ad (title or duration)
async function updateAd(id, title, duration) {
  const durationValue = duration ? parseInt(duration, 10) : null;

  const res = await fetch(`/api/ads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, duration: durationValue }),
  });

  if (res.ok) {
    showNotification("Ad updated successfully.", "success");
  } else {
    showNotification("Failed to update ad.", "error");
  }
}

// Delete ad
async function deleteAd(id) {
  if (!confirm("Delete this ad?")) return;
  const res = await fetch(`/api/ads/${id}`, { method: "DELETE" });

  if (res.ok) {
    showNotification("Ad deleted successfully.", "success");
    fetchAds();
  } else {
    showNotification("Failed to delete ad.", "error");
  }
}

// ** NEW: Simple Notification Function ** (Needs CSS)
function showNotification(message, type) {
  const notificationBar = document.createElement("div");
  notificationBar.className = `notification ${type}`; // Use CSS to style based on type (success/error)
  notificationBar.textContent = message;
  document.body.appendChild(notificationBar);

  setTimeout(() => {
    notificationBar.remove();
  }, 3000); // Remove after 3 seconds
}
