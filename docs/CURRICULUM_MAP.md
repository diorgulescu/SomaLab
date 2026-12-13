# Harta Curriculumului Unificat — SomaLab (`CURRICULUM_MAP`)

> **Platformă:** SomaLab — Formare interactivă 3D și certificare în fitness  
> **Aliniere ocupațională (România — ANC, Nivel 4):** **Instructor de fitness (`COR 342302`)** & **Antrenor de fitness (`COR 342303`)**  
> **Aliniere științifică Open Access:** *OpenStax Anatomy & Physiology 2e* (CC BY 4.0), *LibreTexts Exercise Physiology* (CC BY 4.0), *WHO Physical Activity & Nutrition Guidelines* (CC BY-NC-SA 3.0 IGO), *PAR-Q+* & *ERC Basic Life Support (BLS/AED)*  
> **Sursă de date asociată:** [`docs/curriculum-master.json`](./curriculum-master.json) & [`src/data/anatomy-catalog.json`](../src/data/anatomy-catalog.json)

---

## 1. Analiza Integrală a Materialelor Brute din `raw-materials/`

Au fost analizate integral toate cele **7 fișiere** din directorul `raw-materials/`: **4 manuale PDF** (însumând **488 pagini PDF**) și **3 planșe anatomice JPG** (procesate prin viziune/OCR pentru extragerea completă a etichetelor, valorilor numerice, relațiilor vizuale și erorilor tipografice).

### 1.1. Cuprinsul și Ideile Centrale din cele 4 Documente PDF

*(Notă de citare: `PDF p. X` indică pagina fizică din fișierul PDF, iar `doc p. Y` numărul tipărit în subsolul paginii.)*

#### A. `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf` (187 pagini PDF; `doc pp. 2–183`)
- **Cuprins extras pe capitole:**
  - **Introducere & Cuvânt înainte** (`PDF pp. 3–5`): prezentarea cursului (Richmond Bachia, Școala Fitness Scandinavia).
  - **Cap. 1 — Aparatul locomotor** (`PDF pp. 6–13` / `doc pp. 2–9`): componenta pasivă vs. activă; cele ~206 oase și 6 funcții ale scheletului; oase lungi (diafiză, epifize, metafiză), scurte și plate; compoziția osului (`65%` hidroxiapatită, `25%` colagen tip I, `2%` proteine necolagenice, `10%` apă); os compact (osteon, canale Havers/Volkmann) vs. spongios; celulele osoase (*osteoprogenitoare, osteoblaste, osteocite, osteoclaste* reglate de PTH, calcitonină, vit. D) și ciclul de remodelare osoasă.
  - **Cap. 2 — Articulațiile** (`PDF pp. 14–17` / `doc pp. 10–13`): ~360 articulații; clasificare în sinartroze (fixe), amfiartroze (semimobile) și diartroze sinoviale mobile (Tabel 2.1: trohleară, condiliană, artrodie/plană, în șa, elipsoidală, enartroză/sferoidală); cartilaj hialin avascular, capsulă, lichid sinovial, ligamente vs. tendoane.
  - **Cap. 3 — Mușchii** (`PDF pp. 18–37` / `doc pp. 14–33`): mușchiul striat scheletic (~40% din greutatea corporală, ~250 mil. fibre); celulele satelit, hipertrofia vs. hiperplazia, reglarea hormonală (testosteron, HGH, IGF-1, MGF, insulină) și inhibitorie (miostatina); epimisium/perimisium/endomisium; sarcomerul (actină, miozină, linii Z, benzi A/I, zona H) și **legea plasticității Borelli / Weber-Fick**; clasificarea mușchilor după 8 criterii (inclusiv uni- vs. biarticulari); joncțiunea neuromusculară, ciclul punților transversale, unitatea motorie (`1:5` la `1:2000–3000`), fibrele Tip I / IIa / IIb [IIx], regimurile de contracție (Tabel 3.2 Wirhed) și **curba Forță–Viteză Hill** (excentric `+20–30%`).
  - **Cap. 4 — Sistemele energetice** (`PDF pp. 38–44` / `doc pp. 34–40`): `1 kcal = 4,186 kJ`; rezerve bazale ATP (`2,5 g/kg`, ~1 s); sistemul anaerob alactacid (`PC + ADP <-> C + ATP`, autonomie `4–10 s`); sistemul anaerob lactacid (glicoliza în 10 reacții, `2–3 ATP`, optim `20–40 s`, până la `120 s`); sistemul aerob (ciclul Krebs, beta-oxidarea, dezaminarea BCAA, mixul glucoză/AGL în Tabelul 4.3); continuumul energetic (`10 s` -> `120 min`) și **Coeficientul Respirator** (`QR = VCO2 / VO2`: `1,0` glucide, `0,7` lipide, `~0,8` repaus).
  - **Cap. 5 — Aparatul cardiorespirator** (`PDF pp. 45–62` / `doc pp. 41–58`): anatomia pulmonară, volumele respiratorii (`VC = 500 mL`, `CV = 4–5 L` bărbați / `2,5–3,5 L` femei), mușchii inspiratori și expiratori (Tabel 5.1); inima, sistemul excitoconductor (`SA -> AV -> His -> Purkinje`), compoziția sângelui (`55%` plasmă, `45%` hematocrit), debitul cardiac `Q = VS × FC` (`~5 L/min` repaus), tensiunea arterială (`120/80 mmHg`), zonele FC Weineck (Tabel 5.2), `VO2max` (`3,5 mL/kg/min = 1 MET` repaus, ecuația Fick, testul Cooper 12 min) și pragul anaerob (`~4 mmol/L` lactat).
  - **Cap. 6 — Sistemul endocrin** (`PDF pp. 63–66` / `doc pp. 59–62`) & **Cap. 7 — Sistemul nervos** (`PDF pp. 67–71` / `doc pp. 63–67`): axa hipotalamo-hipofizară, tiroidă, paratiroide, suprarenale, pancreas, gonade; neuron, SNC și echilibrul vegetativ simpatic (`C8–L2`) vs. parasimpatic (vag / `S2–S5`).
  - **Cap. 8 — Biomecanică și postură** (`PDF pp. 71–107` / `doc pp. 67–103`): planuri, axe și goniometrie articulară completă (șold, genunchi, gleznă, umăr cu ritmul scapulo-humeral `0–60–120–180°`, cot, pumn); pârghii osoase de gradul I, II și III, legile lui Newton, inerția D'Alembert; coloana vertebrală (`33–34` vertebre, **indicele Delmas `R = N² + 1 = 10`**), presiunea intradiscală Cailliet (*culcat < ortostatism < așezat!*) și presiunea intraabdominală Zatsiorsky (`-40%` compresie); Sistemul Tonic Postural (STP), **paramorfisme** (funcționale) vs. **dismorfisme** (structurale — trimitere medicală!), testul **Sit-and-Reach** și **Testul lui Thomas**.
  - **Cap. 9 — Nutriție și sport** (`PDF pp. 108–175` / `doc pp. 104–171`): digestia și absorbția; proteine (`4 kcal/g`, VB, scor chimic, `0,8–2,2 g/kg`), glucide (`4 kcal/g`, cetogeneză, tabele extinse de Indice Glicemic `pp. 122–128`, Sarcină Glicemică, maltodextrine `DE 20–24`), lipide (`9 kcal/g`, `<10%` saturate), apă (`2000–2400 mL/zi`, reziduu fix), vitamine, radicali liberi (ROS) și minerale; **limita de competență a antrenorului** (nu prescrie diete medicale!), `TDEE = BMR + TID + AEE`, Harris-Benedict și LAF; hidratare, resinteza glicogenului (Ivy 1988), ergogenice (creatină, cofeină, bicarbonat, L-carnitină) și analiza critică a dietelor populare (PSMF, Scarsdale, Zone, Atkins, Dukan, Paleo).
  - **Bibliografie, Cuprins și Anexe vizuale** (`PDF pp. 176–187`).
- **Idei centrale:** Fundamentarea anatomică, biomecanică, fiziologică și nutrițională a exercițiului fizic, cu accent pe protejarea coloanei/articulațiilor și pe respectarea graniței dintre fitness și actul medical/dietetic.

---

#### B. `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf` (214 pagini PDF; `doc pp. 1–208`)
- **Cuprins extras pe capitole:**
  - **Cap. 1 — Comunicare eficientă și Anamneza** (`PDF pp. 6–17` / `doc pp. 5–16`): modelul Mehrabian (`7%` verbal, `38%` paraverbal, `55%` non-verbal), evitarea „ceții cognitive”, etica relației 1-la-1 și **Fișa completă de Anamneză** pe 5 pagini cu clauză GDPR.
  - **Cap. 2 — Greutatea, compoziția corporală, structura fizică** (`PDF pp. 18–34` / `doc pp. 17–33`): fluctuații ponderale, IMC (tabele OMS), indicele constituției morfologice (`înălțime/10 - încheietură`), perimetre și WHR (praguri talie `>=88 cm` femei / `>=102 cm` bărbați; WHR `>0,80` / `>0,95`), **plicometrie Harpenden** (`10 g/mm²`, 4 pliuri Durnin-Womersley) și **bioimpedanță tetrapolară (BIA)**.
  - **Cap. 3 — Teoria antrenamentului** (`PDF pp. 35–51` / `doc pp. 34–45`): Sindromul General de Adaptare (Selye), supracompensația, supraantrenamentul (OTS — Tabel 3.1), cele 6 principii (supraîncărcare DeLorme, SAID, individualizare, triunghiul ARA, frecvența de menținere, reversibilitate), periodizarea (macro-, mezo-, microciclu) și variabilele cantitative (Volum, Intensitate — Cooper, Karvonen, Tanaka `208 - 0,7 × vârstă`, Londeree, Densitate, coduri de frecvență `2-1-3-1`).
  - **Cap. 4 — Antrenamente funcționale integrate (FST)** (`PDF pp. 52–68` / `doc pp. 46–62`): Axioma lui Beevor (*„creierul nu cunoaște mușchii, doar mișcările”*), școlile Gray/Boyle/Sonnon, comparația Bodybuilding vs. Funcțional (Tabel 4.1), cele 11 componente ale fitnessului și **studiul de caz periodizat pe 52 săptămâni** („John, 52 ani, +20 kg, postură cifotică”).
  - **Cap. 5 — Exerciții funcționale: Exemple** (`PDF pp. 69–101` / `doc pp. 63–95`): **20 fișe ilustrate** cu regresii și progresii (14 pe Swiss/Oval Ball, 3 pe Coreboard, 3 cu gantere).
  - **Cap. 6 — Tehnica și didactica principalelor exerciții** (`PDF pp. 102–133` / `doc pp. 96–127`): exerciții multiarticulare de bază vs. monoarticulare complementare, **39 fișe tehnice** pe 9 regiuni musculare și **Decalogul didactic în 10 pași** (canalele VAK, set de probă, feedback tip sandwich).
  - **Cap. 7 — Cardio Fitness** (`PDF pp. 134–143` / `doc pp. 128–137`): zone cardio, 9 factori care modifică relația FC–VO2 și analiza biomecanică/clinică a celor **7 aparate cardio** (bicicletă verticală, bandă — pompa plantară Lejars, stepper, rower, eliptică, recumbent, ergometru brațe X-Top).
  - **Cap. 8 — Antrenament de tip Circuit** (`PDF pp. 144–175` / `doc pp. 138–169`): **36 programe progresive** în 3 sisteme: **CFT** (`FCC 1–7`, `FCV 1–7`), **MCT** (`CCT 1–5`, `PHA 1–4` Peripheral Heart Action pentru retur venos/limfatic, `SR 1–3` Spot Reduction) și **ACT** (`TDT` Top-Down-Top și `DTD` Down-Top-Down).
  - **Cap. 9 — Hipertrofia** (`PDF pp. 176–191` / `doc pp. 170–185`): 6 adaptări biologice, **6 tehnici de intensificare** (Piramidal, Excentric `110–120%`, Super Slow, Stripping/Drop Set, Rest-Pause `15–20 s`, Superset/Triset/Set Gigant), **4 programe pe niveluri** și sistemul **Ian King** pe 6 tipare de mișcare (echilibru `1:1` împins:tras).
  - **Cap. 10 — Bazele fiziologice și metodologice ale stretchingului** (`PDF pp. 192–206` / `doc pp. 186–200`): dovezi vs. mituri (nu previne DOMS; staticul intens pre-efort scade forța explozivă!), fusurile neuromusculare vs. organele Golgi (OTG), cele **5 metode** (Balistic, Dinamic-Controlat, Static Pasiv, Static Activ Bob Anderson, **PNF Kabat**: Hold-Relax, Contract-Relax, CRAC).
- **Idei centrale:** Metodologia aplicată a evaluării clientului, predarea tehnică standardizată și programarea progresivă pentru forță, hipertrofie, antrenament funcțional, cardio, circuit și mobilitate.

---

#### C. `MANUAL CIF CALIFICARE CAPITOL GROUP FITNESS .pdf` (32 pagini PDF; `doc pp. 1–31`)
*(Notă tehnică: fișierul din `raw-materials/` are un spațiu înaintea extensiei `.pdf`, păstrat exact în referințele JSON.)*
- **Cuprins extras pe secțiuni:**
  - **Arhitectura și pedagogia clasei de grup** (`PDF pp. 2–9` / `doc pp. 1–8`): structura în 3 părți (Încălzire `5–10 min`, Parte principală, Revenire/Stretching), amenajarea sălii și distanțele de siguranță, briefingul pre-clasă, protocolul în 6 pași de predare din mers și cele 3 formate: **Sincron**, **Interval de timp** și **Stații / Bootcamp**.
  - **Tabata, HIIT/HIT și Circuit de grup** (`PDF pp. 10–22` / `doc pp. 9–21`): protocolul Tabata (`20 s` efort / `10 s` pauză × `8` runde = `4 min`, tempo muzical `132–138 BPM`), **7 diagrame vizuale complete de clase** (`PDF pp. 12–18`: Tabata bodyweight, Kettlebell Bootcamp `4×60"/20"`, blocuri cu mingi medicinale + `5' CARDIO`, Macro-Circuit cu 8 stații × `60"` × 4 runde), HIIT vs. HIT (raport `2:1`, EPOC) și circuit full-body cu 12 exerciții.
  - **Încălzirea și Revenirea în grup** (`PDF pp. 22–32` / `doc pp. 21–31`): 2 variante complete de încălzire colectivă și 2 rutine de stretching la saltea (8 și 6 exerciții; regulă obligatorie pentru gambe când săriturile depășesc `10%` din clasă).
- **Idei centrale:** Conducerea sigură, fluentă și motivantă a grupurilor eterogene prin organizare spațială, muzică (BPM), cronometrare pe intervale și regresii/progresii simultane.

---

#### D. `MANUAL CIF CALIFICARE CAPITOL MARKETING SI BUSINESS.pdf` (55 pagini PDF; `doc pp. 1–54`)
- **Cuprins extras pe capitole:**
  - **Cap. 1–2 (`PDF pp. 4–9`):** Cei 7 piloni ai autopromovării în fitness, poziționarea de nișă, identitatea vizuală (logo, culori) și protecția mărcii.
  - **Cap. 3–5 (`PDF pp. 10–24`):** Website/blog WordPress, SEO, portofoliu, YouTube/Instagram/TikTok, Google & Meta Ads, email marketing, webinarii și 11 tactici de retenție a audienței.
  - **Cap. 6–8 (`PDF pp. 25–33`):** Protocol în 10 pași pentru gestionarea recenziilor negative (fără recenzii false!), organizarea de workshopuri și parteneriate B2B scrise cu săli, dieteticieni și fizioterapeuți.
  - **Cap. 9–10 (`PDF pp. 34–41`):** Obiective SMART, KPI, ROI, A/B testing (grafic retargeting: FB/IG `77%`, Google `69%`, Email `55%`), **etica în marketing și conformitatea GDPR** (consimțământ explicit, fără promisiuni înșelătoare sau fotografii retușate abuziv, codurile AMA și ARCA).
  - **Cap. 11 (`PDF pp. 42–55`):** **30 de tactici practice de integrare și achiziție de clienți** pentru un antrenor nou într-un club de fitness (numerotate `1–31`, nr. `22` fiind omis tipografic).
- **Idei centrale:** Dezvoltarea sustenabilă și etică a activității profesionale de instructor/antrenor prin branding educațional, colaborare interdisciplinară și respectarea confidențialității clienților.

---

### 1.2. Conținutul Extras prin Viziune / OCR din cele 3 Imagini din `raw-materials/`

Toate cele 3 imagini apar de asemenea reproduse la finalul manualului *Partea 1 Teorie* (`PDF pp. 185–187`), iar prima imagine apare și la `PDF p. 6` (`Fig. 1.1`).

#### 1. `raw-materials/FIGURA 1 1 SISTEMUL OSOS.jpg`
- **Structură vizuală:** Schelet uman complet în două proiecții alăturate — **`ASPECT ANTERIOR`** (stânga, 28 etichete) și **`ASPECT POSTERIOR`** (dreapta, 27 etichete) = **55 etichete extrase**.
- **Etichete extrase — Aspect Anterior:**
  - *Coloana stângă (14):* `OS FRONTAL`, `OS ZIGOMATIC`, `CLAVICULA`, `SPATA` (scapula), `HUMERUS`, `ULNA`, `RADIUS`, `OASE CARPIENE`, `OASE METACARPIENE`, `FEMUR`, `TIBIE`, `PERONEU`, `OASE TARSIENE`, `OASE METATARSIENE`.
  - *Coloana dreaptă (14):* `OS TEMPORAL`, `OS MAXILAR`, `MANDIBULA`, `COASTE`, `STERN`, `COASTA FLUCTUANTA (2)`, `COLOANA VERTEBRALA`, `ILLUM` *(sic)*, `OS SACRUM`, `OS COCCIS`, `ROTULA`, `PRIMA FALANGA`, `A DOUA FALANGA`, `A TREIA FALANGA`.
- **Etichete extrase — Aspect Posterior:**
  - *Coloana stângă (14):* `OSUL OCCIPITAL`, `OSUL ATLAS` (C1), `OSUL ACROMION`, `SPINA DORSALA` *(linia indică spina scapulei)*, `SPATA`, `EPICONDIL`, `OSUL OLECRAN`, `OSUL EPITROHLEE`, `TROHANDER MARE` *(sic)*, `GATUL FEMURULUI`, `TERMINATIA FEMURULUI`, `OSUL ISCHION`, `OSUL ASTRAGAL` (talus), `OSUL CALCANEU`.
  - *Coloana dreaptă (13):* `OSUL PARIETAL`, `OSUL EPISTROFEU` (Axis / C2), `VERTEBRA CERVICALA` *(acoladă C1–C7)*, `CAPUL HUMERUSULUI`, `VERTEBRA TORACICA` *(acoladă T1–T12)*, `COASTA FALEA` *(sic)*, `VERTEBRA LOMBARA (5)`, `OSUL SACRU`, `PRIMA FALANGA`, `A DOUA FALANGA`, `A TREIA FALANGA`, `CONDIL LATERAL AL FEMURULUI`, `CONDIL MEDIAL AL FEMURULUI`.
- **Valori numerice, relații vizuale și corecții SomaLab:**
  - Adnotări cantitative: `COASTA FLUCTUANTA (2)` (perechile XI–XII) și `VERTEBRA LOMBARA (5)` (L1–L5), plus acoladele regionale cervicală și toracică.
  - Erori tipografice/anatomice normalizate în Modulul `M01`: `ILLUM` → *Ilion*, `TROHANDER MARE` → *Trohanterul mare*, `COASTA FALEA` → *Coastă falsă (VIII–X)*; `OSUL ACROMION`, `OSUL OLECRAN` și `OSUL EPITROHLEE` sunt clarificate ca **apofize/repere osoase** ale scapulei, ulnei și humerusului (nu oase separate) și conectate la cele **210 mesh-uri osoase** din `src/data/anatomy-catalog.json`.

#### 2. `raw-materials/SISTEM MUSCULAR CU DENUMIRI.jpg`
- **Structură vizuală:** Planșă de miologie superficială în nomenclatură latină/engleză, cu vedere anterioară în stânga (24 etichete) și vedere posterioară în dreapta (12 etichete) = **36 etichete extrase**.
- **Vedere anterioară (24):** `Orbicularis oculi`, `Masseter`, `Orbicularis oris`, `Sternomastoid`, `Deltoid`, `Pectoralis major`, `Latissimus dorsi`, `Serratus anterior`, `Biceps`, `Rectus abdominis`, `Brachioradialis`, `Flexor carpi radialis`, `Tensor fasciae latae`, `Pectineus`, `Adductor longus`, `Gracilis`, `Sartorius`, `Rectus femoris`, `Vastus lateralis`, `Vastus medialis`, `Peroneus longus`, `Tibialis anterior`, `Extensor digitorum longus`, `Soleus`.
- **Vedere posterioară (12):** `Trapezius`, `Deltoid`, `Rhomboideus major`, `Triceps`, `Latissimus dorsi`, `Gluteus medius`, `Gluteus maximus`, `Biceps femoris`, `Semitendinosus`, `Semimembranosus`, `Gastrocnemius` *(linie bifurcată pe capul medial și lateral)*, `Peroneus brevis`.
- **Relații vizuale:** Ilustrează simetric cuplurile funcționale agonist–antagonist (*Pectoralis major* vs. *Trapezius/Rhomboideus*, *Biceps* vs. *Triceps*, *Quadriceps* vs. *Hamstrings*, *Tibialis anterior* vs. *Gastrocnemius/Soleus*), toate mapate direct pe cele **426 mesh-uri musculare** din `src/data/anatomy-catalog.json`.

#### 3. `raw-materials/SISTEM MUSCULAR FARA DENUMIRI.jpg`
- **Structură vizuală:** Planșă mută de evaluare (vedere anterioară și posterioară) cu **10 linii indicatoare numerotate (`1`–`10`)**, dintre care itemii `5`, `6` și `7` folosesc linii ramificate pentru complexe musculare multi-capăt:

| Nr. | Proiecție pe planșă | Tip linie indicatoare | Structură anatomică identificată (RO / *Terminologia Anatomica*) |
| :-: | :--- | :--- | :--- |
| **1** | Anterioară (umăr stâng) | Simplă | Mușchiul deltoid (*M. deltoideus*) |
| **2** | Anterioară (torace stâng) | Simplă | Mușchiul pectoral mare (*M. pectoralis major*) |
| **3** | Anterioară (braț stâng) | Simplă | Mușchiul biceps brahial (*M. biceps brachii*) |
| **4** | Anterioară (abdomen) | Simplă | Mușchiul drept abdominal (*M. rectus abdominis*) |
| **5** | Anterioară (coapsă dreaptă) | **Triplu ramificată** | Cvadricepsul femural (*vastus lateralis*, *rectus femoris*, *vastus medialis*) |
| **6** | Posterioară (gambă stângă) | **Dublu ramificată** | Tricepsul sural (*M. gastrocnemius* + *M. soleus*) |
| **7** | Posterioară (șold stâng) | **Dublu ramificată** | Grupul gluteal superficial (*M. gluteus medius* + *M. gluteus maximus*) |
| **8** | Posterioară (coapsă dreaptă) | Simplă | Ischiogambierii — capul lung al bicepsului femural (*M. biceps femoris*) |
| **9** | Posterioară (braț stâng) | Simplă | Mușchiul triceps brahial (*M. triceps brachii*) |
| **10** | Posterioară (spate superior) | Simplă | Mușchiul trapez (*M. trapezius*) |

---

## 2. Matricea de Deduplicare și Corecții Științifice Aplicată

### 2.1. Eliminarea Dublurilor dintre cele 4 PDF-uri și Imagini

| ID | Subiect suprapus în materialele brute | Surse unde apărea duplicat | Soluția de unificare în SomaLab |
| :-: | :--- | :--- | :--- |
| **D1** | Planșele osoasă și musculare (cu denumiri și mută) | Cele 3 fișiere `.jpg` + *Partea 1* (`PDF pp. 6, 185–187`) | Integrate o singură dată în **M01**, conectate la atlasul 3D `anatomy.glb`. |
| **D2** | Celulele satelit, hipertrofia și controversa hiperplaziei | *Partea 1* Cap. 3.3 (`pp. 20–21`) + *Partea 2* Cap. 9.1 (`pp. 176–178`) | Mecanismul celular/hormonal în **M01/M03**; metodica practică de hipertrofie în **M07**. |
| **D3** | Formulele FCmax, zonele FC, `VO2max` și `EPOC` | *Partea 1* Cap. 5.3 (`pp. 59–62`) + *Partea 2* Cap. 3.3 (`p. 48`) & Cap. 7 (`pp. 135–140`) + *Group Fitness* (`pp. 19–20`) | Fiziologia `EPOC`/`VO2max` în **M02–M03**; calculul variabilelor Karvonen/Tanaka în **M06**; aparate cardio și HIIT în **M09**. |
| **D4** | Planurile și axele anatomice | *Partea 1* Cap. 8.1 (`pp. 72–73`) + *Partea 2* Cap. 9.4 (`p. 189` — text trunchiat) | Predate riguros în **M04**; în **M07** rămân doar tiparele de mișcare Ian King. |
| **D5** | Încălzirea, antrenamentul în circuit și intervalele | *Partea 2* Cap. 3.2 (`p. 44`) & Cap. 8 (`pp. 144–175`) + *Group Fitness* (`pp. 3–31`) | Circuitele individuale (`CFT/MCT/PHA/ACT`) în **M08**; clasele colective (`Sincron/Bootcamp/Tabata`) în **M09**. |
| **D6** | Stretchingul activ/pasiv și revenirea post-efort | *Partea 2* Cap. 10 (`pp. 192–206`) + *Group Fitness* (`pp. 26–32`) | Unificate complet în **M10** (în **M09** rămâne doar managementul tranziției de cool-down a grupului). |
| **D7** | Etică, imagine profesională, GDPR, trimiteri medicale și bibliografie | *Partea 1* (`p. 144`, `pp. 176–178`) + *Partea 2* (`pp. 11–17`, `pp. 207–209`) + *Marketing* (`pp. 4–9, 31–33, 38–41`) | Comunicarea și anamneza în **M05**, granița dietetică în **M11**, iar legislația GDPR/etica/marketingul în **M12**. |

### 2.2. Erori Științifice și Tipografice din PDF-uri Corectate prin Surse Open Access

1. **Diametrul fibrei musculare** (*Partea 1*, `PDF p. 20`): tipărit `10–100 mm` → corectat la **`10–100 µm` (micrometri)** (*OpenStax Cap. 10.2*).
2. **Miostatina tradusă „miozină”** (*Partea 1*, `PDF p. 21`): corectat la **Miostatină (GDF-8)** ca regulator negativ al masei musculare.
3. **Pompa de calciu SERCA** (*Partea 1*, `PDF p. 31`): menționată eronat ca „proces independent de ATP” → corectat ca **transport activ dependent de hidroliza ATP** (*OpenStax Cap. 10.3*).
4. **Tipologia fibrelor rapide și randamentul ATP** (*Partea 1*, `PDF pp. 33–34, 41`): actualizat de la `Tip IIb` la **MHC `Tip IIx`** la om și de la `36–39 ATP` la **`~30–32 ATP/glucoză`** (*OpenStax Cap. 10.5 & 24.2*).
5. **Mitul „acidului lactic” și al febrei musculare** (*Group Fitness*, `PDF pp. 19–20, 26`): corectat prin teoria **Lactate Shuttle** (*LibreTexts*) — acidoza acută provine din ionii `H+` și `Pi`, lactatul este substrat energetic util, iar DOMS provine din microtraume mecanice excentrice.
6. **Inversarea formulelor Harris-Benedict pe sexe** (*Partea 1*, `PDF p. 149`): corectată atribuirea bărbați vs. femei și adăugată ecuația modernă de referință **Mifflin-St Jeor (1990)** (*M11*).
7. **Etichete greșite la fișele de exerciții** (*Partea 2*, `PDF pp. 112, 123–125`): eliminat subtitlul rezidual *„Low cable pulley”* de la împinsul pentru umeri și corectată încadrarea îndreptărilor cu haltera și a flexiei gambei din `CVADRICEPSI` în **Lanț Posterior / Ischiogambieri** (*M07*).
8. **Confuzia agonist/antagonist la stretchingul fesierilor** (*Group Fitness*, `PDF p. 28`): corectată conform legii inervației reciproce Sherrington (*M10*).
9. **Erorile OCR din planșa osoasă** (`FIGURA 1 1 SISTEMUL OSOS.jpg`): corectate `ILLUM`, `TROHANDER MARE`, `COASTA FALEA` și diferențiate apofizele osoase de oasele propriu-zise (*M01*).

---

## 3. Arhitectura Progresivă a celor 12 Module SomaLab

```mermaid
flowchart TD
    subgraph F1["Faza 1: Științe Fundamentale ale Mișcării"]
        M01["M01: Anatomie Funcțională & Atlas 3D (90h)"] --> M02["M02: Bioenergetică & Metabolismul Efortului (72h)"]
        M02 --> M03["M03: Fiziologia Efortului & Control Neuromuscular (72h)"]
        M01 --> M04["M04: Biomecanică Aplicată & Posturologie (90h)"]
    end
    subgraph F2["Faza 2: Evaluare, Screening și Planificare"]
        M03 & M04 --> M05["M05: Comunicare, PAR-Q+, Anamneză & Antropometrie (80h)"]
        M05 --> M06["M06: Teoria, Principiile & Periodizarea Antrenamentului (80h)"]
    end
    subgraph F3["Faza 3: Metodica Aplicată a Antrenamentului"]
        M06 --> M07["M07: Tehnica Exercițiilor, Forță & Hipertrofie (150h)"]
        M06 --> M08["M08: Antrenament Funcțional (FST), Core & Circuite (110h)"]
        M06 --> M09["M09: Cardio Fitness & Group Fitness / HIIT (110h)"]
        M07 & M08 & M09 --> M10["M10: Mobilitate, Flexibilitate & Stretching / PNF (60h)"]
    end
    subgraph F4["Faza 4: Stil de Viață, Siguranță și Practică Legală"]
        M10 --> M11["M11: Nutriție de Bază, Hidratare & Ergogenice (72h)"]
        M11 --> M12["M12: SSM, Prim Ajutor (BLS/AED), Legislație & Marketing (94h)"]
    end
```

### Tabel Sintetic de Alocare Orară (Standardul ANC Nivel 4 — `1080 ore`: `360h` Teorie + `720h` Practică)

| Cod | Titlul Modulului | Teorie | Practică / Lab 3D | Total Ore | Aplicabilitate COR |
| :-: | :--- | :-: | :-: | :-: | :-: |
| **M01** | Anatomie Funcțională și Aparatul Locomotor (Atlas 3D) | 36 | 54 | **90** | `342302` & `342303` |
| **M02** | Bioenergetică și Metabolismul Efortului Fizic | 36 | 36 | **72** | `342302` & `342303` |
| **M03** | Fiziologia Efortului, Controlul Neuromuscular și Adaptările Sistemice | 36 | 36 | **72** | `342302` & `342303` |
| **M04** | Biomecanică Aplicată, Kinesiologie și Evaluare Posturală | 36 | 54 | **90** | `342302` & `342303` |
| **M05** | Comunicare, Screening Pre-Participare (PAR-Q+) și Antropometrie | 24 | 56 | **80** | `342302` & `342303` |
| **M06** | Teoria, Principiile și Periodizarea Antrenamentului | 32 | 48 | **80** | `342302` & `342303` |
| **M07** | Tehnica, Didactica Exercițiilor și Metodica Forței / Hipertrofiei | 32 | 118 | **150** | `342302` & `342303` |
| **M08** | Antrenamentul Funcțional Integrat (FST), Core și Sistemele în Circuit | 24 | 86 | **110** | `342302` & `342303` |
| **M09** | Cardio Fitness și Metodica Antrenamentelor de Group Fitness | 24 | 86 | **110** | `342302` & `342303` |
| **M10** | Mobilitate Articulară, Flexibilitate și Metodologia Stretchingului | 18 | 42 | **60** | `342302` & `342303` |
| **M11** | Nutriție de Bază, Hidratare în Efort și Suplimentație Ergogenică | 36 | 36 | **72** | `342302` & `342303` |
| **M12** | SSM, Prim Ajutor (BLS/AED), Legislație, Etică și Marketing în Fitness | 26 | 68 | **94** | `342302` & `342303` |
| **TOTAL** | **Programa Unificată SomaLab (Nivel 4 ANC)** | **360** | **720** | **1080** | **Calificare completă** |

---

## 4. Detalierea Celor 12 Module (Surse Brute, Completări Open Access și Competențe ANC)

### Modulul M01 — Anatomie Funcțională și Aparatul Locomotor (Osteologie, Artrologie, Miologie și Atlas 3D)
- **Conținut-cheie:** Scheletul axial și apendicular (~206 oase), histologia și remodelarea osoasă; sinartroze, amfiartroze și cele 6 tipuri de diartroze sinoviale; ultrastructura sarcomerului, ciclul punților transversale, legea Weber-Fick și miologia funcțională (agoniști, antagoniști, sinergiști, mușchi uni- vs. biarticulari) integrată cu cele 826 mesh-uri din `anatomy.glb`.
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 1 (`PDF pp. 6–13`), Cap. 2 (`PDF pp. 14–17`), Cap. 3.1–3.5 (`PDF pp. 18–29`), Anexe (`PDF pp. 185–187`);
  - `FIGURA 1 1 SISTEMUL OSOS.jpg` (55 etichete osoase), `SISTEM MUSCULAR CU DENUMIRI.jpg` (36 etichete musculare), `SISTEM MUSCULAR FARA DENUMIRI.jpg` (10 repere de testare).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 6–11 & *Terminologia Anatomica TA2*):**
  - Tabele sistematice *Origine – Inserție – Acțiune – Inervație* pentru 45 de mușchi majori;
  - Anatomia detaliată a coafei rotatorilor și a ligamentelor/meniscurilor genunchiului; rolul titinei în tensiunea pasivă excentrică, legea lui Wolff în osteogeneză și corectarea erorilor din PDF (`µm`, miostatină, pompa ATP-dependentă SERCA).
- **Competența ANC (`COR 342302` & `342303`):** *Integrarea principiilor antrenamentului fizic (identificarea structurilor osteo-artro-musculare și corelarea lor cu mișcările specifice de fitness).*

---

### Modulul M02 — Bioenergetică și Metabolismul Efortului Fizic (ATP-CP, Glicoliză, Krebs, Beta-Oxidare)
- **Conținut-cheie:** Hidroliza ATP și cinetica resintezei fosfocreatinei (`T1/2 ~30 s`); glicoliza rapidă (anaerobă) vs. lentă (aerobă), reglarea PFK-1, teoria *Lactate Shuttle* și ciclul Cori; complexul PDH, ciclul Krebs (TCA), naveta carnitinei (`CPT-I`) și beta-oxidarea acizilor grași, lanțul transportor de electroni și chemiosmoza; continuumul energetic, conceptul *Crossover* (`FatMax`), `QR` și componentele rapidă/lentă ale `EPOC`.
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 4 (`PDF pp. 38–44`) și Cap. 5.3 (`PDF pp. 61–62` — pragul anaerob);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 9.2 (`PDF p. 180` — resinteza ATP-CP în Rest-Pause);
  - `MANUAL CIF CALIFICARE CAPITOL GROUP FITNESS .pdf`: `PDF pp. 10–11, 19–20` (Tabata și `EPOC`).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 10.3, 24.1–24.4 & *LibreTexts Exercise Physiology*):**
  - Aprofundarea completă a fosforilării oxidative (Complexele mitocondriale I–IV + `F0F1`-ATP-sintaza) și actualizarea randamentului net la **`~30–32 ATP/glucoză`** și **`~106 ATP/palmitat`**;
  - Reglarea alosterică prin `AMP/ADP`, `Ca2+` și `AMPK`, naveta carnitinei `CPT-I` (inhibată de malonil-CoA la intensități înalte) și înlocuirea mitului „oboselii prin acid lactic” cu fiziologia ionilor `H+` și transportorii `MCT1/MCT4` (*Lactate Shuttle*, George Brooks).
- **Competența ANC (`COR 342302` & `342303`):** *Integrarea principiilor antrenamentului fizic și dozarea parametrilor de efort/pauză în funcție de substratul și sistemul energetic vizat.*

---

### Modulul M03 — Fiziologia Efortului, Controlul Neuromuscular și Adaptările Sistemice
- **Conținut-cheie:** Cuplajul excitație–contracție, recrutarea unităților motorii (*Principiul lui Henneman*) și *rate coding*, izoformele umane MHC `Tip I`, `IIa` și `IIx`; regimurile de contracție și curba Forță–Viteză Hill; răspunsurile acute și adaptările cronice cardiorespiratorii (`VE`, efectul Bohr, `Q = VS × FC`, Frank-Starling, ecuația Fick, pragurile `VT1` și `VT2/MLSS`, biogeneza mitocondrială `PGC-1α`) și reglarea neuro-endocrină (`mTORC1`, catecolamine, cortizol, `GH/IGF-1`, translocarea `GLUT4` independentă de insulină).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 3.3 (`PDF pp. 20–21`), Cap. 3.6 (`PDF pp. 29–37`), Cap. 5 (`PDF pp. 45–62`), Cap. 6 (`PDF pp. 63–66`) și Cap. 7 (`PDF pp. 67–71`);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 9.1 (`PDF pp. 176–178` — adaptările biologice).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 10.4–10.6, 15, 17, 19–20, 22 & *LibreTexts Exercise Physiology*):**
  - **Principiul Mărimii al lui Henneman** și cronologia adaptărilor neurale (primele 4–8 săptămâni) vs. hipertrofice;
  - Semnalizarea moleculară `mTORC1` (hipertrofie) vs. `AMPK / PGC-1α` (anduranță), translocarea `GLUT4` prin contracție musculară, răspunsul tensiunii arteriale la manevra Valsalva și corelarea pragurilor ventilatoare `VT1/VT2` cu *Talk Test*-ul practic.
- **Competența ANC (`COR 342302` & `342303`):** *Monitorizarea răspunsului fiziologic al clientului în timpul efortului și adaptarea stimulilor pentru obținerea adaptărilor neuromusculare și cardiorespiratorii.*

---

### Modulul M04 — Biomecanică Aplicată, Kinesiologie și Evaluare Posturală
- **Conținut-cheie:** Planuri, axe și goniometrie articulară (șold, genunchi, gleznă, umăr cu ritmul scapulo-humeral, cot); statică, momentul forței, pârghii osoase de gradul I–III; biomecanica coloanei vertebrale (indicele Delmas `R = N² + 1 = 10`, presiunea intradiscală Cailliet, presiunea intraabdominală Zatsiorsky `-40%`); Sistemul Tonic Postural (STP), **paramorfisme vs. dismorfisme** (interdicție de încărcare axială și trimitere medicală!), evaluarea vizuală, *Sit-and-Reach* și *Testul lui Thomas*.
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 3.4 (`PDF p. 25`) și Cap. 8 integral (`PDF pp. 71–107`);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 1.4 (`PDF p. 15` — grila posturală din anamneză) și Cap. 9.4 (`PDF p. 189` — deduplicat).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 7.3, 9.5, 11.1 & *LibreTexts Exercise Physiology*):**
  - Cinematica scapulo-toracică completă pentru prevenția impingementului subacromial;
  - Analiza comparativă a curbelor de rezistență și a brațului momentului între greutăți libere, cabluri și aparate cu camă variabilă, plus biomecanica lanțului cinetic închis (`CKC`) vs. deschis (`OKC` — forțele de forfecare pe LIA la genunchi).
- **Competența ANC (`COR 342302` & `342303`):** *Supravegherea, corectarea posturilor și a execuției biomecanice a exercițiilor în timp real pentru prevenirea accidentărilor.*

---

### Modulul M05 — Comunicare, Screening Pre-Participare (PAR-Q+ / Anamneză) și Evaluare Antropometrică
- **Conținut-cheie:** Modelul comunicării Mehrabian (`7% / 38% / 55%`) și limitele relației 1-la-1; chestionarul **PAR-Q+**, stratificarea riscului cardiovascular/metabolic și Fișa completă de Anamneză; somatometrie (`IMC`, constituție morfologică, perimetre, circumferința taliei `88/102 cm`, `WHR`, `WHtR`), plicometrie Harpenden în 4/7 pliuri (Durnin-Womersley / Jackson-Pollock + Siri) și bioimpedanță tetrapolară (`BIA`).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 1 (`PDF pp. 6–17`) și Cap. 2 (`PDF pp. 18–34`);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 5.3 (`PDF pp. 60–61` — valorile TA și testul Cooper).
- **Completări Open Access (*PAR-Q+ Collaboration*, *LibreTexts / ACSM Screening* & *WHO*):**
  - Integrarea oficială a **chestionarului PAR-Q+** (7 întrebări primare + ramificații) și a pragurilor de siguranță pentru semnele vitale de repaus (`FC >= 100 bpm`, `TA >= 140/90 mmHg`, contraindicație absolută la `>= 180/110 mmHg`);
  - Teste submaximale sigure pentru sedentari (*YMCA 3-Min Step Test*, *Rockport Walk Test*, scala *Borg RPE*) și indicatorul OMS *Waist-to-Height Ratio* (`WHtR < 0,50`).
- **Competența ANC (`COR 342302` & `342303`):** *Comunicarea eficientă cu clienții, obținerea informațiilor privind starea de fitness, evaluarea antropometrică/compoziției corporale și identificarea obiectivelor.*

---

### Modulul M06 — Teoria, Principiile și Periodizarea Antrenamentului Sportiv și de Fitness
- **Conținut-cheie:** Sindromul General de Adaptare (Selye), fereastra supracompensației, prevenirea supraantrenamentului (`OTS`) și triunghiul `ARA`; cele 6 principii ale antrenamentului și ghidul OMS 2020; variabilele cantitative (Volum, Intensitate `%1RM` / `RIR` și formulele FC Karvonen, Tanaka `208 - 0,7 × vârstă`, Londeree, Densitate, coduri de frecvență `2-1-3-1`); periodizarea liniară și ondulată pe macro-, mezo- și microcicluri (inclusiv studiul de caz pe 52 de săptămâni).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 3 (`PDF pp. 35–51`), Cap. 4 (`PDF pp. 66–68` — macrociclul de 52 săptămâni) și Cap. 7 (`PDF pp. 135–136` — formulele FC deduplicate);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 5.3 (`PDF pp. 59–60` — Tabelul 5.2 Weineck).
- **Completări Open Access (*LibreTexts Exercise Physiology* & *WHO 2020 Guidelines*):**
  - Cadrul internațional **FITT-VP**, estimarea submaximală sigură a `1RM` (formula Brzycki), autoreglarea prin `RIR` (*Reps in Reserve*), notația tempoului în 4 cifre (`3-1-1-0`) și periodizarea ondulată zilnică (`DUP`);
  - Recomandările OMS 2020 pe grupe de vârstă (`150–300 min` moderat / `75–150 min` intens + `>=2` zile forță).
- **Competența ANC (`COR 342302` & `342303`):** *Proiectarea, planificarea și adaptarea progresivă a programelor de antrenament pe cicluri de pregătire.*

---

### Modulul M07 — Tehnica, Didactica Exercițiilor cu Rezistență și Metodica Forței / Hipertrofiei
- **Conținut-cheie:** Clasificarea exercițiilor de bază vs. complementare și execuția tehnică a tuturor celor **39 de exerciții clasice** pe 9 grupe musculare; **Decalogul Didactic în 10 pași** (VAK, demonstrație, serie de probă, feedback sandwich) și tehnicile de *Spotting*; cele **6 tehnici de intensificare** (Piramidal, Excentric `110–120%`, Super Slow, Stripping/Drop Set, Rest-Pause, Superset/Triset/Set Gigant), cele **4 programe progresive** și sistemul de split pe 6 tipare de mișcare **Ian King** (`1:1` împins:tras).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 6 (`PDF pp. 102–133`) și Cap. 9 (`PDF pp. 176–191`).
- **Completări Open Access (*LibreTexts Exercise Physiology*):**
  - Protocoale standardizate de asistență (*Spotting*) și mecanică respiratorie la greutăți libere;
  - Volumul modern bazat pe dovezi pentru hipertrofie (`10–20` serii efective/grupă/săptămână, spectrul `5–30` repetări la `RIR 0–3`) și corectarea etichetelor eronate din `PDF pp. 112, 123–125`.
- **Competența ANC (`COR 342302` & `342303`):** *Demonstrarea corectă a exercițiilor specifice, supravegherea, oferirea de feedback constructiv și elaborarea programelor de tonifiere, forță și hipertrofie.*

---

### Modulul M08 — Antrenamentul Funcțional Integrat (FST), Core Training și Sistemele în Circuit
- **Conținut-cheie:** Axioma lui Beevor, stabilitatea multiplanară, cele 11 componente ale condiției fizice și complementaritatea Bodybuilding – Functional Training; execuția, regresiile și progresiile celor **20 de exerciții funcționale** (Swiss Ball, Coreboard, gantere); aplicarea celor **36 de programe progresive în circuit**: **CFT** (`FCC 1–7`, `FCV 1–7`), **MCT** (`CCT 1–5`, `PHA 1–4` pentru retur venos/limfatic, `SR 1–3`) și **ACT** (`TDT`, `DTD`).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 4 (`PDF pp. 52–65`), Cap. 5 (`PDF pp. 69–101`) și Cap. 8 (`PDF pp. 144–175`).
- **Completări Open Access (*LibreTexts Exercise Physiology*):**
  - Paradigma de stabilizare lombară **anti-mișcare** (*McGill Big 3*: anti-extensie, anti-flexie laterală, anti-rotație);
  - Analiza compromisului forță–instabilitate pe suprafețe labile și încadrarea riguroasă a circuitelor *Spot Reduction* în legile termodinamice ale deficitului caloric global.
- **Competența ANC (`COR 342302` & `342303`):** *Crearea, adaptarea și conducerea exercițiilor funcționale și a antrenamentelor în circuit adaptate particularităților clientului.*

---

### Modulul M09 — Cardio Fitness și Metodica Antrenamentelor de Group Fitness (HIIT, Tabata, Bootcamp)
- **Conținut-cheie:** Reglajul, biomecanica, indicațiile și contraindicațiile celor **7 aparate cardio** (bicicletă verticală, bandă — pompa Lejars, stepper, rower, eliptică, recumbent, ergometru brațe X-Top) și cei 9 factori de variație `FC–VO2`; pedagogia clasei de Group Fitness (structură, spațiu, cueing în 6 pași, formate *Sincron / Interval / Stații*); protocolul Tabata (`20 s / 10 s × 8`, `132–138 BPM`), HIIT (`2:1`), cele **7 arhitecturi vizuale de Bootcamp/Circuit** și cele 2 variante de încălzire colectivă.
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 7 (`PDF pp. 134–143`);
  - `MANUAL CIF CALIFICARE CAPITOL GROUP FITNESS .pdf`: `PDF pp. 2–26, 32` (inclusiv diagramele de la `pp. 12–18`).
- **Completări Open Access (*LibreTexts Exercise Physiology*):**
  - Diferențierea fiziologică între protocolul supramaximal Tabata (`170% VO2max`) și adaptările HIIT comerciale, grila standardizată `BPM` pe segmentele clasei + limita acustică `<85 dB` și prevenția hipotensiunii ortostatice post-efort.
- **Competența ANC (`COR 342302` & `342303`):** *Utilizarea în siguranță a echipamentelor cardio, organizarea și conducerea ședințelor colective de fitness/aerobic-circuit și motivarea participanților.*

---

### Modulul M10 — Mobilitate Articulară, Flexibilitate și Metodologia Stretchingului (Static, Dinamic, PNF)
- **Conținut-cheie:** Mobilitate articulară vs. flexibilitate musculară; dovezi științifice vs. mituri (nu previne DOMS; staticul intens pre-efort scade forța explozivă); neurofiziologia fusurilor neuromusculare (reflexul miotatic) și a organelor tendinoase Golgi — `OTG` (inhibiția autogenă) + inhibiția reciprocă Sherrington; cele **5 metode** (Balistic, Dinamic-Controlat `SDC`, Static Pasiv, Static Activ Bob Anderson și **PNF Kabat**: *Hold-Relax, Contract-Relax, CRAC*), rutina în 14 pași la sol, rutinele de grup și cele 3 protocoale PNF în perechi.
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 10 integral (`PDF pp. 192–206`);
  - `MANUAL CIF CALIFICARE CAPITOL GROUP FITNESS .pdf`: `PDF pp. 26–32` (rutinele de saltea — deduplicate și corectate).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 13.5, 14.2 & *LibreTexts Exercise Physiology*):**
  - Dozarea ACSM (`>=2–3 zile/săpt.`, `60 s` timp cumulat/grupă), teoria modernă a toleranței la întindere (*stretch tolerance*) și metodologia sigură de auto-eliberare miofascială (*Foam Rolling / SMR*).
- **Competența ANC (`COR 342302` & `342303`):** *Conducerea secvențelor de mobilitate dinamică pentru încălzire și a tehnicilor de stretching pentru refacere și menținerea amplitudinii articulare.*

---

### Modulul M11 — Nutriție de Bază în Fitness, Hidratare în Efort și Suplimentație Ergogenică
- **Conținut-cheie:** Fiziologia digestiei; proteine (`4 kcal/g`, VB, `0,8–2,2 g/kg`), glucide (`4 kcal/g`, `IG`, `SG`, maltodextrine `DE 20–24`, fibre), lipide (`9 kcal/g`, `<10%` saturate, `<1%` trans), apă (`2000–2900+ mL/zi`, rehidratare post-transpirație, osmolaritate `<280–300 mOsm/kg`), vitamine, minerale și hormeza `ROS`; **granița legală strictă a antrenorului** (fără diete clinice!), calculul `TDEE` (*Mifflin-St Jeor* & *Harris-Benedict* corectat); nutriția peri-efort, suplimentele cu dovezi solide (creatină monohidrat `3–5 g/zi`, cofeină, bicarbonat) și analiza critică a dietelor extreme (PSMF, Scarsdale, Zone, Atkins, Dukan, Paleo).
- **Proveniență `raw-materials/`:**
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 1 TEORIE.pdf`: Cap. 9 integral (`PDF pp. 108–175`).
- **Completări Open Access (*OpenStax A&P 2e* Cap. 23, 24.5–24.7, *WHO Healthy Diet* & *LibreTexts*):**
  - Corectarea formulelor Harris-Benedict inversate la `PDF p. 149` și introducerea ecuației **Mifflin-St Jeor (1990)**;
  - Alinierea la recomandările OMS și Legea Dieteticianului nr. 256/2015 din România, plus recunoașterea timpurie a sindromului **RED-S** (*Relative Energy Deficiency in Sport*) și a tulburărilor de comportament alimentar.
- **Competența ANC (`COR 342302` & `342303`):** *Promovarea unui stil de viață sănătos și oferirea de recomandări generale de hidratare și alimentație echilibrată pentru persoane sănătoase, în limitele competenței legale.*

---

### Modulul M12 — SSM, Prim Ajutor (BLS/AED), Legislație, Etică Profesională și Marketing în Fitness
- **Conținut-cheie:** Norme **SSM** (Legea nr. 319/2006), PSI, igienă și checklistul zilnic de verificare tehnică a aparatelor/cablurilor/benzilor; protocolul european de resuscitare **ERC BLS/AED (`30:2`)**, poziția laterală de siguranță, Heimlich și urgențele din sala de fitness (sincopă, hipoglicemie — regula `15/15`, angină, rabdomioliză de efort, traumatisme musculoscheletale `PEACE & LOVE`); cadrul legal românesc (`COR 342302` vs. `342303`, Legea sportului nr. 69/2000, legislația antidoping **ANAD** Legea nr. 104/2008 & nr. 310/2021, **GDPR Art. 9** pentru date de sănătate); branding personal, marketing digital etic, KPI/ROI, parteneriate interdisciplinare și cele **30 de tactici de integrare în club**.
- **Proveniență `raw-materials/`:**
  - `MANUAL CIF CALIFICARE CAPITOL MARKETING SI BUSINESS.pdf`: Cap. 1–11 integrale (`PDF pp. 2–55`);
  - `MANUAL CURS INSTRUCTOR FITNESS PARTEA 2 PRACTICA.pdf`: Cap. 1.2–1.4 (`PDF pp. 11–17` — etică și GDPR, deduplicat);
  - `MANUAL CIF CALIFICARE CAPITOL GROUP FITNESS .pdf`: `PDF pp. 4–5` (verificarea sălii și a echipamentelor);
  - *(Notă: SSM, PSI, BLS/AED și legislația antidoping lipseau din PDF-urile sursă și au fost adăugate integral pentru conformitate 100% cu standardele ANC).*
- **Completări Open Access (*ERC BLS/AED Guidelines* & *Legislația Națională a României*):**
  - Algoritmul complet de prim ajutor **BLS/AED** și protocoalele pentru urgențele metabolice/cardiovasculare/ortopedice din sala de fitness;
  - Obligațiile legale conform Legii SSM nr. 319/2006, legislației antidoping în fitness (ANAD) și regimului special al datelor de sănătate din anamneză/fotografii posturale (Art. 9 GDPR).
- **Competența ANC (`COR 342302` & `342303`):**
  - *Aplicarea normelor de securitate și sănătate în muncă (SSM), PSI, igienă, întreținerea curentă a aparatelor și acordarea primului ajutor;*
  - *Respectarea normelor de etică, legislație antidoping și GDPR, prestarea serviciilor administrative și promovarea activităților specifice.*
