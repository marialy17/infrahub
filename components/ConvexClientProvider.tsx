"use client";

// Conecta el cliente de Convex con la sesión de Clerk: ConvexProviderWithClerk
// intercambia el JWT del template "convex" (ver convex/auth.config.ts) por
// cada llamada, para que ctx.auth.getUserIdentity() resuelva en el server.
// Sin esto, useQuery/useMutation del lado del cliente nunca llevan identidad,
// aunque ClerkProvider ya esté montado.
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ConvexReactClient } from "convex/react";
import { useAuth } from "@clerk/nextjs";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}
