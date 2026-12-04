import type { Metadata } from "next";
import { NotesPage } from "@/components/notes/NotesList";
import { dict, type Lang } from "@/i18n";
import { allInfo } from "@/lib/content";

type Props = { params: Promise<{ lang: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({ title: dict((await params).lang as Lang).notesNav });

export default async function Page({ params }: Props) {
  return <NotesPage info={allInfo((await params).lang as Lang)} />;
}
