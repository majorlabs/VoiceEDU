import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="screen ink flex flex-col p-5">
      <header>
        <Logo />
      </header>
      <main className="m-auto max-w-sm space-y-6 text-center">
        <h1 className="display text-4xl">There is nothing on this page</h1>
        <Link href="/" className="button button-solid">
          Go to my notebooks
        </Link>
      </main>
    </div>
  );
}
