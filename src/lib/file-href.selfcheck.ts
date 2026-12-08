import { fileHref, loanFileHref, LOAN_TAB_TO_FILE } from "./file-href";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(fileHref("ZT-1") === "/applications/ZT-1", "default overview omits tab");
assert(fileHref("ZT-1", "docs") === "/applications/ZT-1?tab=docs", "docs tab");
assert(loanFileHref({ applicationId: "ZT-1" }) === "/applications/ZT-1?tab=repay", "loan → repay");
assert(LOAN_TAB_TO_FILE.schedule === "repay", "legacy schedule");
assert(LOAN_TAB_TO_FILE.notes === "trail", "legacy notes");

console.log("file-href.selfcheck: ok");
