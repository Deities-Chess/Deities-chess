// Deities Chess · Deity figures
/* ---------- deity figures ---------- */
const VER = "1.2";
const SH = '<ellipse cx="40" cy="95" rx="24" ry="4" fill="#00000030"/>';
const FIG = {
  cupid:
    SH +
    '<path d="M31 52C11 30 5 54 12 65c6 8 16 3 21-4z" fill="#fff" stroke="#e9b8c8" stroke-width="1.5"/><path d="M49 52c20-22 26 2 19 13-6 8-16 3-21-4z" fill="#fff" stroke="#e9b8c8" stroke-width="1.5"/><path d="M14 57q9 2 16-3M16 63q8 0 15-4M66 57q-9 2-16-3M64 63q-8 0-15-4" stroke="#e9b8c8" stroke-width="1.2" fill="none"/><path d="M30 61q10-9 20 0l4 24q-14 6-28 0z" fill="#f2c6a8"/><path d="M29 74q11-5 24 4l-2 8q-12 3-24-1z" fill="#ff8fb5"/><path d="M50 63l8 1" stroke="#f2c6a8" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="42" r="13" fill="#f6d0b4"/><circle cx="34" cy="46.5" r="2.5" fill="#ff9fb0" opacity=".8"/><circle cx="46" cy="46.5" r="2.5" fill="#ff9fb0" opacity=".8"/><circle cx="35.5" cy="41.5" r="1.5" fill="#2a1512"/><circle cx="44.5" cy="41.5" r="1.5" fill="#2a1512"/><path d="M37 47q3 3 6 0" stroke="#2a1512" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M27 41c-2-13 13-17 21-12 6 2 7 8 5 11-3-6-9-7-13-5-4-3-10-1-13 6z" fill="#e0a81c"/><circle cx="30" cy="33" r="3.2" fill="#e0a81c"/><circle cx="37" cy="29" r="3.2" fill="#e0a81c"/><circle cx="45" cy="29" r="3.2" fill="#e8b93a"/><path d="M59 45q15 17 0 36" stroke="#8a4b1c" stroke-width="2.6" fill="none"/><path d="M59 45v36" stroke="#f3e9e4" stroke-width=".9"/><path d="M44 63h25" stroke="#8a4b1c" stroke-width="1.7"/><path d="M68 63c0-3 3-4.5 4.5-2 1.5-2.5 4.5-1 4.5 2 0 3-4.5 5.5-4.5 5.5S68 66 68 63z" fill="#d63a76"/>',
  assassin:
    SH +
    '<path d="M40 18c-16 0-20 18-18 32-4 16-6 32-8 42h52c-2-10-4-26-8-42 2-14-2-32-18-32z" fill="#2c2433"/><path d="M40 18c12 0 18 12 18 28" stroke="#4d4058" stroke-width="3" fill="none"/><path d="M30 41c0-11 20-11 20 0 0 10-6 16-10 16s-10-6-10-16z" fill="#120d16"/><path d="M33.5 42l4 1.2M46.5 42l-4 1.2" stroke="#ff4f4f" stroke-width="2.2" stroke-linecap="round"/><path d="M32 48q8 6 16 0l-1 5q-7 5-14 0z" fill="#5c1622"/><path d="M24 70q16 4 32 0" stroke="#5c1622" stroke-width="3" fill="none"/><path d="M44 74l22-22 2.5 2.5-21 23z" fill="#dfe3ea" stroke="#8f98a6" stroke-width=".8"/><path d="M40.5 70l9 8.5" stroke="#e0a81c" stroke-width="3" stroke-linecap="round"/><path d="M42 77.5l-6 6" stroke="#5a3a22" stroke-width="3.6" stroke-linecap="round"/><circle cx="41.5" cy="78" r="3.6" fill="#3b3044"/>',
  horse:
    SH +
    '<path d="M38 44l-6-8M42 43l2-10M46 45l8-7M35 46l-10-4" stroke="#ffc24a" stroke-width="1.7" stroke-linecap="round"/><path d="M14 57h48q8 0 12-6H56v-2H20q-6 0-6 6z" fill="#555a63"/><path d="M20 49.5h36" stroke="#9aa0a9" stroke-width="2"/><path d="M28 57h24l-4 13H32z" fill="#3c4047"/><path d="M22 70h36l4 10H18z" fill="#555a63"/><path d="M22 70h36" stroke="#7d838c" stroke-width="1.5"/><path d="M30 49c0-13 20-13 20 0" stroke="#ff8a2a" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M30 49c0-13 20-13 20 0" stroke="#ffe08a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M56 20L41 41" stroke="#8a5a32" stroke-width="3.6" stroke-linecap="round"/><rect x="47" y="9" width="17" height="10" rx="2" transform="rotate(35 55.5 14)" fill="#6c717b"/><rect x="47" y="9" width="17" height="3" rx="1.5" transform="rotate(35 55.5 14)" fill="#a2a8b1"/>',
  martyr:
    SH +
    '<ellipse cx="40" cy="17" rx="18" ry="17" fill="#ffe08a33" stroke="#e0a81c" stroke-width="2.5"/><path d="M40 34c-10 0-14 10-14 22l-6 36h40l-6-36c0-12-4-22-14-22z" fill="#f4ece2"/><path d="M44 36c8 4 10 14 10 20l6 36H48z" fill="#ddd1c3"/><path d="M36 41l-2 51M44 41l2 51" stroke="#c0192d" stroke-width="3"/><path d="M38 57l2-9 2 9z" fill="#f2c6a8"/><circle cx="40" cy="28" r="9" fill="#f2c6a8"/><path d="M35.5 28.5q1.5 1.5 3 0M41.5 28.5q1.5 1.5 3 0" stroke="#2a1512" fill="none" stroke-width="1.1"/><path d="M32 22l8-16 8 16q-8-3-16 0z" fill="#f4ece2" stroke="#e0a81c" stroke-width="1.5"/><path d="M40 10v8M37 13h6" stroke="#e0a81c" stroke-width="1.4"/><path d="M17 92c-2-8 4-12 4-18 4 6 6 10 4 18z" fill="#ff8a2a"/><path d="M19.5 92c-1-4 1.5-6 2-9 2 3 3 5 2 9z" fill="#ffd25a"/><path d="M63 92c2-8-4-12-4-18-4 6-6 10-4 18z" fill="#ff8a2a"/><path d="M60.5 92c1-4-1.5-6-2-9-2 3-3 5-2 9z" fill="#ffd25a"/>',
  escort:
    SH +
    '<path d="M64 10v82" stroke="#8a5a32" stroke-width="2.6"/><path d="M60 17l4-13 4 13z" fill="#dfe3ea"/><path d="M28 44h24l4 46H24z" fill="#9aa0a9"/><path d="M42 44h10l4 46H44z" fill="#70757e"/><path d="M40 22c4-10 14-12 18-8-8 0-12 4-14 10z" fill="#c0192d"/><path d="M30 37c0-15 20-15 20 0v7H30z" fill="#bcc2cb"/><path d="M33 36h14" stroke="#2a1512" stroke-width="2.2"/><path d="M40 24v20" stroke="#8d939c" stroke-width="1"/><path d="M13 50h23v20c0 10-8 16-11.5 18C21 86 13 80 13 70z" fill="#2d56c8" stroke="#e0a81c" stroke-width="2"/><path d="M18.5 67v-8l3 3 3-5 3 5 3-3v8z" fill="#e0a81c"/>',
  joker:
    SH +
    '<path d="M22 80h18v14H18zM40 80h18l4 14H40z" fill="#c0192d"/><path d="M40 80h18l4 14H40z" fill="#2d56c8"/><path d="M16 74q6-8 12 0 6-8 12 0 6-8 12 0 6-8 12 0l-4 8H20z" fill="#fff" stroke="#d9cfc4"/><circle cx="40" cy="57" r="14" fill="#fbeee4"/><path d="M30 53l4-4 4 4-4 4zM42 53l4-4 4 4-4 4z" fill="#2a1512"/><path d="M32 62q8 9 16 0" stroke="#c0192d" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M26 61l2-3 2 3-2 3z" fill="#d63a76"/><path d="M26 47C20 35 10 31 6 35c8 2 14 8 18 14z" fill="#c0192d"/><path d="M32 45c0-14 6-26 8-32 2 6 8 18 8 32z" fill="#e0a81c"/><path d="M54 47c6-12 16-16 20-12-8 2-14 8-18 14z" fill="#2d56c8"/><path d="M24 47q16-6 32 0v4q-16-6-32 0z" fill="#5c1622"/><circle cx="6" cy="35" r="3" fill="#e0a81c"/><circle cx="40" cy="12" r="3" fill="#e0a81c"/><circle cx="74" cy="35" r="3" fill="#e0a81c"/>',
};
const figSvg = (k, w) =>
  `<svg class="fg" viewBox="0 0 80 100" ${w ? `width="${w}" height="${w * 1.25}"` : ""} aria-hidden="true">${FIG[k]}</svg>`;
const SHORT = {
  assassin: "Assassin",
  horse: "Horse Smith",
  martyr: "Martyr",
  escort: "Escort",
  cupid: "Cupid",
  joker: "Joker",
};
const FIGPC = { assassin: "r", horse: "n", martyr: "b", escort: "k", cupid: "q", joker: "p" };
