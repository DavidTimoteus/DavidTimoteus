// scripts/validate.js — quality gate untuk README profil dan generator SVG.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const errors = [];

function expect(condition, message) {
  if (!condition) errors.push(message);
}

const START = "<!--LANG-STATS-START-->";
const END = "<!--LANG-STATS-END-->";
expect(readme.includes(START) && readme.includes(END), "Marker statistik bahasa tidak lengkap");
expect(
  readme.indexOf(START) < readme.indexOf(END),
  "Urutan marker statistik bahasa salah"
);

[
  "## Selected Work",
  "## Stack Utama",
  "## Current Focus",
  "## Portofolio & CV",
  "## Terhubung",
  "## Statistik & Otomasi",
].forEach((heading) => expect(readme.includes(heading), `Bagian tidak ditemukan: ${heading}`));

expect(readme.includes("kconkdeveloper@gmail.com"), "Email otoritatif tidak ditemukan");
expect(!readme.includes("detimotea"), "Email lama masih ada");
expect(!readme.includes("readme-typing-svg.demolab.com"), "Animasi typing masih ada");
expect(!readme.includes("19 Repos"), "Jumlah repositori statis masih ada");
expect(!readme.includes("PWA-MyDuit"), "Nama repo lama PWA-MyDuit masih ada");
expect(!readme.includes("Jhar-Ajharan"), "Nama repo lama Jhar-Ajharan masih ada");
expect(readme.includes("bukan indikator keahlian"), "Label komposisi bahasa belum jelas");

for (const match of readme.matchAll(/<img[^>]+src="([^"]+)"/g)) {
  const src = match[1];
  if (/^https?:\/\//.test(src)) continue;
  expect(fs.existsSync(path.join(root, src)), `Gambar lokal tidak ditemukan: ${src}`);
}

for (const file of [
  "scripts/update-language-stats.js",
  "scripts/generate-profile-visuals.js",
]) {
  const result = spawnSync(process.execPath, ["--check", path.join(root, file)], {
    encoding: "utf8",
  });
  expect(result.status === 0, `Sintaks JS gagal: ${file}\n${result.stderr}`);
}

if (errors.length) {
  console.error(`GAGAL — ${errors.length} masalah:`);
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(1);
}
console.log("LOLOS — quality gate profil GitHub");
