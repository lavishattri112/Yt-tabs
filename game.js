
const TOTAL = 50;

const urlInput = document.getElementById("videoURL");
const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const videoGrid = document.getElementById("videoGrid");

let players = [];
let observer;
let activePlayer = null;

function getVideoId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
    if (u.pathname.includes("/shorts/")) return u.pathname.split("/shorts/")[1].split("/")[0];
    if (u.pathname.includes("/embed/")) return u.pathname.split("/embed/")[1].split("/")[0];
    return u.searchParams.get("v");
  } catch {
    return null;
  }
}

function loadAPI() {
  return new Promise(resolve => {
    if (window.YT && window.YT.Player) return resolve();

    window.onYouTubeIframeAPIReady = () => resolve();

    if (!document.getElementById("youtube-api")) {
      const script = document.createElement("script");
      script.id = "youtube-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

function createCards() {
  const id = getVideoId(urlInput.value.trim());

  if (!id) {
    alert("Please enter a valid YouTube URL");
    return;
  }

  clearPlayers();

  for (let i = 0; i < TOTAL; i++) {
    const card = document.createElement("div");
    card.className = "video-card";

    const heading = document.createElement("div");
    heading.className = "screen-label";
    heading.textContent = `SCREEN ${i + 1}`;

    const status = document.createElement("div");
    status.className = "video-status";
    status.textContent = "WAITING";

    const holder = document.createElement("div");
    holder.className = "youtube-holder";
    holder.id = `youtube-player-${i}`;

    card.append(heading, status, holder);
    videoGrid.appendChild(card);

    players.push({
      id,
      index: i,
      holder,
      status,
      player: null,
      initialized: false
    });
  }

  startObserver();
}

function startObserver() {
  if (observer) observer.disconnect();

  observer = new IntersectionObserver(async entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const item = players.find(p => p.holder === entry.target);
      if (!item) continue;

      // Only one visible video plays at a time.
      if (activePlayer && activePlayer !== item.player) {
        activePlayer.pauseVideo?.();
      }

      await loadAPI();

      if (!item.initialized) {
        item.initialized = true;

        item.player = new YT.Player(item.holder.id, {
          videoId: item.id,
          playerVars: {
            autoplay: 1,
            controls: 1,
            playsinline: 1,
            rel: 0,
            mute: 1
          },
          events: {
            onReady: event => {
              event.target.mute();
              event.target.playVideo();
              activePlayer = event.target;
              item.status.textContent = "PLAYING";
            },
            onStateChange: event => {
              if (event.data === YT.PlayerState.PLAYING) {
                activePlayer = event.target;
                item.status.textContent = "PLAYING";
              }
            },
            onError: () => {
              item.status.textContent = "VIDEO UNAVAILABLE";
            }
          }
        });
      } else if (item.player) {
        item.player.mute();
        item.player.playVideo();
        activePlayer = item.player;
        item.status.textContent = "PLAYING";
      }
    }

    // Pause players that have left the screen.
    for (const item of players) {
      const rect = item.holder.getBoundingClientRect();
      const visible = rect.top < window.innerHeight && rect.bottom > 0;

      if (!visible && item.player) {
        item.player.pauseVideo();
        item.status.textContent = "PAUSED";
        if (activePlayer === item.player) activePlayer = null;
      }
    }
  }, {
    threshold: 0.5
  });

  players.forEach(item => observer.observe(item.holder));
}

function clearPlayers() {
  if (observer) observer.disconnect();

  players.forEach(item => {
    if (item.player) item.player.destroy();
  });

  players = [];
  activePlayer = null;
  videoGrid.innerHTML = "";
}

generateBtn.addEventListener("click", createCards);
clearBtn.addEventListener("click", clearPlayers);
