import type { Metadata } from "next";
import { Progress } from "@/components/Progress";
import { allInfo } from "@/lib/content";

export const metadata: Metadata = { title: "Progres" };

export default function Page() {
  return <div className="wrap page"><h1>Progres</h1><Progress info={allInfo()} /></div>;
}
