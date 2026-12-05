import AuthBrand from "@/components/auth/AuthBrand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col px-4 py-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto my-auto w-full max-w-[400px]">
        <AuthBrand />
        {children}
      </div>
    </main>
  );
}
