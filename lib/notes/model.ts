/**
 * Strana poznámok má 1000 x 1400 jednotiek, na obrazovku sa len zväčší.
 * Prvky sa nikdy nemenia na mieste, zmena vytvorí nový. Vďaka tomu stačí na krok späť uložiť si zoznam.
 */
export const W = 1000, H = 1400;

/** pts: x, y, tlak (0 až 1) za sebou */
export type Stroke = { t: "pen" | "marker"; c: number; w: number; pts: number[] };
export type Text = { t: "text"; c: number; x: number; y: number; w: number; size: number; value: string };
export type Picture = { t: "image"; id: string; x: number; y: number; w: number; h: number };
export type Item = Stroke | Text | Picture;

export const isStroke = (i: Item): i is Stroke => i.t === "pen" || i.t === "marker";

const round = (n: number, k: number) => Math.round(n * k);

/** Body ťahu sa ukladajú ako rozdiely celých čísel, desatiny jednotky stačia. */
function pack(i: Item) {
  if (!isStroke(i)) return i;
  const pts: number[] = [];
  let x = 0, y = 0, p = 0;
  for (let k = 0; k < i.pts.length; k += 3) {
    const a = round(i.pts[k], 10), b = round(i.pts[k + 1], 10), c = round(i.pts[k + 2], 50);
    pts.push(a - x, b - y, c - p);
    [x, y, p] = [a, b, c];
  }
  return { ...i, pts };
}
function unpack(i: Item): Item {
  if (!isStroke(i)) return i;
  const pts: number[] = [];
  let x = 0, y = 0, p = 0;
  for (let k = 0; k < i.pts.length; k += 3) {
    x += i.pts[k]; y += i.pts[k + 1]; p += i.pts[k + 2];
    pts.push(x / 10, y / 10, p / 50);
  }
  return { ...i, pts };
}

const through = async (data: BlobPart, s: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(s)).arrayBuffer());

/** Prázdna strana je prázdny text. "z" na začiatku znamená gzip a base64, "j" obyčajný JSON. */
export async function encode(items: Item[]): Promise<string> {
  if (!items.length) return "";
  const json = JSON.stringify({ v: 1, items: items.map(pack) });
  if (typeof CompressionStream === "undefined") return `j${json}`;
  const bytes = await through(json, new CompressionStream("gzip"));
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `z${btoa(bin)}`;
}

export async function decode(data: string): Promise<Item[]> {
  if (!data) return [];
  const json = data[0] === "z" ? new TextDecoder().decode(await through(Uint8Array.from(atob(data.slice(1)), (c) => c.charCodeAt(0)), new DecompressionStream("gzip"))) : data.slice(1);
  return (JSON.parse(json) as { items: Item[] }).items.map(unpack);
}
