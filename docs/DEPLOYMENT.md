# Testnet deployment manifest

Stellar **testnet only** — no real funds. Recorded from the deployment run of
2027-01-01 (UTC). Verify any ID below on Stellar Expert (testnet) or Stellar
Lab before relying on it.

## Live contracts

| Item                   | Value                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------- |
| Factory contract       | `CDE3BHHXTCKCOUKNA4WHCAU3A6OFX76DE2V4BXUM35ELHE2HJ4HVI7HB`                                                |
| Factory admin/deployer | `GADYLPK6HQE7H7GFYMQGIQQRBCPKEEKSLHYUXMY4DMO62I7NGFUM2TUE`                                                |
| USDC token (testnet)   | `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`                                                |
| Circle WASM hash       | `6fc2afdbae748cbc1e4e588d4067e5624b89a0c2619d89edf902132789488f10`                                        |
| Factory WASM hash      | `af0fdd8feb4595de163e755d9e131b0ed9044d01d09825bd1fb04d0a308041c7`                                        |
| Soroban RPC            | `https://soroban-testnet.stellar.org`                                                                     |
| Explorer               | https://stellar.expert/explorer/testnet/contract/CDE3BHHXTCKCOUKNA4WHCAU3A6OFX76DE2V4BXUM35ELHE2HJ4HVI7HB |

## Deployment transactions

| Step                                   | Transaction                                                        |
| -------------------------------------- | ------------------------------------------------------------------ |
| Upload savings-circle WASM             | `983129744723bc42efbfdcd86cd66a8ac941f807336e912b67601fe016af8866` |
| Upload factory WASM                    | `eda73dabc42c79d1192faf93ac0ecad683fe024a1edeba04ef468e6d8f23056b` |
| Deploy factory                         | `d2069de6ef935a0fb63076df3defe8b5602c021f9b8bc834bf3dbd90796f4f44` |
| Initialize factory (admin + WASM hash) | `d75f5592d9db5ed41f267161dda7af8d5845b3bff6f8e17111a43ac027cdac3e` |

## Abandoned deployment (do not use)

An earlier factory deployment from the same run —
`CAMIGYCIQWCAUJU2UVD2XDFRVQTXJEP6DU3NLIGHSCCCUBOAPRVSOKL6` (deploy tx
`1361fd9463c4dd1c7b361096029cf45828ccd3284469db85446cc448aaef097a`) — was
deployed from a WASM whose `initialize` export was corrupted by a guest-link
export collision between the factory and savings-circle crates (both export
`initialize`). It was never initialized and holds no funds; it is abandoned.
The fixed factory above is the canonical deployment.

## App configuration

Set these in Vercel (and `.env.local` for local dev), then redeploy:

```env
NEXT_PUBLIC_PACTFI_FACTORY_CONTRACT=CDE3BHHXTCKCOUKNA4WHCAU3A6OFX76DE2V4BXUM35ELHE2HJ4HVI7HB
NEXT_PUBLIC_USDC_CONTRACT=CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA
NEXT_PUBLIC_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NEXT_PUBLIC_STELLAR_NETWORK=testnet
```

## Redeploying

From a machine with Rust + Stellar CLI (see `docs/LOCAL_DEV.md`):

```bash
export STELLAR_DEPLOYER=<keyring-alias>
export PACTFI_USDC_CONTRACT=CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA
bash scripts/deploy-testnet.sh
```

Or dispatch the **Deploy to Stellar Testnet** GitHub Actions workflow
(`build-only` compiles and uploads WASM; `deploy` additionally deploys using
the `STELLAR_DEPLOYER_SECRET` / `STELLAR_DEPLOYER_PUBLIC` repository secrets).

## Pending

- End-to-end walkthrough with 2–3 funded testnet accounts balancing:
  create → invite → join → contribute → payout, plus default/refund path.
  Record those transaction hashes here when completed.
- `cargo test` suite execution in CI (blocked until GitHub Actions billing
  lock clears; local compile of both crates is verified).
