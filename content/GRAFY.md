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
