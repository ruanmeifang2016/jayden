const $ = (id) => document.getElementById(id),
  cv = $("arena"),
  c = cv.getContext("2d");
const modes = [
    "🌱 EASY 简单",
    "🟦 NORMAL 普通",
    "🔥 HARD 困难",
    "👹 NIGHTMARE 噩梦",
    "💀 HELL 地狱",
  ],
  cols = ["#4ade80", "#60a5fa", "#fb923c", "#c084fc", "#f87171"],
  lengths = [5, 6, 7, 8, 10];
const fresh = () => ({
  hp: 100,
  wall: 0,
  built: false,
  xp: 0,
  bricks: 0,
  stars: 3,
  scrap: 0,
  tanks: 0,
  lava: 0,
  magic: 0,
  bomb: 0,
  skull: 0,
  shield: 0,
  speed: 1,
  wrong: 0,
  spawn: 0,
  clock: 0,
  serial: 0,
  enemies: [],
  bots: [],
  progress: Array.from({ length: 5 }, () => ({ q: 0, score: 0 })),
});
let s = fresh();
try {
  let v = JSON.parse(localStorage.getItem("castle58-v1"));
  if (v && v.progress?.length === 5) s = v;
} catch {}
let level = 0,
  active = false,
  paused = false,
  answered = false,
  done = false,
  words = [],
  chosen = [],
  fx = [],
  last = 0,
  ui = 0,
  saveClock = 0,
  notice = "";
const save = () => {
  try {
    localStorage.setItem("castle58-v1", JSON.stringify(s));
  } catch {}
};
function msg(t) {
  notice = t;
  $("notice").textContent = t;
}
function menu() {
  $("resume").hidden = s.lastLevel == null || s.progress[s.lastLevel].q >= 20;
  $("resume").onclick = () => enter(s.lastLevel);
  $("review").replaceChildren();
  s.progress.forEach((p, i) => {
    const b = document.createElement("button");
    b.textContent = "重练 " + modes[i];
    b.onclick = () => {
      if (confirm("仅重置本关成绩和错题？")) {
        s.progress[i] = { q: 0, score: 0 };
        enter(i);
      }
    };
    $("review").append(b);
    for (const n of p.errors || []) {
      let row = document.createElement("p");
      row.textContent = n + 1 + ". " + BANK[i][n] + " " + hint(BANK[i][n], i);
      $("review").append(row);
    }
  });
  active = false;
  save();
  $("menu").classList.remove("hidden");
  $("game").classList.add("hidden");
  $("levels").innerHTML = "";
  modes.forEach((m, i) => {
    let b = document.createElement("button");
    b.className = "level";
    b.style.setProperty("--accent", cols[i]);
    b.innerHTML =
      "<span>" +
      m +
      "<small>" +
      lengths[i] +
      " WORDS · " +
      s.progress[i].q +
      "/20 · 正确率 " +
      (s.progress[i].q
        ? Math.round((100 * s.progress[i].score) / s.progress[i].q) + "%"
        : "—") +
      "</small></span><span>🔓</span>";
    b.onclick = () => enter(i);
    $("levels").appendChild(b);
  });
}
function enter(i) {
  if (s.progress[i].q === 20) {
    if (!confirm("此关已完成。重新练习这一关？")) return;
    s.progress[i] = { q: 0, score: 0 };
  }
  if (s.hp <= 0) s = { ...fresh(), progress: s.progress };
  level = s.lastLevel = i;
  save();
  active = true;
  paused = false;
  done = false;
  $("menu").classList.add("hidden");
  $("game").classList.remove("hidden");
  $("pause").textContent = "Ⅱ";
  msg("点击单词，排列成正确句子");
  load();
  draw();
}
function load() {
  answered = false;
  chosen = [];
  const p = s.progress[level];
  if (p.q >= 20) {
    finish(true);
    return;
  }
  words = BANK[level][p.q].split(" ").map((w, i) => ({ w, i }));
  for (let i = words.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  if (words.every((w, i) => w.i === i)) words.reverse();
  $("feedback").textContent = "";
  $("submit").classList.remove("hidden");
  $("next").classList.add("hidden");
  render();
  update();
}
function render() {
  for (let id of ["answer", "words"]) $(id).innerHTML = "";
  if (!chosen.length) $("answer").textContent = "Arrange the words…";
  function tile(w, sel) {
    let b = document.createElement("button");
    b.className = "tile";
    b.textContent = w.w;
    b.disabled = answered || paused || done;
    b.onclick = () => {
      chosen = sel ? chosen.filter((i) => i !== w.i) : [...chosen, w.i];
      render();
    };
    return b;
  }
  chosen.forEach((i) =>
    $("answer").append(
      tile(
        words.find((w) => w.i === i),
        true,
      ),
    ),
  );
  words
    .filter((w) => !chosen.includes(w.i))
    .forEach((w) => $("words").append(tile(w, false)));
  $("submit").disabled =
    answered || paused || done || chosen.length !== words.length;
  $("clear").disabled = answered || paused || done;
}
function spawn(type = 0, n = 1) {
  if (type === 0 && s.enemies.filter((e) => !e.type && !e.freeze).length >= 35) {
    let e =
      s.enemies.find((e) => !e.type && !e.freeze && e.x > 760) ||
      s.enemies.find((e) => !e.type && !e.freeze);
    e.n += n;
    return;
  }
  let max = [1, 5, 40][type];
  s.enemies.push({
    type,
    n,
    hp: max,
    max,
    id: ++s.serial,
    x: 865,
    y: 300 + (s.serial % 3) * 18,
    freeze: 0,
  });
}
function robot() {
  s.bots.push({ x: 165, y: 296 + (s.bots.length % 3) * 20, returning: false });
}
function flash(x, y, label, color = "#fff09a") {
  fx.push({ x, y, label, color, t: 0.75 });
}
function hit(e, n) {
  if (!s.enemies.includes(e)) return;
  if (!e.type) {
    e.n--;
    s.bricks++;
    flash(e.x, e.y - 36, "+🧱", "#ffe0a0");
    if (e.n > 0) return;
  } else {
    e.hp = Math.max(0, e.hp - n);
    flash(e.x, e.y - 40, "−" + Math.min(n, e.max));
    if (e.hp > 0) return;
  }
  s.enemies = s.enemies.filter((a) => a !== e);
  if (e.type === 2) {
    s.tanks++;
    msg("废弃坦克 +1");
  }
}
function finish(win) {
  done = true;
  active = false;
  answered = true;
  render();
  $("submit").classList.add("hidden");
  $("next").classList.remove("hidden");
  $("next").textContent = win ? "返回地图" : "重新挑战";
  $("feedback").textContent = win
    ? "完成！正确 " + s.progress[level].score + "/20，资源已保留。"
    : "城堡挑战结束，可以重新开始。";
  $("feedback").style.color = win ? "#8be6ae" : "#ffb4a8";
  save();
  update();
}
function update() {
  let p = s.progress[level],
    normal = s.enemies.filter((e) => !e.type).reduce((a, e) => a + e.n, 0);
  $("mode").textContent = modes[level];
  $("hp").textContent = Math.ceil(s.hp) + "/100";
  $("hpbar").style.width = s.hp + "%";
  $("whp").textContent = s.wall
    ? Math.ceil(s.wall) + "/50"
    : s.built
      ? "倒塌"
      : "未购";
  $("wbar").style.width = s.wall * 2 + "%";
  $("stars").textContent = "★".repeat(s.stars) + "☆".repeat(3 - s.stars);
  $("xp").textContent = "💎 " + s.xp + " XP";
  $("bricks").textContent = "🧱 " + s.bricks;
  $("stats").textContent =
    "强盗 " +
    normal +
    " · 🤖 " +
    s.bots.length +
    " · 🛡 " +
    Math.ceil(s.shield) +
    "s · ⚙ " +
    s.scrap +
    "/5";
  $("progress").textContent =
    "Q " + Math.min(20, p.q + (answered ? 0 : 1)) + "/20 · ✓ " + p.score;
  $("rate").textContent =
    "刷新 ×" + s.speed + " · " + (5 / s.speed).toFixed(2) + "s";
  $("buyW").innerHTML = s.wall ? "🧱 已建墙" : "🧱 建墙<br>20 XP";
  $("buyL").innerHTML = s.lava ? "🌋 " + s.lava + "/10" : "🌋 岩浆<br>20 XP";
  $("buyM").innerHTML = s.magic ? "✨ " + s.magic + "/5" : "✨ 冲击<br>20 XP";
  $("bomb").innerHTML = "💣 炸弹 ×" + s.bomb + "<br>5 XP";
  $("skull").innerHTML = "💀 骷髅 ×" + s.skull + "<br>5 XP";
  let disabled = paused || done;
  for (let [id, cond] of Object.entries({
    buyW: s.xp < 20 || s.wall > 0,
    buyL: s.xp < 20 || s.lava > 0,
    buyM: s.xp < 20 || s.magic > 0,
    repair: s.bricks < 10 || s.wall <= 0 || s.wall >= 50,
    bomb: s.xp < 5,
    skull: s.xp < 5,
    recR: !s.tanks,
    recL: !s.tanks || !s.lava || s.lava >= 10,
  }))
    $(id).disabled = disabled || cond;
  $("scraps").textContent = "废弃坦克 " + s.tanks + " · 5个废弃机器人自动重造";
  $("bosses").innerHTML = s.enemies
    .filter((e) => e.type)
    .map(
      (e) =>
        '<div class="boss"><b style="color:' +
        (e.type === 1 ? "#ffd16b" : "#ffa1a1") +
        '">' +
        (e.type === 1 ? "MINI BOSS" : "TANK BOSS") +
        " #" +
        e.id +
        "</b><br>" +
        e.hp +
        "/" +
        e.max +
        ' HP<div class="meter"><div style="width:' +
        (e.hp / e.max) * 100 +
        "%;background:" +
        (e.type === 1 ? "#f5aa31" : "#ef6b6b") +
        '"></div></div></div>',
    )
    .join("");
}
function rect(x, y, w, h, color, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function line(points, color, w = 2) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
function oval(x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}
function poly(points, color) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
function label(t, x, y, color = "#16334b", size = 13) {
  c.fillStyle = color;
  c.font = "bold " + size + "px system-ui";
  c.textAlign = "center";
  c.fillText(t, x, y);
}
function bricks(x, y, w, h) {
  rect(x, y, w, h, "#aabbd0", 3);
  for (let a = y + 20; a < y + h; a += 20) {
    line(
      [
        [x, a],
        [x + w, a],
      ],
      "#8194ac",
      2,
    );
    for (let b = x + (((a / 20) | 0) % 2 ? 11 : 28); b < x + w; b += 48)
      line(
        [
          [b, a - 20],
          [b, a],
        ],
        "#8194ac",
        1,
      );
  }
}
function tower(x, y, w, h) {
  bricks(x, y, w, h);
  for (let i = 0; i < 4; i++)
    rect(x + (i * w) / 4, y - 13, w / 5, 18, "#d0deec", 2);
  rect(x + w / 2 - 6, y + 30, 12, 39, "#3e5977", 5);
}
function crack(x, y, k = 1) {
  line(
    [
      [x, y],
      [x - 7 * k, y + 10 * k],
      [x + 6 * k, y + 20 * k],
      [x - 3 * k, y + 32 * k],
    ],
    "#394959",
    3,
  );
}
function bandit(e) {
  c.save();
  c.translate(e.x, e.y);
  let z = e.type === 1 ? 1.28 : 0.88;
  c.scale(z, z);
  oval(0, 32, 23, 6, "#49623c66");
  if (e.type === 2) {
    rect(-39, 13, 78, 19, "#405064", 9);
    for (let x = -27; x < 35; x += 18) oval(x, 23, 7, 7, "#99a9bc");
    rect(-32, -13, 64, 30, "#b75b55", 7);
    rect(-14, -33, 44, 26, "#d78b70", 6);
    rect(-51, -23, 40, 10, "#884d48", 4);
    rect(-2, -29, 19, 8, "#ffdf86", 4);
    for (let i = 0; i < Math.floor((40 - e.hp) / 10); i++)
      crack(-27 + i * 15, -12, 0.65);
  } else {
    line(
      [
        [-9, 14],
        [-14, 30],
      ],
      "#434b5f",
      9,
    );
    line(
      [
        [9, 14],
        [15, 30],
      ],
      "#434b5f",
      9,
    );
    rect(-22, 24, 19, 8, "#41382f", 4);
    rect(6, 24, 19, 8, "#41382f", 4);
    rect(-19, -12, 38, 38, e.type ? "#b54942" : "#7e6a55", 8);
    rect(-19, 9, 38, 7, "#41382f", 2);
    rect(-4, 9, 9, 7, "#dfbc68", 2);
    line(
      [
        [-17, -4],
        [-27, 13],
      ],
      "#705749",
      8,
    );
    line(
      [
        [17, -4],
        [27, 11],
      ],
      "#705749",
      8,
    );
    oval(-27, 15, 6, 6, "#e2b28d");
    oval(27, 13, 6, 6, "#e2b28d");
    oval(0, -26, 20, 21, "#e8b98b");
    poly(
      [
        [-23, -31],
        [-19, -48],
        [6, -51],
        [23, -38],
        [22, -27],
      ],
      e.type ? "#c54c40" : "#5c4973",
    );
    poly(
      [
        [17, -40],
        [34, -48],
        [27, -34],
      ],
      e.type ? "#c54c40" : "#5c4973",
    );
    rect(-21, -31, 42, 14, "#333c52", 5);
    oval(-8, -24, 5, 5, "#fff");
    oval(8, -24, 5, 5, "#fff");
    oval(-8, -24, 2.4, 3, "#24334a");
    oval(8, -24, 2.4, 3, "#24334a");
    line(
      [
        [-5, -11],
        [5, -11],
      ],
      "#80543f",
      2,
    );
  }
  if (e.freeze > 0) rect(-33, -52, 66, 87, "#7bd9ff55", 8);
  if (e.type) {
    label(
      (e.type === 1 ? "MINI " : "TANK ") +
        "#" +
        e.id +
        " " +
        e.hp +
        "/" +
        e.max,
      0,
      -64,
      "#172b3d",
      12,
    );
    rect(-33, -58, 66, 6, "#45536a", 3);
    rect(
      -33,
      -58,
      (66 * e.hp) / e.max,
      6,
      e.type === 1 ? "#ffba39" : "#ed6666",
      3,
    );
  } else if (e.n > 1) label("×" + e.n, 0, -54);
  c.restore();
}
function bot(r) {
  if (r.x <= 165 && !r.returning && !s.enemies.length) return;
  c.save();
  c.translate(r.x, r.y);
  oval(0, 29, 22, 5, "#52644255");
  line(
    [
      [0, -44],
      [0, -54],
    ],
    "#416a9c",
    3,
  );
  oval(0, -55, 4, 4, r.returning ? "#f6b947" : "#4ef4ff");
  line(
    [
      [-9, 17],
      [-9, 29],
    ],
    "#526d8f",
    9,
  );
  line(
    [
      [9, 17],
      [9, 29],
    ],
    "#526d8f",
    9,
  );
  rect(-17, -8, 34, 32, "#4379ba", 7);
  line(
    [
      [-17, -2],
      [-27, 13],
    ],
    "#7794b7",
    7,
  );
  line(
    [
      [17, -2],
      [27, 13],
    ],
    "#7794b7",
    7,
  );
  rect(-23, -43, 46, 32, "#d3e5f3", 8);
  rect(-18, -38, 36, 22, "#203b58", 5);
  oval(-8, -28, 4, 6, "#62f5ff");
  oval(8, -28, 4, r.returning ? 3 : 6, r.returning ? "#ffca58" : "#62f5ff");
  line(
    r.returning
      ? [
          [-5, -19],
          [0, -23],
          [5, -19],
        ]
      : [
          [-5, -20],
          [0, -17],
          [5, -20],
        ],
    "#62f5ff",
    2,
  );
  oval(0, 8, 6, 6, r.returning ? "#ffca58" : "#68eaff");
  if (r.returning) {
    crack(19, -43, 0.68);
    crack(-13, -4, 0.6);
  }
  label(r.returning ? "1/2" : "2/2", 0, -62, "#143752", 12);
  c.restore();
}
function draw() {
  c.clearRect(0, 0, 900, 390);
  let g = c.createLinearGradient(0, 0, 0, 280);
  g.addColorStop(0, "#82c6ed");
  g.addColorStop(1, "#d6f1ff");
  c.fillStyle = g;
  c.fillRect(0, 0, 900, 390);
  oval(775, 55, 36, 36, "#fff1a7");
  for (let x of [160, 490, 660]) {
    oval(x, 50, 45, 14, "#ffffffaa");
    oval(x + 25, 40, 42, 16, "#ffffffaa");
  }
  poly(
    [
      [0, 230],
      [140, 70],
      [280, 223],
      [420, 55],
      [620, 224],
      [775, 116],
      [900, 210],
      [900, 390],
      [0, 390],
    ],
    "#91bdb8",
  );
  poly(
    [
      [0, 260],
      [160, 190],
      [370, 252],
      [580, 174],
      [900, 245],
      [900, 390],
      [0, 390],
    ],
    "#75ad72",
  );
  rect(0, 274, 900, 116, "#8bb968");
  poly(
    [
      [0, 322],
      [900, 312],
      [900, 390],
      [0, 390],
    ],
    "#c6ad80",
  );
  c.save();
  if (!s.hp) {
    c.translate(0, 259);
    c.scale(1, 0.22);
  }
  oval(166, 333, 145, 14, "#607d4b55");
  bricks(65, 156, 200, 174);
  tower(38, 113, 67, 217);
  tower(228, 113, 67, 217);
  for (let i = 0; i < 5; i++) rect(106 + i * 24, 143, 15, 19, "#c8d8e8", 2);
  rect(140, 242, 55, 88, "#77523d", 18);
  line(
    [
      [165, 245],
      [165, 330],
    ],
    "#b48a5c",
    3,
  );
  line(
    [
      [166, 155],
      [166, 42],
    ],
    "#415d78",
    4,
  );
  poly(
    [
      [168, 43],
      [237, 59],
      [168, 78],
    ],
    "#377fc3",
  );
  for (let i = 0; i < Math.ceil((100 - s.hp) / 20); i++)
    crack(49 + i * 47, 153 + (i % 2) * 55, 0.9);
  c.restore();
  if (s.wall > 0) {
    bricks(340, 213, 70, 117);
    for (let i = 0; i < 3; i++) rect(340 + i * 26, 199, 17, 19, "#c6d6e5", 2);
    for (let i = 0; i < Math.floor((50 - s.wall) / 10); i++)
      crack(350 + (i % 2) * 30, 215 + i * 17, 0.55);
    label(Math.ceil(s.wall) + "/50", 375, 191);
  } else if (s.built)
    poly(
      [
        [337, 330],
        [351, 309],
        [375, 329],
        [391, 305],
        [414, 330],
      ],
      "#8392a4",
    );
  if (s.shield > 0) {
    c.fillStyle = "#40d9ff32";
    c.strokeStyle = "#36c4ef";
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(190, 220, s.wall ? 225 : 170, 157, 0, Math.PI, 0);
    c.lineTo(s.wall ? 415 : 360, 332);
    c.lineTo(s.wall ? -35 : 20, 332);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (s.lava) {
    oval(500, 331, 47, 13, "#7d5134");
    oval(500, 328, 39, 10, "#f7772b");
    line(
      [
        [470, 328],
        [486, 322],
        [500, 331],
        [521, 323],
      ],
      "#ffe073",
      5,
    );
    label(s.lava + "/10", 500, 305);
  }
  if (s.magic) {
    oval(570, 322, 18, 18, "#9b7be0");
    oval(570, 322, 9, 9, "#ede1ff");
    label(s.magic + "/5", 570, 291);
  }
  for (let [x, n, symbol] of [
    [650, s.bomb, "💣"],
    [730, s.skull, "💀"],
  ])
    if (n) {
      oval(x, 334, 24, 6, "#544d7a88");
      label(symbol + " ×" + n, x, 324, "#1d2940", 18);
    }
  s.enemies.forEach(bandit);
  s.bots.forEach(bot);
  for (let f of fx) {
    c.globalAlpha = Math.min(1, f.t * 2);
    label(f.label, f.x, f.y - (0.75 - f.t) * 30, f.color, 17);
    c.globalAlpha = 1;
  }
  if (s.hp <= 0) {
    rect(0, 0, 900, 390, "#14243a88");
    label("CASTLE DOWN", 450, 190, "#fff", 35);
  }
}
function tick(t) {
  requestAnimationFrame(tick);
  let dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (!active || paused || done) return;
  s.shield = Math.max(0, s.shield - dt);
  s.spawn += (dt * s.speed) / 5;
  if (s.spawn >= 1) {
    let n = Math.floor(s.spawn);
    s.spawn -= n;
    if (n <= 5) {
      for (let i = 0; i < n; i++) spawn();
    } else spawn(0, n);
  }
  for (let e of s.enemies) {
    e.freeze = Math.max(0, e.freeze - dt);
    if (!e.freeze) {
      let stop = (s.wall > 0 ? 435 : 318) + (e.id % 4) * 12;
      e.x = Math.max(stop, e.x - dt * (e.type === 2 ? 26 : 47 + level * 3));
    }
  }
  for (let r of [...s.bots]) {
    if (r.returning) {
      r.x = Math.max(160, r.x - dt * 160);
      if (r.x <= 160) {
        s.hp = Math.min(100, s.hp + 2);
        s.bots = s.bots.filter((b) => b !== r);
        s.scrap++;
        if (s.scrap >= 5) {
          s.scrap -= 5;
          robot();
        }
        flash(170, 270, "+2 HP", "#fff");
        continue;
      }
    } else if (s.enemies.length) {
      let e = s.enemies.reduce((a, b) =>
        Math.abs(a.x - r.x) < Math.abs(b.x - r.x) ? a : b,
      );
      let d = e.x - r.x;
      r.x += Math.sign(d) * Math.min(Math.abs(d), dt * 140);
      if (Math.abs(d) < 30) {
        if (e.type === 2) flash(e.x, e.y - 70, "⚡ ENERGY", "#55faff");
        hit(e, e.hp);
        r.returning = true;
      }
    } else r.x = Math.max(165, r.x - dt * 100);
  }
  // Trap activates only when targets approach. The bomb removes up to three normal bandits; the skull freezes up to three distinct enemies.
  if (s.bomb) {
    let targets = s.enemies.filter((e) => !e.type && e.x <= 675);
    if (targets.length) {
      s.bomb--;
      let left = 3;
      for (let e of targets) {
        while (left && s.enemies.includes(e)) {
          hit(e, 1);
          left--;
        }
        if (!left) break;
      }
      flash(650, 267, "💥", "#fff");
      msg("炸弹陷阱触发 · 最多3名强盗");
    }
  }
  if (s.skull) {
    let targets = s.enemies.filter((e) => e.x <= 755 && !e.freeze).slice(0, 3);
    if (targets.length) {
      s.skull--;
      let left = 3;
      for (const e of targets) {
        const count = Math.min(left, e.n);
        if (count < e.n) {
          e.n -= count;
          s.enemies.push({...e, id: ++s.serial, n: count, freeze: 5});
        } else e.freeze = 5;
        left -= count;
        if (!left) break;
      }
      flash(730, 267, "❄", "#def7ff");
      msg("骷髅陷阱触发 · 冻结5秒");
    }
  }
  s.clock += dt;
  if (s.clock >= 1) {
    s.clock -= 1;
    let e = s.enemies.find((e) => e.x < 550);
    if (s.lava && e) {
      hit(e, 1);
      s.lava--;
    }
    e = s.enemies.find((e) => e.x < 610);
    if (s.magic && e) {
      hit(e, 1);
      flash(e.x, e.y - 65, "✦ ✧ ✦", "#d8b4ff");
      s.magic--;
    }
    if (!s.shield) {
      let d = s.enemies
        .filter((e) => !e.freeze && e.x < (s.wall > 0 ? 480 : 365))
        .reduce(
          (a, e) => a + (e.type === 2 ? 0.8 : e.type === 1 ? 0.3 : 0.12 * e.n),
          0,
        );
      if (s.wall > 0) {
        s.wall = Math.max(0, s.wall - d);
        if (!s.wall && d) msg("城墙倒塌，需要20 XP重建");
      } else s.hp = Math.max(0, s.hp - d);
    }
  }
  fx = fx.filter((f) => (f.t -= dt) > 0);
  draw();
  ui += dt;
  saveClock += dt;
  if (ui > 0.18) {
    ui = 0;
    update();
  }
  if (saveClock > 2) {
    saveClock = 0;
    save();
  }
  if (s.hp <= 0) finish(false);
}
$("submit").onclick = () => {
  if (answered || paused || done || chosen.length !== words.length) return;
  let p = s.progress[level],
    target = BANK[level][p.q],
    answer = chosen.map((i) => words.find((w) => w.i === i).w).join(" ");
  answered = true;
  if (accepts(answer, target)) {
    p.score++;
    s.xp += 10;
    s.stars = Math.min(3, s.stars + 1);
    if (s.wrong) s.shield = 5;
    s.wrong = 0;
    for (let i = 0; i < 3; i++) robot();
    $("feedback").style.color = "#8be6ae";
    $("feedback").textContent = "✓ Correct! +3 🤖 · +10 XP";
    msg("机器人已就绪");
  } else {
    s.wrong++;
    s.stars = Math.max(0, s.stars - 1);
    s.speed *= 2;
    spawn(1);
    if (s.wrong % 3 === 0) spawn(2);
    $("feedback").style.color = "#ffb4a8";
    $("feedback").textContent =
      "正确语序：" + target + " " + hint(target, level);
    (p.errors ??= []).push(p.q);
    msg("强盗刷新速度 ×" + s.speed + "！");
  }
  p.q++;
  $("submit").classList.add("hidden");
  $("next").classList.remove("hidden");
  $("next").textContent = p.q === 20 ? "完成关卡" : "下一题";
  render();
  update();
  save();
};
$("next").onclick = () => {
  if (paused) return;
  if (done) {
    if (s.hp <= 0) {
      enter(level);
    } else menu();
    return;
  }
  if (s.progress[level].q === 20) finish(true);
  else load();
};
$("clear").onclick = () => {
  chosen = [];
  render();
};
$("pause").onclick = () => {
  if (done) return;
  paused = !paused;
  $("pause").textContent = paused ? "▶" : "Ⅱ";
  msg(paused ? "已暂停" : "继续挑战");
  render();
  update();
};
$("back").onclick = menu;
$("reset").onclick = () => {
  if (
    confirm("清除所有资源和游戏进度？") &&
    confirm("最后确认：全部存档将无法恢复。")
  ) {
    s = fresh();
    save();
    menu();
  }
};
function buy(id, price, check, action) {
  $(id).onclick = () => {
    if (!paused && !done && s.xp >= price && check()) {
      s.xp -= price;
      action();
      update();
      draw();
      save();
    }
  };
}
buy(
  "buyW",
  20,
  () => !s.wall,
  () => {
    s.wall = 50;
    s.built = true;
    msg("城墙建造完成");
  },
);
buy(
  "buyL",
  20,
  () => !s.lava,
  () => (s.lava = 10),
);
buy(
  "buyM",
  20,
  () => !s.magic,
  () => (s.magic = 5),
);
buy(
  "bomb",
  5,
  () => true,
  () => {
    s.bomb++;
    msg("炸弹陷阱已布置");
  },
);
buy(
  "skull",
  5,
  () => true,
  () => {
    s.skull++;
    msg("骷髅陷阱已布置");
  },
);
$("repair").onclick = () => {
  if (!paused && !done && s.bricks >= 10 && s.wall > 0 && s.wall < 50) {
    s.bricks -= 10;
    s.wall = Math.min(50, s.wall + 10);
    flash(375, 200, "+ HP");
    msg("城墙维修完成");
    update();
    save();
  }
};
$("recToggle").onclick = () => $("rec").classList.toggle("hidden");
$("recR").onclick = () => {
  if (!paused && !done && s.tanks) {
    s.tanks--;
    robot();
    update();
    save();
  }
};
$("recL").onclick = () => {
  if (!paused && !done && s.tanks && s.lava && s.lava < 10) {
    s.tanks--;
    s.lava = Math.min(10, s.lava + 5);
    update();
    save();
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden && active && !done) {
    paused = true;
    $("pause").textContent = "▶";
    render();
    save();
  }
});
menu();
requestAnimationFrame(tick);

function hint(t, i) {
  if (/\b(is|are|am|was|were) \w+ing\b/.test(t))
    return "进行时把 be 动词放在主语后，再接动词 ing 形式。";
  if (/\b(had|has|have) (already |never |just )?\w+(ed|en)\b/.test(t))
    return (
      "完成时用主语 + " + t.match(/\b(had|has|have)\b/)[0] + " + 过去分词。"
    );
  return [
    "第三人称单数作主语，频率副词通常放在实义动词前。",
    "先放主语和过去式动词，否定用 did not 加原形。",
    "完成时用 have 或 has 接过去分词。",
    "被动语态用 be 加过去分词，过去完成时用 had 加过去分词。",
    "先找出两部分的主语和谓语，连词放在从句开头。",
  ][i];
}
function accepts(answer, t) {
  const norm = (x) => x.toLowerCase().replace(/[.,]/g, "");
  const candidates = [t];
  const time = t.match(
    / (every (weekend|Friday|day)|last (weekend|night|week)|yesterday|daily|today|this morning|after school|before dinner|now)\.$/i,
  );
  if (time) candidates.push(time[1] + " " + t.slice(0, time.index));
  if (/^(If|When|Although|After|Before|While) .*?, /.test(t))
    candidates.push(t.split(", ").reverse().join(" "));
  const parts = t.split(
    / (?=(?:because|before|when|while|after|if) (?:he|she|they|we|it|the|I|my) )/,
  );
  if (parts.length === 2) candidates.push(parts.reverse().join(" "));
  return candidates.some((x) => norm(x) === norm(answer));
}
window.addEventListener("pagehide", save);
