
"use strict";

const input = document.getElementById("videoURL");
const generateBtn = document.getElementById("generate");
const clearBtn = document.getElementById("clear");
const grid = document.getElementById("videoGrid");
const count = document.getElementById("count");
const status = document.getElementById("status");

function getVideoID(value) {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") return null;

    const host = url.hostname.toLowerCase();
    let id = "";

    if (host === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (
      ["youtube.com", "www.youtube.com",
       "m.youtube.com", "music.youtube.com"].includes(host)
    ) {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v") || "";
      } else {
        const parts = url.pathname.split("/");
        if (["embed", "shorts", "live"].includes(parts[1])) {
          id = parts[2] || "";
        }
      }
    } else {
      return null;
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;

  } catch (error) {
    return null;
  }
}

function createPlayer(id, number) {
  const card = document.createElement("div");
  card.className = "video-card";

  const title = document.createElement("p");
  title.textContent = "VIDEO PLAYER " + number;

  const iframe = document.createElement("iframe");

  iframe.title = "YouTube video player " + number;
  iframe.loading = "lazy";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allow =
    "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;

  iframe.src =
    "https://www.youtube-nocookie.com/embed/" +
    encodeURIComponent(id) +
    "?playsinline=1&controls=1&autoplay=0";

  card.appendChild(title);
  card.appendChild(iframe);

  return card;
}

function generatePlayers() {
  const id = getVideoID(input.value);

  if (!id) {
    status.textContent = "ERROR: Enter a valid YouTube URL.";
    return;
  }

  generateBtn.disabled = true;
  status.textContent = "Creating video players...";

  grid.replaceChildren();

  const fragment = document.createDocumentFragment();

  for (let i = 1; i <= 50; i++) {
    fragment.appendChild(createPlayer(id, i));
  }

  grid.appendChild(fragment);

  count.textContent = "50 / 50";
  status.textContent =
    "50 video players created. Use their individual Play controls.";

  generateBtn.disabled = false;
}

function clearPlayers() {
  grid.replaceChildren();
  count.textContent = "0 / 50";
  status.textContent = "All players cleared.";
}

generateBtn.addEventListener("click", generatePlayers);
clearBtn.addEventListener("click", clearPlayers);
