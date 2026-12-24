# Research brief — BitTorrent distribution, wallets, and application design

Date: 2026-12-23 · Scope: technology research for Project Midas (local P2P model catalog, seed/leech channels, registry).

## Source split
- Primary specifications: bittorrent.org BEP 3 (protocol), BEP 5 (DHT), BEP 14 (LSD), BEP 29 (uTP), BEP 37 (anonymous proxies), BEP 52 (v2/merkle).
- Implementation behavior: libtorrent manual/features/security-audit (2.1.x).
- Wallet: WalletConnect docs (sessions, relay, Project ID, namespaces, proposal expiry).
- Security research: USENIX WOOT '15 DRDoS paper; libtorrent audit; academic analysis of MSE identifiability.
- Industry/market: BitTorrent BTT white paper (2026) for on-chain/supply-chain claims.

## Findings

1. **Tracker vs DHT vs LSD.** BEP 3 defines trackers as peer introductions; BEP 5 adds a Kademlia DHT so trackerless torrents work; BEP 14 adds LAN multicast discovery. libtorrent supports all three plus multi-tracker and lt-trackers exchange. Implication: a public service needs at least one reliable tracker or a DHT-reliant swarm; neither is guaranteed, so the UI must show "peers found: 0 / unknown" honestly.

2. **BitTorrent v2 (BEP 52).** SHA-256, per-file Merkle trees with 16 KiB leaves, only roots in the metainfo, block-level validation (corrupt 16 KiB block identified), smaller metadata, file-level content addressing, hybrid v1+v2 torrents. Benefit: better integrity for large model files, cross-torrent dedup by identical merkle roots, selective/partial verification. Our current builder emits v1 only; adding v2/hybrid is a real capability, not a cosmetic one.

3. **Encryption/obfuscation is not security.** MSE/PE uses an RC4-style key exchange keyed by infohash; it was designed to defeat DPI, and analysis shows the first ~100 packets can still identify obfuscated BitTorrent with >96% accuracy; effective strength is estimated 60–80 bits. libtorrent's own audit says protocol encryption is not intended as authentication/confidentiality. Implication: do not market MSE as "blockchain-grade encryption"; use it (if at all) as obfuscation, and use TLS for transport to our own API plus application-level encryption for files when real confidentiality is required.

4. **Abuse surface.** The WOOT '15 paper shows BitTorrent/uTP/DHT/MSE can be used for distributed reflective DoS (reflection/amplification). Any public swarm must rate-limit, avoid open relays, and consider uTP/LEDBAT and port-mapping behavior. Our local-only service reduces exposure; public hosting raises it.

5. **WalletConnect.** Integration requires a Project ID, the WalletConnect relay, and session permissions/namespaces; sessions expire and proposals time out (~5 minutes); wallets request approval for each request. It is a transport for wallet signing/requests, not an encryption or file-storage layer. Implication: WalletConnect can authenticate an owner and sign messages/transactions, but it cannot "encrypt a 4 GB model" or embed it on-chain.

6. **On-chain reality.** The BTT white paper frames Merkle roots plus publisher signatures as supply-chain credentials; that is a pointer/proof-of-integrity pattern, not "store the model on-chain". Multi-GB payloads belong on IPFS/Arweave or similar with a hash/pointer on-chain. A token can represent rights/access/ownership only after legal and token-standard design.

7. **Application-level implications for Midas.** Show swarm health transparently (seeds/peers/availability), support v1+v2 hybrid metadata, offer application-level encryption with user-held keys (WebCrypto + wallet-signed key agreement) rather than claiming protocol encryption, and treat registry entries as off-chain until a chain/standard is chosen.

## What this changes in the build
- Keep v1 metadata now; add v2/hybrid generation behind a flag.
- Add swarm diagnostics (sources of peers, errors, availability) instead of a single "seeders" number.
- Add an encryption design doc with key custody, and label current uploads as unencrypted.
- Add abuse/rate-limit and abuse-contact paths before public exposure.
- Keep registry off-chain; document the on-chain path as a design with storage/pointer/legal prerequisites.

## Non-claims
No live swarming, public hosting, on-chain minting, WalletConnect session, or file encryption was implemented by this research. All figures above come from the cited sources and should be re-verified against current versions before use.
