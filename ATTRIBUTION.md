# Atribuiri, Surse Științifice și Licențe Open Access — SomaLab

Acest document centralizează mențiunile legale de atribuire (*Title, Author, Source, License* — **TASL**) pentru tratatele științifice Open Access, modelele anatomice tridimensionale, ghidurile clinice internaționale și standardele ocupaționale naționale integrate în platforma **SomaLab**.

În conformitate cu fișierul [`LICENSE`](./LICENSE):
- **Codul sursă software** (`src/`, `scripts/`, configurații) este licențiat sub **GNU General Public License v3.0 (GPL-3.0)** — https://www.gnu.org/licenses/gpl-3.0.html.
- **Conținutul educațional, diagramele și derivatele 3D integrate** (`src/content/`, `src/data/`, `public/models/`) sunt distribuite în scop exclusiv educațional și necomercial sub **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)** — https://creativecommons.org/licenses/by-nc-sa/4.0/.

---

## 1. Anatomie Funcțională, Fiziologia Efortului, Metabolism și Nutriție

### 1.1. OpenStax — *Anatomy and Physiology 2e* (Rice University)
- **Titlu:** *Anatomy and Physiology 2e*
- **Autori:** J. Gordon Betts, Kelly A. Young, James A. Wise, Eddie Johnson, Brandon Poe, Dean H. Kruse, Oksana Korol, Jody E. Johnson, Mark Womble, Peter DeSaix (*OpenStax, Rice University, Houston, Texas*)
- **Sursă:** https://openstax.org/details/books/anatomy-and-physiology-2e
- **Licență aplicată în SomaLab:** **CC BY-NC-SA 4.0** ([Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)) *(compatibilă cu licența upstream OpenStax [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) în cadrul colecției necomerciale ShareAlike SomaLab)*
- **Mențiune obligatorie OpenStax:** *Access for free at https://openstax.org.*
- **Contribuție și adaptări în SomaLab:** Sinteză și traducere tehnică în limba română pentru osteologie și artrologie (Cap. 6–9), histologia sarcomerului și contracția musculară (Cap. 10–11), recrutarea unităților motorii și controlul neuromuscular (Cap. 12–15), adaptările cardiorespiratorii (Cap. 19–22) și căile metabolice celulare — ATP-CP, glicoliza anaerobă/aerobă, ciclul Krebs, fosforilarea oxidativă și beta-oxidarea (Cap. 24).

### 1.2. LibreTexts Medicine — *Exercise Physiology & Human Nutrition*
- **Titlu:** *LibreTexts Medicine & Health Libraries — Exercise Physiology & Human Nutrition*
- **Autori:** Contribuitorii proiectului academic *LibreTexts Open Education Resource Project* (University of California, Davis și instituțiile partenere)
- **Sursă:** https://med.libretexts.org/
- **Licență:** **CC BY-NC-SA 4.0** ([Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-nc-sa/4.0/)) / **CC BY 4.0** ([Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/))
- **Contribuție și adaptări în SomaLab:** Modelarea continuumului sistemelor energetice în funcție de durata efortului, pragurile lactat și ventilatorii (`LT1`/`VT1`, `LT2`/`OBLA`), consumul excesiv de oxigen post-efort (`EPOC`), relația Forță–Viteză, balanța energetică, metabolismul macronutrienților și hidratarea în efort.

---

## 2. Atlasul Anatomic 3D (`public/models/anatomy.glb`) și Nomenclatura Morfologică

### 2.1. Z-Anatomy
- **Titlu:** *Z-Anatomy — Open Source Atlas of Human Anatomy*
- **Autori:** **Gauthier Kervyn**, **Marcin Zielinski** și contribuitorii comunității Z-Anatomy
- **Sursă:** https://www.z-anatomy.com/
- **Licență:** **CC BY-SA 4.0** ([Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/))
- **Modificări și derivate în SomaLab:** Utilizarea geometriei musculo-scheletice optimizate în format `.glb` (`public/models/anatomy.glb`), extragerea programatică a celor 826 de noduri/mesh-uri (`426` mușchi, `210` oase, `190` structuri articulare/ligamente), maparea trilingvă (română, latină, engleză) în `src/data/anatomy-catalog.json` și evidențierea dinamică în `<AnatomyViewer />`. *(Notă: fișierul 3D `public/models/anatomy.glb` și nomenclatura structurală direct derivată din Z-Anatomy păstrează drepturile de redistribuire sub licența upstream **CC BY-SA 4.0**).*

### 2.2. BodyParts3D (DBCLS)
- **Titlu:** *BodyParts3D — 3D Structure Database for Anatomical Concepts*
- **Autori:** **Database Center for Life Science (DBCLS)**, Research Organization of Information and Systems (ROIS), Japonia (*Mitsuhashi N., Fujieda K., Tamura T., Kawamoto S., Takagi T., Okubo K. — Nucleic Acids Research, 2009*)
- **Sursă:** https://lifesciencedb.jp/bp3d/
- **Licență:** **CC BY-SA 2.1 Japan** ([Creative Commons Attribution-ShareAlike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)) — compatibilă în aval cu **CC BY-SA 4.0 International** conform regulilor oficiale Creative Commons ShareAlike.
- **Mențiune obligatorie DBCLS:** `"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan."`

### 2.3. Pachetul Web glTF/Draco & Nomenclatura FIPAT
- **Body Anatomy 3D Viewer (`body.glb`):** optimizare web glTF/Draco realizată de **hpfrei** (https://github.com/hpfrei/body-anatomy-3d-viewer) sub licența **CC BY-SA 4.0**.
- **Terminologia Anatomica (TA2):** *Federative International Programme for Anatomical Terminology (FIPAT / IFAA)* — https://fipat.library.dal.ca/ (standard nomenclatural deschis utilizat pentru denumirile latine din `src/data/anatomy-catalog.json`).

---

## 3. Ghiduri Internaționale de Sănătate, Screening Pre-Efort și Prim Ajutor

### 3.1. World Health Organization (WHO)
- **Titlu:** *WHO Guidelines on Physical Activity and Sedentary Behaviour (2020)*
- **Autor:** **World Health Organization** (Organizația Mondială a Sănătății — Geneva, 2020)
- **Sursă:** https://www.who.int/publications/i/item/9789240015128
- **Licență:** **CC BY-NC-SA 3.0 IGO** ([Creative Commons Attribution-NonCommercial-ShareAlike 3.0 IGO](https://creativecommons.org/licenses/by-nc-sa/3.0/igo/))
- **Mențiune obligatorie WHO:** *Adapted for educational purposes from WHO Guidelines on Physical Activity and Sedentary Behaviour, © World Health Organization 2020. WHO is not responsible for the content or accuracy of this translation/adaptation.*
- **Contribuție în SomaLab:** Recomandările de volum săptămânal de activitate fizică aerobă și de întărire musculară pe grupe populaționale, reducerea comportamentului sedentar și pragurile antropometrice de risc cardiometabolic (IMC, circumferința taliei, WHR).

### 3.2. PAR-Q+ Collaboration
- **Titlu:** *The Physical Activity Readiness Questionnaire for Everyone (PAR-Q+)* și *ePARmed-X+*
- **Autori:** **PAR-Q+ Collaboration** (*Darren E. R. Warburton, Norman Gledhill, Veronica K. Jamnik, Roy J. Shephard, Shannon S. D. Bredin*)
- **Sursă:** https://eparmedx.com/
- **Regim de utilizare:** Instrument clinic standardizat de screening pre-efort, reprodus și referențiat în scop educațional pentru instruirea viitorilor instructori și antrenori de fitness în triajul contraindicațiilor absolute și relative (*red flags* medicale) înaintea inițierii programelor de exerciții.

### 3.3. European Resuscitation Council (ERC) — Repere BLS / AED
- **Titlu:** *ERC Guidelines for Resuscitation — Adult Basic Life Support (BLS) and Automated External Defibrillation (AED)*
- **Autor:** European Resuscitation Council (https://www.erc.edu/)
- **Contribuție în SomaLab:** Parametrii standardizați de prim ajutor de bază în sala de fitness (algoritmul DRS-ABC, compresii toracice 30:2 la 100–120/min și 5–6 cm adâncime, utilizarea DEA/AED) integrați în Modulul 12 (SSM și Prim Ajutor).

---

## 4. Cadrul Național de Calificare și Legislație (România)

### 4.1. Autoritatea Națională pentru Calificări (ANC)
- **Documente de referință:** Standardele Ocupaționale naționale aprobate pentru ocupațiile:
  - **Instructor de fitness — COR 342302**
  - **Antrenor de fitness — COR 342303**
- **Autoritate emitentă:** **Autoritatea Națională pentru Calificări (ANC)** — România
- **Sursă oficială:** https://www.anc.edu.ro/
- **Regim juridic:** Documente publice de reglementare profesională în România (domeniu public legislativ/normativ). SomaLab aliniază structura celor 12 module, competențele vizate, întrebările grilă și studiile de caz practice la unitățile de competență din aceste standarde ocupaționale.

### 4.2. Acte Normative Naționale și Europene Referențiate
- **Legea Educației Fizice și Sportului nr. 69/2000** și **Legea Securității și Sănătății în Muncă (SSM) nr. 319/2006** (https://legislatie.just.ro/);
- **Legea nr. 256/2015** privind exercitarea profesiei de dietetician (delimitarea educației nutriționale generale de terapia medicală nutrițională);
- **Legea nr. 310/2021** privind prevenirea și combaterea dopajului în sport — **ANAD** (https://anad.gov.ro/);
- **Regulamentul (UE) 2016/679 (GDPR — Art. 9)** privind protecția datelor cu caracter personal referitoare la starea de sănătate.

---

## 5. Tehnologii Open-Source pentru Randare 3D și Aplicația Web

- **Astro**, **React**, **Tailwind CSS**, **Three.js** (`@react-three/fiber`, `@react-three/drei`) — distribuite sub **MIT License**;
- **Draco 3D Data Compression (`KHR_draco_mesh_compression`)** — © Google LLC, **Apache License 2.0** (https://github.com/google/draco);
- **glTF™ 2.0 Specification** — © The Khronos Group Inc. (https://www.khronos.org/gltf/).

---

## 6. Declinare a Răspunderii și Caracter Exclusiv Educațional

1. **Scop exclusiv educațional și necomercial:** SomaLab este un laborator digital deschis dedicat pregătirii teoretice și practice în domeniul fitnessului. Nicio parte a conținutului educațional licențiat sub **CC BY-NC-SA 4.0** nu poate fi comercializată.
2. **Lipsa afilierii sau a girului oficial (*No Endorsement*):** Integrarea și adaptarea surselor de mai sus nu implică girul, certificarea sau afilierea oficială a proiectului SomaLab cu ANC, OpenStax (Rice University), LibreTexts, OMS/WHO, PAR-Q+ Collaboration, DBCLS sau Z-Anatomy.
3. **Delimitare față de actul medical:** Conținutul platformei nu reprezintă consult medical, diagnostic clinic, prescripție kinetoterapeutică sau dietetică medicală.
