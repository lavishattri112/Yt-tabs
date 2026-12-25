
const videoURL = document.getElementById("videoURL");
const generate = document.getElementById("generate");
const clear = document.getElementById("clear");
const videoGrid = document.getElementById("videoGrid");
const count = document.getElementById("count");
const status = document.getElementById("status");

const TOTAL_PLAYERS = 50;

function getVideoID(url) {
  try {
    const parsed = new URL(url);
    let id = "";

    if (parsed.hostname.includes("youtu.be")) {
      id = parsed.pathname.split("/")[1];
    } else if (
      parsed.hostname.includes("youtube.com") ||
      parsed.hostname.includes("youtube-nocookie.com")
    ) {
      if (parsed.pathname === "/watch") {
        id = parsed.searchParams.get("v");
      } else {
        const parts = parsed.pathname.split("/");
        const index = parts.findIndex(part =>
          ["shorts", "embed", "live"].includes(part)
        );

        if (index !== -1) id = parts[index + 1];
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id || "")
      ? id
      : null;
  } catch {
    return null;
  }
}

function createPlayer(id, number) {
  const card = document.createElement("div");
  card.className = "video-card";

  const heading = document.createElement("h3");
  heading.textContent = `Player ${number}`;

  const box = document.createElement("div");
  box.className = "video-box";

  const playButton = document.createElement("button");
  playButton.className = "play-button";
  playButton.textContent = "▶ PLAY VIDEO";

  playButton.addEventListener("click", () => {
    if (box.querySelector("iframe")) return;

    const iframe = document.createElement("iframe");

    iframe.src =
      `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`;

    iframe.title = `YouTube Player ${number}`;
    iframe.allow =
      "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    box.replaceChildren(iframe);
    playButton.textContent = "VIDEO LOADED";
  });

  box.appendChild(playButton);
  card.append(heading, box);

  return card;
}

generate.addEventListener("click", () => {
  const id = getVideoID(videoURL.value.trim());

  if (!id) {
    status.textContent = "Please enter a valid YouTube URL!";
    return;
  }

  videoGrid.replaceChildren();

  const fragment = document.createDocumentFragment();

  for (let i = 1; i <= TOTAL_PLAYERS; i++) {
    fragment.appendChild(createPlayer(id, i));
  }

  videoGrid.appendChild(fragment);

  count.textContent = "Players: 50/50";
  status.textContent = "50 players generated successfully!";
});

clear.addEventListener("click", () => {
  videoGrid.replaceChildren();
  count.textContent = "Players: 0/50";
  status.textContent = "All players cleared!";
});
