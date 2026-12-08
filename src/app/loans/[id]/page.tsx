"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { loanFileHref, LOAN_TAB_TO_FILE } from "@/lib/file-href";

/** Bookmarks to /loans/LN-* land on the continuous application file desk. */
export default function LoanDetailRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loans, loaded } = useStore();

  const loan = loans.find((l) => l.id === params.id);
  const rawTab = searchParams.get("tab") ?? "repay";
  const fileTab = LOAN_TAB_TO_FILE[rawTab] ?? "repay";

  useEffect(() => {
    if (!loaded || !loan) return;
    router.replace(loanFileHref(loan, fileTab as "repay" | "watch" | "milestones" | "overview" | "trail"));
  }, [loaded, loan, fileTab, router]);

  if (!loaded) return <LoadingSkeleton rows={4} />;
  if (!loan) {
    return (
      <div className="space-y-4">
        <EmptyState title="Loan not found" body={`No loan with ID ${params.id}.`} />
        <Link href="/loan-book" className="font-semibold hover:underline">
          ← Back to the loan book
        </Link>
      </div>
    );
  }

  return (
    <p className="text-sm text-zf-muted" role="status">
      Opening file {loan.applicationId}…
    </p>
  );
}
