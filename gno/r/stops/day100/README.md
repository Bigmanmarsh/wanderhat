# Day 100 stop for Wanderhat

A ready checker for the Day 100 team to deploy under their own namespace (`nym-finney001`).
Day 100 itself needs no change: the checker reads `BadgeOf` and `IsFounding`.

1. Deploy only `gnomestop.gno` and `gnomod.toml` to `gno.land/r/nym-finney001/gnomestop/v1`.
2. Once package review has switched it on, call `ProposeStop` on
   `gno.land/r/g1lqmhwlz3hagn5rdqr8wz2umlqtg4n42r8sasn6/wanderhat/v1` with:

| Argument | Value |
|---|---|
| key | `day100` |
| name | `Day 100` |
| app | `gno.land/r/nym-finney001/day100` |
| checker | `gno.land/r/nym-finney001/gnomestop/v1` |
| item | `gembadge` |
| category | `milestones` |
| how | `Claim your free Day 100 badge, then visit` |

3. We read the deployed source and approve it.
