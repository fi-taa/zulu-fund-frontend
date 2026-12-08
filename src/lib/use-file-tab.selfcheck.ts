import { withTab } from "./use-file-tab";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(withTab("/applications/ZT-1", "overview") === "/applications/ZT-1", "default tab omits query");
assert(withTab("/applications/ZT-1", "sizer") === "/applications/ZT-1?tab=sizer", "non-default adds tab");
assert(withTab("/applications/ZT-1/edit?x=1", "sizer") === "/applications/ZT-1/edit?x=1&tab=sizer", "joins existing query");

console.log("use-file-tab.selfcheck: ok");
