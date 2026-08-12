"use client";

// components/recursos/QueryErrorBoundary.tsx
//
// Estado "Error" de FE-001/002/003 ("falla la query → toast de error,
// patrón ARCH 3.4"). `useQuery` de Convex relanza el error de la query
// (ej. un ConvexError de `requireAuth`/`.get`) de forma síncrona en el
// próximo render — la única forma de capturarlo sin tumbar toda la app
// es un error boundary de React (debe ser class component, React no
// tiene un hook equivalente todavía). Comparte el mismo componente entre
// las 3 entidades en vez de reinventarlo por recurso.
import { Component, type ReactNode } from "react";
import { toast } from "sonner";
import { ConvexError } from "convex/values";

function errorMessage(error: unknown): string {
  if (error instanceof ConvexError) {
    return typeof error.data === "string" ? error.data : "Ocurrió un error inesperado";
  }
  return "Ocurrió un error inesperado";
}

export class QueryErrorBoundary extends Component<
  { children: ReactNode },
  { error: unknown }
> {
  state: { error: unknown } = { error: undefined };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidCatch(error: unknown) {
    toast.error(errorMessage(error));
  }

  render() {
    if (this.state.error) {
      return (
        <p className="text-sm text-muted-foreground" role="alert">
          No se pudo cargar la información. {errorMessage(this.state.error)}
        </p>
      );
    }
    return this.props.children;
  }
}
