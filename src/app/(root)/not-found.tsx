import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <Image src="/images/404.svg" alt="" width={592} height={421} priority className="w-full max-w-sm animate-float" />
      <h1 className="text-3xl font-bold text-amber-500">Página não encontrada</h1>
      <p className="text-lg text-white">O endereço mudou ou nunca existiu.</p>
      <Link href="/" className="mt-4 rounded-md bg-amber-500 px-6 py-3 font-bold text-black hover:bg-amber-400">
        Voltar ao início
      </Link>
    </main>
  );
}
