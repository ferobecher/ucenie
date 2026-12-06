# Učenie

Osobný študijný zošit k programu Výpočtové technológie v materiálových vedách (FMT VŠB-TUO). Používajú ho aj spolužiaci. Next.js (App Router, TypeScript), všetko sa generuje staticky, s databázou Supabase hovorí priamo prehliadač. Hosting: Vercel, nasadzuje sa push do `main`.

Účty sú nepovinné: bez premenných z `.env.example` alebo bez prihlásenia všetko funguje len v prehliadači. Každú novú vec skontroluj v oboch stavoch.

Stránka je v troch jazykoch: `/sk`, `/cs`, `/en`. Originál je slovenský, ostatné sú preklady. Zadania z písomiek môžu v `sk` a `cs` zostať po česky. Kód a názvy premenných sú po anglicky.

## Kde čo je

- `content/plan.ts`: semestre a predmety podľa študijného plánu v Edisone. `preparation` je príprava pred štúdiom (semester 0), `stages` sú príprava aj semestre spolu. Predmety prípravy nemajú `edison`, preto sa pri nich neukazujú kredity, kód ani termíny.
- `content/calendar.ts`: školský harmonogram. Každý rok doplniť nový. Dátumy výučby a skúškového sú v `content/plan.ts` (`teaching`, `exams`).
- `content/subjects/prvy-rocnik.ts`: osnovy a hodnotenie predmetov, ktoré ešte nemajú obsah.
- `content/subjects/<predmet>/index.ts`: osnova predmetu, ktorý už obsah má (vzor: `linearna-algebra`, s grafmi `matematicka-analyza-1`, s diagramami a kresbami `nauka-o-materialoch`).
- `content/subjects/<predmet>/<kapitola>.html`: obsah kapitoly. Keď súbor existuje, kapitola sa sama prepne z osnovy na obsah.
- `content/subjects/<predmet>/cs/` a `en/`: preklady kapitol s rovnakým názvom súboru. Keď preklad chýba, zobrazí sa slovenská kapitola s poznámkou.
- `content/subjects/priprava-*`: príprava z matematiky, fyziky a chémie. Na úvode je pred 1. semestrom hore, počas neho dole, potom už len v Predmetoch a Progrese.
- `content/GRAFY.md`: ako napísať graf do kapitoly. Kreslí ich `components/PlotView.tsx` (Mafs), sťahuje sa až pri grafe.
- `lib/phase.ts` a `components/Phase.tsx`: fázové diagramy s pákovým pravidlom. `components/Cell.tsx`: roviny a smery v kubickej bunke. `lib/drawings.ts`: nehybné kresby (SVG), ich texty sú v `i18n/drawings.ts`. `lib/vec.ts`: vektorové obrázky v 2D a 3D zapísané priamo v kapitole (`figure.vec`). Použitie je v `content/GRAFY.md`.
- `components/tasks/`: interaktívne úlohy z cvičení (Programy 1 až 3, IRA diagram, podiel perlitu). Zadania sú v `lib/tasks.ts` a `lib/program3.ts`, riešenia sa počítajú.
- `lib/la.ts`: presné počítanie so zlomkami a školské postupy Lineárnej algebry po krokoch (sústava, inverzia, AP = LU, determinant, kongruencie). Kreslí ich `components/tasks/Elimination.tsx`, obrázky v rovine stoja na `components/tasks/Board.tsx`. V predmete platí školské značenie: `P_n` je stupeň menší než n, `N(A)` a `H(A)` sú jadro a obraz.
- `content/videos.ts`: videá ku kapitolám, prvé je hlavné.
- `content/sources.ts`: z akých školských a nahratých materiálov vznikol predmet a každá kapitola, s odhadom percent. Prehľad je na strane predmetu, riadok hore v kapitole.
- `i18n/sk.ts`, `cs.ts`, `en.ts`: texty stránky. `names.ts`: názvy predmetov, termínov a hodnotení. `outlines-cs.ts`, `outlines-en.ts`: preložené osnovy.
- `next.config.ts`: adresy bez jazyka presmeruje podľa cookie `lang`, potom podľa jazyka prehliadača.
- `lib/content.ts`: načíta HTML, vykreslí vzorce a skontroluje testy. Chyba v obsahu zhodí build.
- `lib/store.ts`: všetky výsledky v localStorage pod kľúčom `ucenie`. Stránka číta a píše vždy sem.
- `lib/account.ts`: prihlásenie, registrácia (stačí meno a heslo, aj jednoznakové), zoznam účtov. `lib/supabase.ts`: pripojenie, `cloud` hovorí, či je databáza nastavená.
- `lib/sync.ts`: na pozadí zosúlaďuje localStorage s účtom. Nové pole v `State` treba pridať do `flatten` a `merge`, inak ostane len v prehliadači.
- `lib/notes/`: poznámky. `model.ts` tvar strany, `draw.ts` kreslenie, `engine.ts` pero, myš a prsty (bez Reactu), `idb.ts` a `store.ts` uloženie v IndexedDB, `cloud.ts` účet, zdieľanie a konflikty.
- `components/notes/`: okno editora, riadok v kapitole, zoznamy a zdieľanie. Editor sa sťahuje až po otvorení.
- `supabase/migrations/`: databáza a pravidlá, kto čo vidí. `supabase/README.md`: zapnutie, záloha, test. Nahratú migráciu neupravuj, pridaj novú a spusti `npm run test:db`.
- `app/api/ping`: denné zavolanie databázy z Vercelu (`vercel.json`), aby sa projekt neuspal.
- `app/globals.css`: celý vzhľad, farby sú premenné na začiatku.

## Ako pridať

**Kapitolu s obsahom:** vytvor `content/subjects/<predmet>/<kapitola>.html`, kde `<kapitola>` je slug z osnovy. Nadpis h1 sa doplní z osnovy, v súbore začni od `<h3>`. Odkaz na inú stranu píš `href="/predmet/..."`, jazyk sa doplní sám.

**Predmet:** ak je v `content/plan.ts`, stačí pridať osnovu do `content/subjects/` a zaregistrovať ju v `content/subjects/index.ts`.

**Test, písomku alebo zhrnutie:** pridaj položku do `extras` a súbor s rovnakým slugom.

**Zdroje:** ku každej novej kapitole aj položke z `extras` pridaj záznam do `content/sources.ts`, bez neho build spadne (príprava pred štúdiom zdroje nemá). Uveď len materiály, ktoré sa naozaj použili, a poctivý odhad percent. Zvyšok je „internet/AI“ bez konkrétnych odkazov. Mená spolužiakov tam nepatria.

**Video:** pridaj ho do `content/videos.ts`. Najprv over na YouTube názov, dĺžku a či sa dá vložiť. Na stránke sa samo zaradí za výklad, pred prvý test.

**Preklad:** ku každej novej kapitole, predmetu a textu pridaj českú aj anglickú verziu. V preloženom HTML musia ostať rovnaké vzorce, `data-id`, `data-a` a hodnoty odpovedí; build to pri testoch skontroluje. Preklad osnovy musí mať rovnaký počet tém.

## Jazyky v kóde

V klientských komponentoch použi `useT()`: `t` sú texty, `n(text)` preloží názov z `content/`. Na serveri `dict(lang)` a `name(lang, text)`. Odkazy rob cez `components/Link`, jazyk do adresy doplní sám. Text priamo v komponente nepíš. Vzor: `components/Plan.tsx`.

## Formát kapitoly

Obvyklé poradie: Prehľad, Intuícia, Teória, Vety na zapamätanie, Riešený príklad, Mini-test, Príklady. Vzorce: `\( ... \)` v riadku, `\[ ... \]` samostatne (KaTeX).

```html
<div class="chips"><span>Predpoklad: derivácie</span></div>
<div class="idea"><p>Intuícia</p><p class="warn">Kde analógia zlyháva</p></div>
<div class="df"><b>Pojem.</b> Definícia.</div>
<div class="thm"><h4>Vety</h4><ul><li>...</li></ul></div>
<div class="ex"><h4>Zadanie</h4><ol><li>Krok</li><li class="res">Výsledok</li></ol></div>
<details><summary>Príklad</summary><div><p>Postup</p><p class="res">Výsledok</p></div></details>

<div class="quiz">  <!-- data-mode="batch" vyhodnotí všetko naraz a uloží pokus -->
<div class="q" data-id="q1" data-a="b"><p class="qt">Otázka bez čísla</p>
<label><input type="radio" value="a">možnosť</label>
<label><input type="radio" value="b">možnosť</label>
<p class="why">Vysvetlenie (nepovinné)</p></div>
</div>
```

`quiz`, `variants`, `exam` a obrázky (`figure` s triedou `plot`, `phase`, `cell`, `drawing` alebo `task`, pozri `content/GRAFY.md`) musia byť na najvyššej úrovni súboru. Vzor variantov: `zapocet-2.html`, vzor skúšky s časovačom: `simulacia-skusky.html`.

## Na čo si dať pozor

- Slugy sú vo všetkých jazykoch rovnaké (slovenské), výsledky sú spoločné.
- **Nemeň existujúce slugy, `data-id` otázok ani `id` hodnotení.** Sú to kľúče uložených výsledkov, po zmene by sa stratili.
- Tvar dát v `lib/store.ts` meň len s prevodom starých dát vo funkcii `normalize`. Nové pole stačí pridať do `EMPTY`.
- Výsledky príkladov pred pridaním over výpočtom. Fakty o predmetoch (body, osnova, termíny) ber z Edisonu alebo webu FMT, nevymýšľaj ich.
- Práva strážia pravidlá v databáze, nie stránka. Nová tabuľka musí mať `enable row level security`, pravidlá, `grant` a kontrolu v `supabase/tests/access.mjs`.
- Súkromné je predvolené: udalosť aj poznámky vidí len autor, kým ich sám nezazdieľa.
- Tvar strany poznámok (`lib/notes/model.ts`) meň len tak, aby sa staré strany dali otvoriť.
- Repozitár je verejný: žiadne osobné údaje, známky ani tajné kľúče. Priečinok `resources/` sú súkromné podklady (Obsidian), zostáva len na disku. Súbory do commitu pridávaj menovite, nie cez `git add -A`.
- Pred pushom spusti `npm run build`.

## Vzhľad

Štvorčekový zošit: modrá je práca a odkazy, červená definície a vety, zelená hotové. V kalendári je modrá spoločná udalosť, červená fakulta, čiarkovaný okraj súkromná. Motív je matica v hranatých zátvorkách. Text nikdy nie je kurzívou ani verzálkami, karty nemajú farebný pruh na boku. Svetlý aj tmavý režim ide cez `light-dark()`.
