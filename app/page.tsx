import { Home } from "@/components/Home";
import { allInfo } from "@/lib/content";

export default function Page() {
  return <Home info={allInfo()} />;
}
