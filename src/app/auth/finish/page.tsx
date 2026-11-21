import { Suspense } from "react";
import { FinishSignIn } from "@/components/finish-sign-in";
import { Spinner } from "@/components/ui";

export default function FinishPage() {
  return (
    <Suspense fallback={<Spinner label="Signing you in…" />}>
      <FinishSignIn />
    </Suspense>
  );
}
