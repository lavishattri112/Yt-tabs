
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

    let id = "";

    if (url.hostname === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (
      ["youtube.com", "www.youtube.com",
       "m.youtube.com", "music.youtube.com"].includes(url.hostname)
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

function createPlayer(id, number) {
  const card = document.createElement("div");
  card.className = "video-card";

  const title = document.createElement("p");
  title.textContent = "SCREEN " + number;

  const play = document.createElement("button");
  play.textContent = "▶ PLAY VIDEO";

  play.style.width = "100%";
  play.style.marginBottom = "5px";

  const container = document.createElement("div");

  play.addEventListener("click", () => {
    if (container.querySelector("iframe")) return;

    const iframe = document.createElement("iframe");

    iframe.src =
      "https://www.youtube-nocookie.com/embed/" +
      encodeURIComponent(id) +
      "?playsinline=1&controls=1&autoplay=1";

    iframe.title = "Video screen " + number;
    iframe.allow =
      "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;

    container.appendChild(iframe);
    play.textContent = "PLAYER LOADED";
  });

  card.appendChild(title);
  card.appendChild(play);
  card.appendChild(container);

  return card;
}

generateBtn.addEventListener("click", () => {
  const id = getVideoID(input.value);

  if (!id) {
    status.textContent = "Invalid YouTube URL!";
    return;
  }

  grid.replaceChildren();

  const fragment = document.createDocumentFragment();

  for (let i = 1; i <= 50; i++) {
    fragment.appendChild(createPlayer(id, i));
  }

  grid.appendChild(fragment);

  count.textContent = "50 / 50";
  status.textContent = "50 players ready. Tap Play on a screen.";
});

clearBtn.addEventListener("click", () => {
  grid.replaceChildren();
  count.textContent = "0 / 50";
  status.textContent = "All screens cleared.";
});
