/** Farba podľa mena, aby bol ten istý človek všade rovnaký. */
export function Avatar({ name, size = 32, title }: { name: string; size?: number; title?: boolean }) {
  const tint = [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)!) % 5, 7);
  return <span className={`avatar a${tint}`} style={{ width: size, height: size, fontSize: size * 0.44 }} title={title ? name : undefined} aria-hidden="true">{[...name][0]?.toUpperCase()}</span>;
}
export const Avatars = ({ names }: { names: string[] }) => (
  <span className="avatars" role="img" aria-label={names.join(", ")}>
    {names.slice(0, 3).map((n) => <Avatar key={n} name={n} size={30} title />)}
    {names.length > 3 && <span className="avatar a5" style={{ width: 30, height: 30, fontSize: 13 }}>+{names.length - 3}</span>}
  </span>
);
