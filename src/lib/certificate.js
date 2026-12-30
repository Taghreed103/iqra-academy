// Draws the celebration certificate on a canvas (1600 x 1200) so it can be saved and shared as a picture.
const W = 1600, H = 1200
const C = { green: '#006643', deep: '#012E1F', gold: '#FFA100', cta: '#B54708', mint: '#F0FDF4', soft: '#D7F2E4', ink: '#111827', ink2: '#4B5563' }
const F = '"Thmanyah Sans"'
const pic = (n) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `./img/${n}.webp` })

function star(x, cx, cy, r, fill, points = 8, inner = 0.72) {
  x.beginPath()
  for (let i = 0; i < points * 2; i++) { const a = (Math.PI / points) * i - Math.PI / 2, q = i % 2 ? r * inner : r; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q) }
  x.closePath(); x.fillStyle = fill; x.fill()
}
function box(x, l, t, w, h, r) { x.beginPath(); x.roundRect(l, t, w, h, r) }
/** Largest size that keeps the text inside `max` pixels. */
function fit(x, text, weight, size, max, min = 34) { do { x.font = `${weight} ${size}px ${F}`; if (x.measureText(text).width <= max) break; size -= 2 } while (size > min); return size }

export async function drawCertificate(canvas, { name, what, girl, avatar, ar, date }) {
  await Promise.all([400, 700, 900].map((w) => document.fonts.load(`${w} 40px ${F}`, 'شهادة Iqra')))
  const [cup, mushaf, badge, face] = await Promise.all(['3d-trophy', '3d-mushaf', '3d-badge', avatar].map(pic))
  canvas.width = W; canvas.height = H
  const x = canvas.getContext('2d'); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  // frame
  x.fillStyle = C.green; x.fillRect(0, 0, W, H)
  x.save(); x.globalAlpha = .16; for (let i = 0; i < W; i += 80) for (let k = 0; k < H; k += 80) star(x, i + 40, k + 40, 22, C.gold); x.restore()
  box(x, 56, 56, W - 112, H - 112, 56); x.fillStyle = '#FFFFFF'; x.fill()
  box(x, 78, 78, W - 156, H - 156, 42); x.lineWidth = 6; x.strokeStyle = C.gold; x.stroke()
  // soft glow and confetti behind the cup
  const g = x.createRadialGradient(W / 2, 400, 40, W / 2, 400, 520); g.addColorStop(0, C.soft); g.addColorStop(1, 'rgba(255,255,255,0)')
  x.save(); box(x, 84, 84, W - 168, H - 168, 38); x.clip(); x.fillStyle = g; x.fillRect(0, 0, W, 960)
  const conf = [[190, 330, 0], [300, 220, 1], [470, 330, 2], [210, 500, 1], [480, 240, 0], [560, 420, 1], [1410, 330, 1], [1300, 220, 0], [1130, 330, 1], [1390, 500, 2], [1120, 240, 1], [1040, 420, 0], [150, 640, 2], [1450, 640, 0]]
  conf.forEach(([cx, cy, k], i) => { x.save(); x.translate(cx, cy); x.rotate(i * .9); x.fillStyle = [C.gold, C.green, C.cta][k]; if (i % 3 === 0) star(x, 0, 0, 20, x.fillStyle, 5, .45); else { box(x, -16, -6, 32, 12, 5); x.fill() } x.restore() })
  x.restore()
  // brand
  const brand = ar ? 'أكاديمية اقرأ' : 'Iqra Academy'
  x.font = `900 40px ${F}`; const bw = x.measureText(brand).width
  if (mushaf) x.drawImage(mushaf, ar ? W / 2 + bw / 2 - 26 : W / 2 - bw / 2 - 50, 108, 76, 76)
  x.fillStyle = C.green; x.fillText(brand, W / 2 + (ar ? -42 : 42), 160)
  // cup with the learner's avatar on one side and a medal on the other
  if (cup) x.drawImage(cup, W / 2 - 160, 196, 320, 320)
  const disc = (im, cx, cy, r) => { if (!im) return; x.beginPath(); x.arc(cx, cy, r + 12, 0, 7); x.fillStyle = C.gold; x.fill(); x.beginPath(); x.arc(cx, cy, r + 5, 0, 7); x.fillStyle = '#FFF'; x.fill(); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = C.soft; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.drawImage(im, cx - r, cy - r, r * 2, r * 2); x.restore() }
  disc(face, ar ? 1240 : 360, 390, 96)
  if (badge) x.drawImage(badge, (ar ? 360 : 1240) - 110, 280, 220, 220)
  // ribbon banner
  const ry = 540, rh = 124, rw = 880, l = (W - rw) / 2
  x.fillStyle = C.deep
  for (const s of [-1, 1]) { const e = W / 2 + s * (rw / 2); x.beginPath(); x.moveTo(e - s * 50, ry + 30); x.lineTo(e + s * 110, ry + 30); x.lineTo(e + s * 66, ry + 30 + rh / 2); x.lineTo(e + s * 110, ry + 30 + rh); x.lineTo(e - s * 50, ry + 30 + rh); x.closePath(); x.fill() }
  box(x, l, ry, rw, rh, 20); x.fillStyle = C.green; x.fill(); box(x, l + 10, ry + 10, rw - 20, rh - 20, 14); x.lineWidth = 3; x.strokeStyle = C.gold; x.stroke()
  x.fillStyle = '#FFFFFF'; const title = ar ? (girl ? 'شهادة تقدير للبطلة' : 'شهادة تقدير للبطل') : 'Certificate of Achievement'
  fit(x, title, 900, 62, rw - 90); x.fillText(title, W / 2, ry + 84)
  // name and achievement
  x.fillStyle = C.cta; fit(x, name, 900, 112, 1240); x.fillText(name, W / 2, 800)
  x.fillStyle = C.ink2; x.font = `400 40px ${F}`; x.fillText(ar ? (girl ? 'مبروك عليكي! أتممتِ حفظ' : 'مبروك عليك! أتممتَ حفظ') : 'Congratulations on memorising', W / 2, 872)
  x.fillStyle = C.green; fit(x, what, 900, 76, 1240); x.fillText(what, W / 2, 962)
  // footer
  x.strokeStyle = C.soft; x.lineWidth = 3; x.beginPath(); x.moveTo(220, 1002); x.lineTo(W - 220, 1002); x.stroke()
  x.fillStyle = C.ink; x.font = `700 32px ${F}`; x.fillText(ar ? 'اللهم اجعل القرآن ربيع قلوبنا' : 'May the Quran be the spring of our hearts', W / 2, 1050)
  x.fillStyle = C.ink2; x.font = `400 25px ${F}`; x.fillText(`${date}  ·  iqra-academy-one.vercel.app  ·  ${ar ? 'شهادة تشجيعية وليست إجازة بالسند' : 'An encouragement certificate, not an Ijazah'}`, W / 2, 1096)
}
export const toBlob = (canvas) => new Promise((r) => canvas.toBlob(r, 'image/png'))
