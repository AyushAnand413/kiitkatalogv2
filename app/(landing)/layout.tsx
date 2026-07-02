import { auth } from "@/auth";
import { Navbar } from "@/components/layout/navbar";

export default async function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user?.email
    ? {
        name: session.user.name ?? session.user.email,
        email: session.user.email,
        image: session.user.image,
      }
    : null;

  return (
    <main className="min-h-screen bg-black">
      <Navbar user={user} />
      {children}
    </main>
  );
}