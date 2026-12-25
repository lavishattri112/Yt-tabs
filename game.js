
const input = document.getElementById("videoURL");
const generate = document.getElementById("generate");
const clear = document.getElementById("clear");
const grid = document.getElementById("videoGrid");
const count = document.getElementById("count");
const status = document.getElementById("status");

function getVideoID(value) {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") return null;

    let id = "";

    if (url.hostname === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (
      ["youtube.com", "www.youtube.com",
       "m.youtube.com"].includes(url.hostname)
    ) {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v");
      } else {
        const parts = url.pathname.split("/");
        if (["embed", "shorts", "live"].includes(parts[1])) {
          id = parts[2];
        }
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id || "")
      ? id : null;

  } catch {
    return null;
  }
}

function makePlayers(id) {
  grid.replaceChildren();

  for (let i = 1; i <= 50; i++) {
    const card = document.createElement("div");
    card.className = "video-card";

    const iframe = document.createElement("iframe");

    iframe.title = "YouTube player " + i;
    iframe.loading = "lazy";
    iframe.allow =r
      "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;

    // Each card receives its own independent player.
    // Playback is initiated manually by the viewer.
    iframe.src =
      "https://www.youtube-nocookie.com/embed/"f+
      encodeURIComponent(id) +
      "?playsinline=1&autoplay=0&controls=1";

    const label = document.createElement("p");
    label.textContent = "VIDEO PLAYER " + i;

    card.appendChild(iframe);
    card.appendChild(label);

    grid.appendChild(card);
  }

  count.textContent = "50 / 50";
  status.textContent = "50 players created. Press Play individually.";
}

generate.addEventListener("click", () => {
  const id = getVideoID(input.value);

  if (!id) {
    status.textContent = "Invalid YouTube URL!";
    return;
  }

  makePlayers(id);
});

clear.addEventListener("click", () => {
  grid.replaceChildren();
  count.textContent = "0 / 50";
  status.textContent = "All players cleared.";
});
