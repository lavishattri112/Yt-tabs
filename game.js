
const input = document.getElementById("videoURL");
const generate = document.getElementById("generate");
const grid = document.getElementById("screenGrid");
const player = document.getElementById("player");
const count = document.getElementById("count");
const status = document.getElementById("status");

let videoId = "";

function getVideoId(value) {
  try {
    const url = new URL(value.trim());

    if (url.hostname === "youtu.be") {
      return url.pathname.slice(1).split("/")[0];
    }

    if (
      !["youtube.com", "www.youtube.com",
         "m.youtube.com", "music.youtube.com"].includes(url.hostname)
    ) return null;

    if (url.pathname === "/watch") {
      return url.searchParams.get("v");
    }

    const parts = url.pathname.split("/");

    if (["embed", "shorts", "live"].includes(parts[1])) {
      return parts[2];
    }

    return null;
  } catch {
    return null;
  }
}

function playVideo(id) {
  player.innerHTML = "";

  const iframe = document.createElement("iframe");

  iframe.src = "https://www.youtube-nocookie.com/embed/" +
    encodeURIComponent(id);

  iframe.title = "Selected YouTube video";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;

  player.appendChild(iframe);
}

function createScreens(id) {
  grid.innerHTML = "";

  for (let i = 1; i <= 50; i++) {
    const screen = document.createElement("div");
    screen.className = "screen";

    const image = document.createElement("img");

    image.src = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    image.alt = `Video preview ${i}`;

    const number = document.createElement("span");
    number.className = "screen-number";
    number.textContent = `Screen ${i}`;

    screen.appendChild(image);
    screen.appendChild(number);

    screen.addEventListener("click", () => {
      document.querySelectorAll(".screen").forEach(el => {
        el.classList.remove("selected");
      });

      screen.classList.add("selected");
      playVideo(id);

      status.textContent = `Screen ${i} selected.`;
    });

    grid.appendChild(screen);
  }

  count.textContent = "50 / 50";
}

generate.addEventListener("click", () => {
  const id = getVideoId(input.value);

  if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) {
    status.textContent = "Please enter a valid YouTube URL.";
    return;
  }

  videoId = id;

  createScreens(videoId);

  player.innerHTML =
    "<p>Select any of the 50 screens to play your video.</p>";

  status.textContent = "50 screens generated successfully!";
});
