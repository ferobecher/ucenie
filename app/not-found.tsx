import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>Táto stránka neexistuje</h1>
      <p>Kapitola sa mohla premenovať. Nájdeš ju v zozname predmetov.</p>
      <p><Link className="btn" href="/plan">Otvoriť predmety</Link></p>
    </div>
  );
}
