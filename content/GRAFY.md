# Grafy v kapitolách

Graf je `<figure class="plot">` na najvyššej úrovni súboru (nie v `details`, `.ex` ani `.variants`). Kreslí ho knižnica Mafs, výrazy číta `lib/expr.ts`, zápis `lib/plot.ts`. Chybný výraz zhodí build.

```html
<figure class="plot" data-x="-2..3" data-y="-1..4"
  data-f="x^2 | blue | \(x^2\); 2x-1 | red | dash | 0..2"
  data-p="1,1 | min | green"><figcaption>Popis</figcaption></figure>
```

| Atribút | Význam |
|---|---|
| `data-x`, `data-y` | povinné rozsahy `od..do`, čísla môžu byť aj `-2*pi` |
| `data-pi` | násobky π na osi x |
| `data-f` | krivky oddelené `;`, nastavenia `\|`: farba, `dash`, úsek `a..b`, popis do legendy `\(...\)` |
| `data-area` | plocha medzi krivkami: `f \| g \| a..b \| farba` |
| `data-p` | body: `x,y \| popis \| open \| farba` |
| `data-v` | zvislé čiarkované čiary: `1; pi/2` |
| `data-seq` | postupnosť s premennou `n`: `(1+1/n)^n` |
| `data-param` | posuvník použiteľný vo výrazoch: `a: -3..3 = 1` |
| `data-mode`, `data-at` | hýbateľný graf, pozri nižšie |

Farby: `blue`, `red`, `green`, `amber`, `gray`. Funkcie: `sin cos tg cotg arcsin arccos arctg arccotg sinh cosh tgh exp ln log sqrt cbrt abs sgn floor`, konštanty `pi`, `e`.

| `data-mode` | `data-at` | Čo robí (s prvou krivkou) |
|---|---|---|
| `tangent` | x0 | dotyčnica, bod sa dá ťahať |
| `secant` | x0 | sečnica s posuvníkom h |
| `riemann` | a,b | dolný a horný súčet |
| `upto` | a | plocha od a po ťahaný bod |
| `taylor` | x0 | Taylorov polynóm, koeficienty v `data-coef="0,1,0,-1/6"` |
| `limit` | x0,L | pásy ε a δ; s `data-seq` stačí L |
| `free` | nič | vlastná funkcia, f′ a f″, posúvanie a približovanie |

Preklad kapitoly musí mať rovnaké `data-f`. Desatinná čiarka alebo bodka sa riadi jazykom sama.

## Diagramy, bunky a obrázky

Okrem grafov sú v kapitolách ešte štyri druhy obrázkov. Aj tie musia byť na najvyššej úrovni súboru a majú `figcaption`.

```html
<figure class="phase" data-d="fe-c" data-c="0.4" data-t="740"><figcaption>Popis</figcaption></figure>
<figure class="cell" data-h="1,1,0" data-u="1,1,1"><figcaption>Popis</figcaption></figure>
<figure class="drawing" data-n="zrna"><figcaption>Popis</figcaption></figure>
<figure class="task" data-n="tensile"><figcaption>Popis</figcaption></figure>
```

| Trieda | Čo to je | Atribúty |
|---|---|---|
| `phase` | rovnovážny diagram s ťahateľným bodom, pákou a krivkou chladnutia | `data-d` diagram z `lib/phase.ts`, `data-c` zloženie v %, `data-t` teplota, `data-parts` začne štruktúrnym opisom, `data-bare` skryje popisy a krivku za tlačidlo Ukázať riešenie, `data-fill="phases"` alebo `"parts"` je slepý diagram na doplnenie (body sú v `fill` pri diagrame) |
| `cell` | kubická bunka s rovinou a smerom | `data-h` indexy roviny, `data-u` indexy smeru |
| `drawing` | nehybná kresba z `lib/drawings.ts`, texty sú v `i18n/drawings.ts` | `data-n` názov kresby |
| `task` | úloha z cvičenia s výberom zadania a riešením, komponent v `components/tasks/`, zadania v `lib/tasks.ts`, `lib/program3.ts` a `lib/la.ts` | `data-n`: `tensile` (Program 1), `miller` (Program 2), `program3`, `ira`, `pearlite`; Lineárna algebra krok za krokom: `system`, `inverse`, `lu`, `det`, `congruence`; v rovine: `plane`, `eigen`, `coords`, `gram`; `surface`, `gershgorin`, `fern`, `wire` |

Nový diagram pridaj do `diagrams` v `lib/phase.ts`: hranice fáz sú body `[teplota, zloženie]`, podiely aj krivku chladnutia z nich dopočíta kód. Pri vymyslených hodnotách nastav, že ide o model, stránka to potom pod diagramom napíše.

## Vektorové obrázky (LA)

Nehybný obrázok s vektormi, priamkami a rovinami z presných čísel príkladu. Kreslí ho `lib/vec.ts` pri builde, do prehliadača ide len SVG. Popisky píš priamo do atribútov, v preklade ich prelož.

```html
<figure class="vec" data-x="-1..4" data-y="-1..4" data-items="v 2,1 | blue | u; l 0,0>1,1 | gray | dash; p 1,1 | green | @e | (1,1)"><figcaption>Popis</figcaption></figure>
<figure class="vec"><i data-t="pred" data-items="…"></i><i data-t="po" data-items="…"></i><figcaption>Dva panely vedľa seba</figcaption></figure>
<figure class="vec" data-dim="3" data-view="35,22" data-items="v 1,0,1 | blue | b₁; f 0,0,0 2,0,2 2,2,2 0,2,0 | blue"><figcaption>3D</figcaption></figure>
```

Položky oddeľuje `;`, nastavenia `|`: `v A>B` vektor (bez `A>` z počiatku), `s A>B` úsečka, `l A>B` priamka cez dva body, `p` bod, `o` prázdny bod, `f A B C …` plocha, `t` text, `g a b` mriežka s bázou a, b. Farby ako pri grafoch a `ink`, ďalej `dash`, `thin`, `bold`, smer popisu `@n @s @e @w @ne @nw @se @sw` (pri šípke `@m` = do stredu). V popisoch nepíš `;` ani `|`. Panel: `data-x`, `data-y`, `data-t` nadpis, `data-ax="x₁,x₂"`, `data-axes="off"`; 3D: `data-dim="3"`, `data-view="azimut,výška"`, `data-r="0..3"` dĺžka osí, `data-size`.
