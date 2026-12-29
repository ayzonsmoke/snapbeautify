"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  root = document.documentElement;
let timer;
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").classList.remove("show"), 2800);
}
$(".git").setAttribute("aria-label", "View source on GitHub");
$("summary").setAttribute("aria-label", "More tools");
const storageKey = document.body.className + "-theme";
try {
  root.dataset.theme = localStorage.getItem(storageKey) || root.dataset.theme;
} catch {}
$("#theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem(storageKey, root.dataset.theme);
  } catch {}
};
document.addEventListener("click", (e) => {
  if (!e.target.closest("details")) $("details").open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("details").open = false;
});
function download(blob, name) {
  if (!blob) return toast("Export failed. Try a smaller file.");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard");
  } catch {
    toast("Clipboard blocked. Select and copy manually.");
  }
}
function files(load) {
  let picker = $("#file");
  picker.onchange = () => {
    if (picker.files[0]) load(picker.files[0]);
    picker.value = "";
  };
  document.ondragover = (e) => {
    if (e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      root.classList.add("drag");
    }
  };
  document.ondragleave = (e) => {
    if (!e.relatedTarget) root.classList.remove("drag");
  };
  document.ondrop = (e) => {
    root.classList.remove("drag");
    if (e.dataTransfer.files.length) {
      e.preventDefault();
      load(e.dataTransfer.files[0]);
    }
  };
}

const canvas = $("canvas"),
  board = $(".board"),
  transparent = $("#transparent"),
  solid = $("input[type=color]"),
  type = $("#type"),
  scale = $("#scale");
const palettes = [
  ["Dusk", "#5841bc", "#ff9bac", "#ffd793", "#bc9aff"],
  ["Blossom", "#f95483", "#ffa493", "#ffe193", "#f962c4"],
  ["Lagoon", "#1749d1", "#58dfe1", "#b9fff1", "#89aaff"],
  ["Iris", "#4223a8", "#a176fb", "#ffbdf0", "#7084ff"],
  ["Citrus", "#ff7426", "#ffc33e", "#fff5bd", "#ff897a"],
  ["Mint", "#0b8378", "#7dd99c", "#eeffa9", "#41c3b4"],
  ["Midnight", "#080e1a", "#344665", "#65788c", "#1c2839"],
  ["Cherry", "#570e3c", "#e62b65", "#ff8f66", "#a61053"],
  ["Azure", "#1026a6", "#398aff", "#b5d4ff", "#5362f8"],
  ["Sand", "#cf9872", "#ffd8b0", "#ffeedc", "#ebb29b"],
  ["Paper", "#ffffff"],
  ["Ink", "#14151b"],
];
const ratios = ["Auto", "1:1", "4:3", "16:9", "9:16"],
  settings = [
    ["Padding", 12, 40],
    ["Corners", 3, 20],
    ["Shadow", 48, 100],
  ];
let bg = 0,
  ratio = 0,
  img,
  job = 0;
function choices(where, items, select) {
  items.forEach((item, i) => {
    let b = document.createElement("button");
    if (Array.isArray(item)) {
      let [name, ...colors] = item;
      b.title = name;
      b.setAttribute("aria-label", name);
      b.style.background =
        colors.length === 1 ? colors[0] : "linear-gradient(135deg," + colors.join(",") + ")";
    } else b.textContent = item;
    b.onclick = () => {
      select(i);
      options();
    };
    $(where).append(b);
  });
}
choices("#palette", palettes, (i) => {
  bg = i;
  transparent.checked = false;
});
choices("#ratios", ratios, (i) => (ratio = i));
for (let [name, value, max] of settings) {
  let label = document.createElement("label"),
    input = document.createElement("input"),
    out = document.createElement("output");
  input.type = "range";
  input.id = name;
  input.max = max;
  input.value = value;
  label.htmlFor = name;
  label.append(name, out);
  $("#sliders").append(label, input);
}
function gradient(c, x, y, X, Y, colors) {
  let g = c.createLinearGradient(x, y, X, Y);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  c.fillStyle = g;
}
function demo() {
  let a = document.createElement("canvas");
  a.width = 1400;
  a.height = 840;
  let c = a.getContext("2d");
  gradient(c, 0, 0, 0, 700, ["#382d66", "#ad6993", "#ffab76", "#ffda96"]);
  c.fillRect(0, 0, 1400, 840);
  c.fillStyle = "#fff5c9";
  c.beginPath();
  c.arc(996, 345, 112, 0, Math.PI * 2);
  c.fill();
  let seed = 12;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 280; i++) {
    c.fillStyle = "#ffffff80";
    c.fillRect(rand() * 1400, rand() * 275, rand() * 3, 2);
  }
  // Layered ridgelines with fine rock and fir silhouettes.
  let colors = ["#db7976", "#b4536d", "#783963", "#492952", "#281f42", "#15172e"];
  let ridges = [
    [420, 365, 460, 397, 490, 422, 344, 450, 370, 424, 303],
    [440, 488, 400, 475, 540, 555, 474, 468, 382, 431, 358],
    [470, 530, 580, 565, 640, 610, 523, 570, 504, 394, 306],
    [475, 551, 644, 625, 692, 683, 650, 596, 513, 501, 414],
    [520, 590, 643, 719, 728, 748, 710, 684, 600, 563, 517],
    [625, 705, 771, 792, 799, 838, 807, 760, 708, 647, 582],
  ];
  ridges.forEach((points, j) => {
    c.fillStyle = colors[j];
    let noise = 0;
    for (let x = 0; x < 1400; x++) {
      let i = Math.floor(x / 140),
        u = x / 140 - i;
      noise = noise * 0.96 + rand() * 6 - 3;
      let y =
        points[i] * (1 - u) +
        points[i + 1] * u +
        noise +
        Math.sin(x / 14) * 6 +
        Math.cos(x / 33) * 10;
      c.fillRect(x, Math.floor(y), 1, 900);
      if (j >= 3 && rand() < 0.25) {
        let h = (j - 2) ** 2 * (rand() * 12 + 2);
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.moveTo(x, y - h + k * h * 0.16);
          c.lineTo(x - h * (0.05 + k * 0.022), y - h * 0.6 + k * h * 0.17);
          c.lineTo(x + h * (0.05 + k * 0.022), y - h * 0.6 + k * h * 0.17);
          c.fill();
        }
      }
    }
  });
  let pix = c.getImageData(0, 0, 1400, 840);
  for (let i = 0; i < pix.data.length; i += 4) {
    let n = rand() * 13 - 6;
    for (let k = 0; k < 3; k++) pix.data[i + k] += n;
  }
  c.putImageData(pix, 0, 0);
  c.fillStyle = "#fffaf2";
  c.font = "bold 32px Georgia";
  c.fillText("▲   Altitude", 65, 77);
  c.font = "23px Arial";
  c.fillText("Destinations          Journal          About", 930, 75);
  c.font = "bold 19px Arial";
  c.fillText("0 1    /    N O R T H E R N   I T A L Y", 75, 301);
  c.font = "150px Georgia";
  c.fillText("Dolomites", 65, 455);
  c.font = "26px Arial";
  c.fillText("A field guide to the Italian Alps", 76, 519);
  c.font = "bold 21px Arial";
  c.fillText("Explore the trail    →", 77, 749);
  c.fillRect(77, 763, 201, 2);
  c.fillText("01    ─────    04", 1136, 750);
  img = a;
  $("#filename").textContent = "Example image";
  draw();
}
function fit() {
  let inset = board.clientWidth < 480 ? 24 : 48;
  let f = Math.min(
    (board.clientWidth - inset) / canvas.width,
    (board.clientHeight - inset) / canvas.height,
  );
  canvas.style.width = canvas.width * f + "px";
  canvas.style.height = canvas.height * f + "px";
}
function draw() {
  if (!img) return;
  all("#palette button").forEach((b, i) =>
    b.setAttribute("aria-pressed", i === bg && !transparent.checked),
  );
  all("#ratios button").forEach((b, i) => b.setAttribute("aria-pressed", i === ratio));
  solid.classList.toggle("chosen", bg < 0 && !transparent.checked);
  let [pad, radius, shadow] = all("input[type=range]").map((el, i) => {
    all("output")[i].value = el.value + "%";
    return el.value / 100;
  });
  let w = img.width,
    h = img.height,
    bar = $("#frame").checked ? w * 0.052 : 0,
    H = h + bar,
    margin = pad * Math.max(w, h),
    W = w + 2 * margin,
    T = H + 2 * margin;
  if (ratio) {
    let [a, b] = ratios[ratio].split(":").map(Number);
    W = Math.max(W, (T * a) / b);
    T = Math.max(T, (W * b) / a);
  }
  let k = Math.min(+scale.value, 6500 / Math.max(W, T), Math.sqrt(18000000 / (W * T)));
  canvas.width = Math.max(1, Math.round(W * k));
  canvas.height = Math.max(1, Math.round(T * k));
  fit();
  $("#dims").textContent =
    canvas.width + " × " + canvas.height + (k < +scale.value ? " (limited)" : "");
  let c = canvas.getContext("2d");
  c.scale(k, k);
  if (!transparent.checked) {
    let colors = bg < 0 ? [solid.value] : palettes[bg].slice(1);
    if (colors.length === 1) c.fillStyle = colors[0];
    else {
      gradient(c, 0, 0, W, T, [colors[0], colors[3], colors[1]]);
      c.fillRect(0, 0, W, T);
      let glow = c.createRadialGradient(
        W * 0.13,
        T * 0.97,
        0,
        W * 0.13,
        T * 0.97,
        Math.max(W, T) * 0.85,
      );
      glow.addColorStop(0, colors[2]);
      glow.addColorStop(0.43, colors[1] + "da");
      glow.addColorStop(1, colors[1] + "00");
      c.fillStyle = glow;
    }
    c.fillRect(0, 0, W, T);
  }
  c.translate((W - w) / 2, (T - H) / 2);
  c.beginPath();
  c.roundRect(0, 0, w, H, Math.min(w, H) * radius);
  c.save();
  c.shadowColor = "rgba(15,8,36," + shadow + ")";
  c.shadowBlur = w * k * 0.055;
  c.shadowOffsetY = w * k * 0.027;
  c.fillStyle = "white";
  c.fill();
  c.restore();
  c.clip();
  if (bar) {
    c.fillStyle = "#faf9fc";
    c.fillRect(0, 0, w, bar);
    ["#fe655a", "#ffbd44", "#29c941"].forEach((color, i) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(bar * (0.55 + 0.42 * i), bar * 0.5, bar * 0.135, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = "#ecebf1";
    c.beginPath();
    c.roundRect(w * 0.32, bar * 0.24, w * 0.36, bar * 0.52, bar * 0.15);
    c.fill();
  }
  c.imageSmoothingQuality = "high";
  c.drawImage(img, 0, bar, w, h);
}
async function load(file) {
  let id = ++job;
  if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type) || file.size > 30000000)
    return toast("Choose PNG, JPEG, WebP or AVIF up to 30 MB");
  try {
    let next = await createImageBitmap(file);
    if (id !== job) {
      next.close();
      return;
    }
    if (next.width * next.height > 40000000) {
      next.close();
      return toast("Choose an image under 40 megapixels");
    }
    img?.close?.();
    img = next;
    $("#filename").textContent = file.name;
    draw();
  } catch {
    toast("Could not decode this image");
  }
}
files(load);
document.onpaste = (e) => {
  if (e.clipboardData.files[0]) load(e.clipboardData.files[0]);
};
$("#open").onclick = () => $("#file").click();
$("#demo").onclick = () => {
  job++;
  img?.close?.();
  demo();
};
function options() {
  if (transparent.checked && type.value === "JPEG") type.value = "PNG";
  type.options[1].disabled = transparent.checked;
  $("#export").lastChild.textContent = " Export " + type.value;
  draw();
}
$("aside").oninput = (e) => {
  if (e.target === solid) {
    bg = -1;
    transparent.checked = false;
  }
  options();
};
$("#reset").onclick = () => {
  bg = ratio = 0;
  transparent.checked = false;
  $("#frame").checked = true;
  scale.value = "1";
  type.value = "PNG";
  settings.forEach(([id, v]) => ($("#" + id).value = v));
  options();
};
$("#export").onclick = () => {
  let ext = type.value.toLowerCase();
  canvas.toBlob(
    (blob) => {
      if (!blob || blob.type !== "image/" + ext) return toast("Format unavailable. Try PNG.");
      download(blob, "snapbeautify." + ext);
    },
    "image/" + ext,
    0.94,
  );
};
$("#copy").onclick = async () => {
  try {
    let data = new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject())));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": data })]);
    toast("Image copied");
  } catch {
    toast("Clipboard unavailable. Use Export instead.");
  }
};
new ResizeObserver(fit).observe(board);
demo();

if (location.hash === "#square") {
  bg = 2;
  ratio = 1;
  $("#frame").checked = false;
  draw();
}
if (location.hash === "#wide") {
  bg = 6;
  ratio = 3;
  $("#Padding").value = 7;
  draw();
}
if (location.hash === "#story") {
  bg = 1;
  ratio = 4;
  draw();
}
