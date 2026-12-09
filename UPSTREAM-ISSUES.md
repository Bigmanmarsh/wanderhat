# Gno issues found while building Wanderhat

Filed on github.com/gnolang/gno on 9 Dec 2026.

## 1. `addpkg` reports success for a package that imports a private realm, but the package is never stored

Filed: [gnolang/gno#6594](https://github.com/gnolang/gno/issues/6594)

**Network:** onyx-1 (node v1.0.0-rc.0), 7 Dec 2026.

**What happened:** we deployed a realm that imports `gno.land/r/g1f4k94fjje9tpeekkrnyv2qc7stwxdqp9vcfjg8/advent/v1`, whose `gnomod.toml` has `private = true`.

- `gnokey maketx addpkg` printed `OK!`; the block result is `success:true`, about 4.7M gas was charged.
  - tx `0qe7z0q/heBh4xhWEG9HboI4/j3mAKjW9Ij1u/74puY=` (height 1688813)
  - tx `m6rEGhn7nZ+TH7L/IXdKk1GJxjvEVWNWimWrAJbw5Dk=` (height 1689120), same code without non-ASCII text
- But `vm/qfile`, `vm/qeval` and gnoweb all say the package does not exist, and `vm/qpaths` does not list it.

**Expected:** the transaction should fail with the type-checker's error
`import path "…" is private and cannot be imported`, so the deployer is not charged and knows why.

**Why it matters:** the deployer sees success, pays gas, and only finds out by querying.

## 2. Public RPC could not see newly added packages for about two hours

Filed: [gnolang/gno#6595](https://github.com/gnolang/gno/issues/6595)

On 7 Dec 2026, from roughly 10:10 to 12:15 UTC, `vm/qfile` / `vm/qeval` on `rpc.onyx.testnets.gno.land`
returned "package not found" for every package added since about block 1,686,000 (ours and other teams'),
while transactions calling those packages succeeded. It recovered by itself.
