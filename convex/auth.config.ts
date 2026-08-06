// convex/auth.config.ts
//
// NF-001: conecta Convex con el JWT template "convex" de Clerk
// (claims aud: "convex", org_role: "{{org.role}}"). Sin este archivo,
// ctx.auth.getUserIdentity() siempre devuelve null — ver
// convex/_generated/ai/guidelines.md, sección "Authentication guidelines".
//
// domain = Issuer URL del proyecto de Clerk (Convex resuelve
// {domain}/.well-known/openid-configuration para el JWKS).
// applicationID = debe matchear el claim "aud" del JWT template.
export default {
  providers: [
    {
      domain: "https://oriented-fish-52.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
};
