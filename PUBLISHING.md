# Publishing riftunia.com

**The agent runs these steps, not the owner.** The owner only says "publish" and, when a step needs
it, signs in to GitHub or Namecheap in the browser (the agent never types passwords or one-time codes).
Run the steps in order: GitHub's docs say to set the custom domain on GitHub **before** pointing DNS
at it, so nobody else can claim the domain in between.

Written 2026-11-24. GitHub Pages' IP addresses below were checked that day against GitHub's docs
("Managing a custom domain for your GitHub Pages site") and against DNS for
`provostprovost.github.io`. Check them again before step 5 (see "Re-check the IPs").

| | |
| :-- | :-- |
| Repo | `provostprovost/riftunia-site` (private until step 2) |
| Branch / folder | `main` / `/` (root) |
| Custom domain | `riftunia.com` (apex); `www.riftunia.com` redirects to it |
| DNS | Namecheap **BasicDNS**, edited in Domain List → riftunia.com → **Manage** → **Advanced DNS** |
| Email | `support@riftunia.com` uses Namecheap email forwarding: **never touch its MX or TXT records** |

## 0. Before starting

1. The site is final: re-read `index.html`, `privacy/index.html` and `support/index.html`. If the
   game changed since the privacy check (new SDK, network call, sign-in, notifications, anything that
   collects an identifier), update the policy and its effective date first.
2. At launch, change "Coming soon to the App Store" on the landing page to the App Store link.
3. In Namecheap, confirm the domain's **Nameservers** (Domain tab) say **Namecheap BasicDNS**. (On
   2026-11-24 public DNS had no nameservers for riftunia.com at all; if `dig +short NS riftunia.com`
   is still empty, find out why before going on.)
4. Write down the current Advanced DNS records (screenshot or list), so anything removed by mistake
   can be put back.

## 1. (Recommended) Verify the domain for the GitHub account

Stops anyone else from ever publishing a Pages site on riftunia.com.

1. github.com → profile picture → **Settings** → **Pages** → **Add a domain** → `riftunia.com`.
2. GitHub shows a TXT record. Add it in Namecheap Advanced DNS → **Add new record** → **TXT Record**:
   Host `_github-pages-challenge-provostprovost`, Value: the code GitHub shows, TTL Automatic.
3. Wait a few minutes, then **Verify** on GitHub. Keep this TXT record forever (it's not an email record).

## 2. Make the repo public

GitHub Pages on a personal free account needs a public repo. Tell the owner first: the full history
becomes public (it holds only the site files; nothing secret).

```sh
gh repo edit provostprovost/riftunia-site --visibility public --accept-visibility-change-consequences
gh repo view provostprovost/riftunia-site --json visibility   # expect "PUBLIC"
```

## 3. Enable GitHub Pages from `main`

```sh
gh api -X POST repos/provostprovost/riftunia-site/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

(`.nojekyll` is in the repo, so the files are served as they are.)

## 4. Set the custom domain

```sh
gh api -X PUT repos/provostprovost/riftunia-site/pages -f cname=riftunia.com
gh api repos/provostprovost/riftunia-site/pages --jq '{cname, status, html_url}'
```

The repo's `CNAME` file already says `riftunia.com`; this makes the Pages setting match it. Use the
apex, not `www`: with the `www` CNAME record from step 5 in place, GitHub Pages redirects
`www.riftunia.com` to `riftunia.com` by itself.

## 5. Namecheap Advanced DNS

Namecheap → Domain List → riftunia.com → **Manage** → **Advanced DNS** → **Host Records**.

### Re-check the IPs

```sh
dig +short provostprovost.github.io A      # expect the four 185.199.x.153 addresses below
dig +short provostprovost.github.io AAAA   # expect the four 2606:50c0:800x::153 addresses below
```

If they differ from the table, use GitHub's docs ("Managing a custom domain for your GitHub Pages
site" → "Configuring an apex domain") and update this file.

### Delete these Namecheap default records

A new Namecheap domain on BasicDNS comes with parking records. Delete (trash icon) **only** these, if present:

| Type | Host | Value |
| :-- | :-- | :-- |
| CNAME Record | `www` | `parkingpage.namecheap.com.` |
| URL Redirect Record | `@` | `http://www.riftunia.com/` (unmasked) |

Also delete any other **A**, **AAAA**, **ALIAS** or **URL Redirect** record on host `@`, and any
other record on host `www`. Namecheap won't keep an A record next to a URL Redirect on the same host.

### Add these records (TTL: Automatic)

| Type | Host | Value |
| :-- | :-- | :-- |
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| AAAA Record | `@` | `2606:50c0:8000::153` |
| AAAA Record | `@` | `2606:50c0:8001::153` |
| AAAA Record | `@` | `2606:50c0:8002::153` |
| AAAA Record | `@` | `2606:50c0:8003::153` |
| CNAME Record | `www` | `provostprovost.github.io.` |

The `www` CNAME points at `provostprovost.github.io`, **without** the repo name. Click the green
check (**Save all changes**) after adding them.

### Never touch (email forwarding for support@riftunia.com)

- The **Mail Settings** section (it should say **Email Forwarding**) and its **MX** records
  (`eforward1.registrar-servers.com` … `eforward5.registrar-servers.com`). Don't change the
  Mail Settings dropdown.
- The **TXT** record on host `@` with the SPF value `v=spf1 include:spf.efwd.registrar-servers.com ~all`,
  and any other TXT record (DKIM, verification) that was there before. The only TXT record this
  process adds is the GitHub challenge from step 1.

If anything in those looks wrong, stop and ask the owner; don't "fix" it.

## 6. Wait for DNS and the certificate

```sh
dig +short riftunia.com A          # the four 185.199.x.153 addresses
dig +short riftunia.com AAAA       # the four 2606:50c0:800x::153 addresses
dig +short www.riftunia.com CNAME  # provostprovost.github.io.
dig +short riftunia.com MX         # still the eforward records (email untouched)
gh api repos/provostprovost/riftunia-site/pages/health
gh api repos/provostprovost/riftunia-site/pages --jq '.https_certificate'
```

DNS usually shows within 30 minutes (up to 48 hours). GitHub then issues a Let's Encrypt
certificate, usually within an hour of DNS being right; wait until `https_certificate.state` is
`approved`. If it sticks, remove and re-add the custom domain (step 4) to retry.

## 7. Enforce HTTPS

```sh
gh api -X PUT repos/provostprovost/riftunia-site/pages -F https_enforced=true
gh api repos/provostprovost/riftunia-site/pages --jq '{https_enforced, cname}'
```

(Or: repo **Settings** → **Pages** → tick **Enforce HTTPS**. The box is greyed out until the certificate exists.)

## 8. Check it

```sh
curl -sI http://riftunia.com/            | head -3   # 301 to https://riftunia.com/
curl -sI https://www.riftunia.com/       | head -3   # 301 to https://riftunia.com/
curl -sI https://riftunia.com/           | head -1   # 200
curl -sI https://riftunia.com/privacy/   | head -1   # 200
curl -sI https://riftunia.com/support/   | head -1   # 200
```

Then open the three pages on a phone, and send a test email to support@riftunia.com to confirm
forwarding still works.

## 9. App Store Connect

| Field | URL |
| :-- | :-- |
| Privacy Policy URL | `https://riftunia.com/privacy/` |
| Support URL | `https://riftunia.com/support/` |
| Marketing URL (optional) | `https://riftunia.com/` |

Make sure the App Privacy answers ("Data Not Collected", plus whatever Apple asks about Game Center
and iCloud) agree with the policy.
