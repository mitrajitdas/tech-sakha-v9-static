# Tech Sakha V9 — Static Website (Publish Karne Ke Liye Ready)

Ye Tech Sakha website (V9 design) ka **static copy** hai — plain HTML, CSS aur
JavaScript. Koi build step nahi, koi server nahi, koi framework nahi. Is folder
ko seedha publish kar sakte ho.

## Files

| File | Kya hai |
|---|---|
| `index.html` | Homepage — hero, marquee, differentiators, live demo, problem/solution, Seekho tabs, services teaser, How It Works, results, testimonials, booking, FAQ, Free Library, CTA |
| `services.html` | 14 services + filters + Live Price Builder (presets ke saath) |
| `resources.html` | 11 YouTube resource videos (thumbnails YouTube se) + free downloads |
| `prompts.html` | 10 AI video prompts — free wale copy/download, premium locked |
| `styles.css` | Poori site ki styling (shared) |
| `app.js` | Saara interaction — dot-field, deck scroll, tabs, slider, booking, builder (shared) |
| `images/` | Tech Sakha logo + Simran ki profile photo |

## Publish kaise karein — 3 tareeke

### 1. Netlify Drop (sabse easy, 1 minute)
1. https://app.netlify.com/drop kholo (free account bana lo agar nahi hai).
2. Is poora folder ko drag karke browser window me chhodo.
3. Netlify ek live link de dega (jaise `tech-sakha.netlify.app`). Bas — site live hai.

### 2. Vercel
1. https://vercel.com pe free account banao.
2. **Option A (drag-drop):** Vercel dashboard → "Add New → Project" → is folder ko upload karo.
3. **Option B (CLI):** Terminal me is folder ke andar `npx vercel` chalao, questions ke jawab do.
4. Deploy hote hi live link milega.

### 3. GitHub Pages (free, apna domain bhi laga sakte ho)
1. GitHub pe ek naya public repository banao (jaise `tech-sakha-site`).
2. Is folder ki saari files us repo me upload karo (main branch).
3. Repo → **Settings → Pages** → Source: "Deploy from a branch" → Branch: `main`, Folder: `/ (root)` → Save.
4. Kuch der me site live: `https://<tumhara-username>.github.io/tech-sakha-site/`.

## Ek honest note — booking aur Free Call

Ye static site hai, isme **koi server ya database nahi hai**. Isliye:

- **Booking form** aur **Free Call form** details ko kahin save nahi karte.
  Form bhar ke submit karne pe wo **WhatsApp** khol dete hain
  (84579 99887) jisme saari details pehle se likhi hoti hain — visitor ko bas
  Send dabana hai. Aapko booking WhatsApp pe mil jayegi.
- **Admin panel** is static copy me nahi hai. Admin, bookings aur YouTube
  stats sync ke liye alag se live Next.js site hai:
  https://tech-sakha-7eah.vercel.app/admin

## Prices ka rule

Saare prices **starting prices** hain — har price ke aage **+** hai
(jaise ₹10,000+). Monthly Video Pack ka price kabhi number me nahi hota —
sirf "Discuss Karke".

## Kya-kya exact V9 jaisa hai

- Homepage background pale lavender `#F6F3FA`, baaki pages warm cream `#FBF6EE`
- Font **Archivo** (Google Fonts), h1 weight 900
- Selection frame — 7.5 second loop, solid 2px `#7C3AED`, sirf headline ke around
- Mobile card decks — cards 82/93/104/115/126 px pe stick hote hain, 11px peek
- Section headings 30px, left-aligned
- Results numbers 46px desktop
- Seekho tabs har 18 second me badalte hain
- Stats: 2,530 subscribers · 3,12,075 views · 98,288 top video views
