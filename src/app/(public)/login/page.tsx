import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Container from "@/components/layouts/Container";
import LoginCard from "@/components/auth/LoginCard";
import { safeWisatawanRedirect } from "@/lib/public-routes";
import { getMe } from "@/services/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = {
  title: "Masuk | Nusawis",
};

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Container>
      <div className="fixed inset-0 -z-10">
        <Image
          src="/assets/bg-1.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-left"
        />
      </div>

      <section className="flex min-h-screen items-start justify-center px-4 py-8 sm:px-6 lg:justify-end lg:px-[5%]">
        <div className="flex w-full justify-center lg:justify-end">
          <Suspense
            fallback={
              <div inert className="contents">
                <LoginCard />
              </div>
            }
          >
            <LoginCardWithRedirect searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </Container>
  );
}

async function LoginCardWithRedirect({ searchParams }: { searchParams: SearchParams }) {
  const [{ redirect: target, registered }, user] = await Promise.all([searchParams, getMe().catch(() => null)]);
  const redirectTo = safeWisatawanRedirect(target);
  if (user?.role === "USER") redirect(redirectTo);
  return <LoginCard redirectTo={redirectTo} justRegistered={registered === "1"} />;
}
