import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">InfraHub</h1>
      <p className="text-sm text-muted-foreground">
        Catálogo interno de dominios, cuentas de proveedores y servidores.
      </p>
      <nav className="flex gap-4 text-sm underline">
        <Link href="/dominios">Dominios</Link>
        <Link href="/cuentas-proveedores">Cuentas de Proveedores</Link>
        <Link href="/servidores">Servidores</Link>
      </nav>
    </main>
  );
}
