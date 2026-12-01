import Link from "next/link";
import { IntroHeading } from "@/components/ui/intro-heading";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md p-6">
      <IntroHeading
        title="Nothing here"
        intro="That page doesn't exist in NextPay."
      />
      <Link href="/" className="btn mt-4 grid place-items-center">
        Back to home
      </Link>
    </main>
  );
}
