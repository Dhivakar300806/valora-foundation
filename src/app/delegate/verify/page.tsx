import Link from "next/link";
export const metadata = {
  title: "Sign-in link invalid",
  robots: { index: false, follow: false },
};
export default function DelegateVerifyInvalidPage() {
  return (
    <main id="main" className="standalone-state">
      <span className="micro-label">LINK EXPIRED</span>
      <h1>This sign-in link isn’t valid.</h1>
      <p>
        Sign-in links work for 1 hour. Request a new one and open the most
        recent email to continue.
      </p>
      <Link href="/delegate/login" className="button button-primary">
        Request a new link →
      </Link>
    </main>
  );
}
