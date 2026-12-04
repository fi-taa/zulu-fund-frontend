"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";

export default function BorrowersPage() {
  const { borrowers, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="space-y-5">
      <header>
        <h1 className="zf-h1">Borrowers</h1>
        <p className="zf-lede">Project promoters with loans or applications in the MVP portfolio. In DBE terms these are project promoters, not retail customers.</p>
      </header>
      <div className="zf-table-wrap">
        <table className="zf-table min-w-[680px]">
          <thead><tr>
            <th>Borrower</th><th>Location</th><th className="text-right">Total borrowed</th>
            <th className="text-right">Active loans</th><th className="text-right">Missed</th><th>Watchlist</th>
          </tr></thead>
          <tbody>
            {borrowers.map((b) => (
              <tr key={b.id}>
                <td><Link href={`/borrowers/${b.id}`} className="font-semibold hover:underline">{b.name}</Link><span className="block text-xs text-slate-500">{b.email}</span></td>
                <td>{b.location}</td>
                <td className="zf-num text-right">{formatMoney(b.totalBorrowed)}</td>
                <td className="zf-num text-right">{b.activeLoans}</td>
                <td className="zf-num text-right">{b.missedPayments}</td>
                <td><StatusBadge status={b.watchlist} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
