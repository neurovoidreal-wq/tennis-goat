# The Tennis GOAT — Landing Page

Static landing page that sends visitors to the Discord (https://discord.gg/d2TXEk4mt6), with the Meta Pixel (1484833883459554) tracking PageView, ViewContent, AddToCart, InitiateCheckout, AddPaymentInfo and Purchase.

## Deploy

Every push to `main` uploads the site to the Hostinger KVM through `.github/workflows/deploy.yml`.

Repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `SSH_HOST` | KVM IP address |
| `SSH_USER` | SSH user (e.g. `root`) |
| `SSH_KEY` | private key whose public key is in the server's `~/.ssh/authorized_keys` |
| `SSH_PORT` | optional, defaults to 22 |

First-time server setup: `bash deploy/setup-server.sh yourdomain.com`
