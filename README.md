# SomaLab

**Anatomie funcțională, biomecanică și fiziologia efortului** — platformă educațională interactivă 3D și simulator de evaluare aliniat Standardelor Ocupaționale ANC din România pentru **Instructor de fitness (`COR 342302`)** și **Antrenor de fitness (`COR 342303`)**, construită ca aplicație **100% Offline PWA**.

---

## Funcționalități Principale

- **Atlas Anatomic 3D Interactiv (`<AnatomyViewer />`):**
  - Model musculo-scheletic Open Access derivat din **Z-Anatomy / BodyParts3D** (`public/models/anatomy.glb` comprimat Draco, `826` structuri indexate: `426` mușchi, `210` oase, `190` structuri articulare/burse/tendoane în `src/data/anatomy-catalog.json`);
  - Decodare 100% locală offline (`public/draco/draco_decoder.wasm`), comutare pe 3 straturi (*Mușchi opaci*, *Mușchi semi-transparenți*, *Doar schelet*), selecție la click și evidențiere cromatică automată din lecții și explicațiile testelor grilă.
- **Pre-curs Terminologic (`Modulul 00`) & Glosar Inline (`<Term />`):**
  - `105` termeni fundamentali în `src/data/glossary.json` (definiție ANC + traducere practică din sala de fitness + legături directe către mesh-urile 3D);
  - Componentă `<GlossaryExplorer />` cu filtrare pe 5 categorii și previzualizare 3D integrată, plus tooltip-uri interactive `<Term>` în toate lecțiile `01`–`12`.
- **Programă Unificată în 12 Module (`M01`–`M12`):**
  - Lecții tehnice MDX structurate în: *Nucleul pentru Examenul ANC*, *Traducerea în practică (`<PracticeBridge>`)* și *Debugging Biomecanic & Limite Legale (`<SafetyAlert>`)*;
  - Diagrame vectoriale SVG interactive (sistem osos, sistem muscular, planșă mută 1–10, căi metabolice, plane/axe, simulator de pârghii biomecanice) și grafice fiziologice client-side.
- **Motor de Evaluare Scrisă & Practică ANC:**
  - `<QuizEngine />`: `180` întrebări grilă (`15/modul`: 40% fundamentale, 40% aplicate, 20% capcană) în mod *Antrenament pe modul* (cu aprinderea mușchilor în 3D) și mod *Simulare Examen ANC* (`30` întrebări stratificate aleatorii, cronometru `45:00`, recapitulare greșeli);
  - `<CaseSimulator />`: `12` studii de caz practice în 4 pași decizionali (screening `PAR-Q+`, programare volum/intensitate, selecție regresii și *cueing* tehnic), cu penalizare eliminatorie pentru încălcări critice SSM / competențe legale.
- **100% Offline PWA & Progres Local:**
  - Service Worker Workbox (`@vite-pwa/astro`) care pre-cache-uiește modelul 3D `.glb`, decodorul WASM Draco, toate lecțiile, căutarea instantă `Cmd+K` (`526` intrări) și băncile de evaluare;
  - Progres salvat local în `localStorage` (Dark Mode implicit + comutator Light Mode).

---

## Stivă Tehnologică

- **Framework Static & Content:** [Astro 4](https://astro.build/) + `@astrojs/mdx` (Content Collections validate cu Zod)
- **Interfață & Diagrame Interactive:** [React 18](https://react.dev/) + [Tailwind CSS](https://tailwindcss.com/) + `lucide-react`
- **Motor 3D WebGL:** [Three.js](https://threejs.org/) + `@react-three/fiber` + `@react-three/drei` (Draco + Meshopt)
- **Offline PWA:** `@vite-pwa/astro` (Workbox `generateSW`)

---

## Rulare și Dezvoltare Locală

Necesită **Node.js 20+**.

```bash
# 1. Instalare dependențe
npm install

# 2. Pornire server dezvoltare (copiază automat Draco WASM și regenerează indexul de căutare)
npm run dev

# 3. Validare integritate glosar, meshName 3D și sintaxă MDX
npm run validate

# 4. Verificare TypeScript strictă (astro check) + Build static producție & PWA
npm run build

# 5. Previzualizare locală a build-ului din dist/ (cu Service Worker PWA activ)
npm run preview
```

---

## Publicare cu GitHub Desktop și Activare GitHub Pages

Proiectul este deja inițializat ca repository Git local pe branch-ul `main` și conține workflow-ul oficial [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml), care detectează automat domeniul și sub-calea repository-ului (`BASE_PATH` / `SITE_URL`).

1. Deschide **GitHub Desktop** → **File** → **Add Local Repository...** și selectează folderul proiectului (`SomaLab`).
2. Apasă butonul **Publish repository** din bara de sus (alege numele repository-ului și vizibilitatea; pentru conturile GitHub Free, GitHub Pages necesită de regulă repository **Public**).
3. Deschide pagina repository-ului pe **github.com** → mergi la **Settings** → **Pages** (în meniul din stânga).
4. La secțiunea **Build and deployment** → **Source**, selectează **GitHub Actions** (în loc de *Deploy from a branch*).
5. Mergi în tab-ul **Actions**:
   - Dacă primul push a rulat înainte de activarea opțiunii *GitHub Actions* din pasul 4, deschide workflow-ul **Deploy SomaLab to GitHub Pages** și apasă **Run workflow** (sau re-rulează jobul eșuat).
   - La fiecare commit ulterior trimis din GitHub Desktop pe `main`, site-ul se va reconstrui și publica automat la `https://<utilizator>.github.io/<nume-repo>/`.

---

## Licențiere Dublă și Atribuiri Open Access

Conform fișierului [`LICENSE`](./LICENSE), proiectul aplică o separare strictă între cod și conținut:

- **Codul sursă software** (`src/components/`, `src/layouts/`, `src/lib/`, `src/pages/`, `src/styles/`, `scripts/`): **[GNU General Public License v3.0 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html)**;
- **Conținutul educațional, diagramele și derivatele integrate** (`src/content/`, `src/data/`, `public/models/`): **[Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/)** (geometria 3D din `public/models/anatomy.glb` derivată din Z-Anatomy / BodyParts3D își păstrează drepturile upstream **CC BY-SA 4.0**).

Atribuirile complete (OpenStax, LibreTexts, Z-Anatomy, BodyParts3D/DBCLS, OMS/WHO, PAR-Q+ Collaboration și ANC) sunt documentate în [`ATTRIBUTION.md`](./ATTRIBUTION.md) și pe pagina `/bibliografie/` a aplicației.

> **Declinare a răspunderii:** SomaLab este un proiect exclusiv educațional și necomercial, independent de ANC sau de instituțiile ale căror resurse Open Access sunt citate. Informațiile prezentate nu constituie consult medical, diagnostic clinic, kinetoterapie sau dietetică medicală.
