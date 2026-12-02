import SignInForm from "@/components/auth/SignInForm";
import SignInPromo from "@/components/auth/SignInPromo";

export const metadata = {
  title: "Sign In — FixMate",
  description:
    "Sign in to your FixMate account to manage repair bookings, appointments and technicians.",
};

export default function SignInPage() {
  return (
    <div className="relative isolate min-h-[calc(100vh-4rem)] overflow-hidden bg-linear-to-b from-slate-50 via-white to-brand-50/60">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 right-[-8%] h-80 w-80 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-[-8%] h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-accent-100/40 blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:items-start lg:gap-12 lg:py-14">
        <SignInPromo />

        <div className="mx-auto w-full max-w-xl lg:max-w-none">
          {/* When Better Auth is configured, pass the auth client handlers:
              onSignIn={({ email, password, rememberMe }) => authClient.signIn.email(...)}
              onGoogleSignIn={() => authClient.signIn.social({ provider: "google" })} */}
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
