export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          SaaS Template
        </h1>
        <p className="mt-4 text-muted-foreground">
          A multi-tenant SaaS template for Next.js. Auth, organizations, email
          and billing, installed once.
        </p>
      </div>
    </main>
  );
}
