/**
 * NHƯ THẬT — harness chụp màn hình + đo FPS, lặp lại y chang trước/sau.
 * Chạy: node nhu-that/chup.mjs truoc   (hoặc: sau)
 * Ghi ảnh vào nhu-that/truoc-1.png ... và đo 200 khung, lấy số giữa.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const mode = process.argv[2] || 'truoc';
const source = process.env.JTTS_SOURCE || '../src';
let randomState = 0x51f15eED;
Math.random = () => {
  randomState = (randomState * 1664525 + 1013904223) >>> 0;
  return randomState / 4294967296;
};
const resetRandom = () => { randomState = 0x51f15eED; };
const outDir = __dirname;
fs.mkdirSync(outDir, { recursive: true });

const { createCanvas } = await import('@napi-rs/canvas');
const { Game } = await import(`${source}/game/game.js`);
const { defaultSave } = await import(`${source}/game/save.js`);
const { renderScene } = await import(`${source}/art/scene.js`);

const W = 1600, H = 900, T = 1.7;

function makeGame(seed = 11, charId = 'frog') {
  const canvas = createCanvas(W, H);
  const stubSave = { data: defaultSave(), save() {} };
  stubSave.data.unlocked = { frog: true, chicken: true, cheesus: true, pig: true, error404: true };
  stubSave.data.upgrades[charId] = {};
  const game = new Game({ canvas, save: stubSave, audio: null });
  game.setQuality('high');
  game.resize(W, H, 1);
  game.setCharacter(charId, stubSave.data.upgrades);
  game.startRun(seed);
  return { game, canvas };
}

function padAhead(game, minX) {
  for (const chunk of [...game.world.chunks.values()].sort((a, b) => a.x0 - b.x0)) {
    for (const pad of chunk.pads) if (pad.support && pad.x > minX) return pad;
  }
  return null;
}

function frameLikePlayer(game) {
  game.camera.x = game.player.x + game.camera.vw * 0.14;
  game.camera.y = game.player.y + game.camera.vh * 0.16;
  game.camera.zoom = game.camera.baseZoom;
}

const shots = [
  {
    name: `${mode}-1`, // góc người chơi hay thấy: lab giữa chuyến bay
    setup(game) {
      game.state = 'fly';
      const pad = padAhead(game, 2200) || padAhead(game, 0);
      game.player.x = pad.x - 260; game.player.y = pad.y - 420;
      game.player.vx = 1050; game.player.vy = -180;
      game.score.updateMax(game.player.x);
      game.score.combo = 7; game.score.comboTimer = 2; game.score.tierIndex = 2;
      game.particles.burst(game.player.x - 60, game.player.y, 30, { colour: ['#ffd93b', '#7ee8ff'], speed: 300, life: 0.7, glow: true });
      frameLikePlayer(game);
    },
  },
  {
    name: `${mode}-2`, // góc cận nhân vật chính
    setup(game) {
      game.state = 'fly';
      const pad = padAhead(game, 2200) || padAhead(game, 0);
      game.player.x = pad.x - 260; game.player.y = pad.y - 420;
      game.player.vx = 1050; game.player.vy = -180;
      game.score.updateMax(game.player.x);
      game.camera.x = game.player.x; game.camera.y = game.player.y;
      game.camera.zoom = 1.9; // cận: nhân vật chiếm ~1/3 màn hình
    },
  },
  {
    name: `${mode}-3`, // góc xa: biên giới sao, thấy đường chân trời + 3 lớp
    setup(game) {
      game.state = 'fly';
      const metres = 16000;
      game.score.maxX = game.score.startX + metres * 18;
      game.world.ensure(game.score.maxX + 3600);
      const pad = padAhead(game, game.score.maxX) || padAhead(game, 0);
      game.player.x = pad.x - 380; game.player.y = pad.y - 620;
      game.player.vx = 1900; game.player.vy = -260;
      game.score.updateMax(game.player.x);
      game.lastRegion = 'star';
      game.player.boosts = 4; game.player.maxBoosts = 5;
      frameLikePlayer(game);
    },
  },
  {
    name: `${mode}-4`, // góc bệ phóng: điểm bắt đầu mọi chuyến bay
    setup(game) {
      game.state = 'launch';
      game.time = 1.2; game.launchPower = 0.52; game.launchHeld = true;
      game.player.launched = false; game.player.animState = 'launch';
      game.score.maxX = game.player.x;
      frameLikePlayer(game);
    },
  },
];

const camLog = [];
for (const s of shots) {
  resetRandom();
  const { game, canvas } = makeGame(11, 'frog');
  s.setup(game);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  renderScene(ctx, game, W, H, T, 'high', {});
  const file = path.join(outDir, `${s.name}.png`);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  camLog.push(
    `| ${s.name} | cam.x=${game.camera.x.toFixed(0)} cam.y=${game.camera.y.toFixed(0)} zoom=${game.camera.zoom.toFixed(3)} vw=${game.camera.vw.toFixed(0)} vh=${game.camera.vh.toFixed(0)} player=(${game.player.x.toFixed(0)},${game.player.y.toFixed(0)}) region=${game.region.id} |`
  );
  console.log('wrote', path.relative(root, file));
}

// ---- đo FPS: vẽ 200 khung liên tục, đọc 1 điểm ảnh sau mỗi khung, lấy số giữa
function measureFps(label, setup) {
  resetRandom();
  const { game, canvas } = makeGame(11, 'frog');
  setup(game);
  const ctx = canvas.getContext('2d');
  const times = [];
  for (let i = 0; i < 200; i++) {
    const t0 = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    renderScene(ctx, game, W, H, T + i * 0.016, 'high', {});
    ctx.getImageData(800, 450, 1, 1); // ép card đồ hoạ làm xong
    times.push(performance.now() - t0);
  }
  times.sort((a, b) => a - b);
  const med = times[Math.floor(times.length / 2)];
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  console.log(`${label}: median ${med.toFixed(2)} ms (${(1000 / med).toFixed(1)} fps) · avg ${avg.toFixed(2)} ms (${(1000 / avg).toFixed(1)} fps)`);
  return { med, avg };
}
const fpsLab = measureFps('FPS lab (góc 1)', shots[0].setup);
const fpsStar = measureFps('FPS star (góc 3)', shots[2].setup);

fs.writeFileSync(path.join(outDir, 'goc-chup.md'),
  `# Góc chụp (dùng lại y chang trước/sau)\n\n| Ảnh | Camera |\n| --- | --- |\n${camLog.join('\n')}\n\n- truoc/sau-1: góc người chơi hay thấy — lab giữa chuyến bay, camera theo đúng cách game thật (player lệch trái, chừa chỗ nhìn đường bay).\n- truoc/sau-2: góc cận nhân vật — camera đặt thẳng vào player, zoom 1.9.\n- truoc/sau-3: góc xa — biên giới sao, zoom base (wide), thấy 3 lớp cảnh + đường chân trời.\n- truoc/sau-4: bệ phóng lúc tích lực.\n\n## FPS (CPU canvas, 1600x900, high, 200 khung, số giữa)\n\n- Lab (góc 1): median ${fpsLab.med.toFixed(2)} ms (${(1000 / fpsLab.med).toFixed(1)} fps), avg ${fpsLab.avg.toFixed(2)} ms\n- Star (góc 3): median ${fpsStar.med.toFixed(2)} ms (${(1000 / fpsStar.med).toFixed(1)} fps), avg ${fpsStar.avg.toFixed(2)} ms\n\n> Đo bằng CPU canvas (không GPU) nên số thấp hơn trình duyệt thật. Chỉ dùng để so sánh trước/sau trên cùng máy.\n`);
console.log('wrote nhu-that/goc-chup.md');
