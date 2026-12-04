import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = { title: "404 | Učenie" };

export default function GlobalNotFound() {
  return <Shell lang="sk" detect><NotFound /></Shell>;
}
