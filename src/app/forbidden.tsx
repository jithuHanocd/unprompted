import { Footer } from "@/components/Footer";
import { ForbiddenMessage } from "@/components/ForbiddenMessage";
import { Header } from "@/components/Header";

// For pages outside the site layout. Pages inside it use (site)/forbidden.tsx.
export default function Forbidden() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <ForbiddenMessage />
      </main>
      <Footer />
    </>
  );
}
