# Test-only folders

- `deps/`: copies of standard gno.land packages (avl, uassert...) so tests run offline on Windows. Never deployed; the chain already has them.
- `stubs/`: tiny stand-ins for the real apps (Taproom, Hearthstitch, sys/users) at the same paths, so checker tests run locally. Never deployed; on testnet the checkers import the real apps.
