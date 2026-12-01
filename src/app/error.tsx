"use client";

import { Button } from "@/components/ui/button";
import { IntroHeading } from "@/components/ui/intro-heading";

/** Shown when a page fails unexpectedly. Details stay in the server log. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-md p-6">
      <IntroHeading
        title="Something went wrong"
        intro="NextPay couldn't load this screen. Your data is safe. Try again in a moment."
      />
      <Button onClick={reset} className="mt-4">
        Try again
      </Button>
    </main>
  );
}
