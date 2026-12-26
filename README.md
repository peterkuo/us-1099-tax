# 1099 Tax Splitter

US 1099 Quarterly Estimated Tax Calculator for independent contractors, freelancers, and sole proprietors on iPhone, iPad, Android, and desktop browsers.

- **Official site:** https://peterkuo.github.io/us-1099-tax/
- **Public directory:** https://peterkuo.github.io/webApps/
- **Region scope:** United States (`US`, `en-US` interface)

## What it calculates

- **15.3% Self-Employment Tax** on **92.35%** of net 1099 profit (`12.4%` Social Security up to the 2026 `$184,500` wage base + `2.9%` Medicare + `0.9%` Additional Medicare over `$200,000` Single/HoH or `$250,000` Married Joint).
- **2026 Federal Income Tax** using the 50% deductible SE tax adjustment, 2026 Standard Deduction (`$16,100` Single / `$32,200` Married Joint / `$24,150` Head of Household), optional 20% Sec. 199A QBI deduction, and 2026 IRS progressive tax brackets, plus optional state tax %.
- **Exact Set-Aside % & Per-Payment Split:** Shows the percentage to reserve from every 1099 payment and splits any invoice amount into tax reserve vs. spendable net.
- **IRS Safe Harbor & 1040-ES Schedule:** Compares 90% of current-year estimated tax against 100% (or 110% if prior-year AGI > $150,000) of prior-year total tax, with exact 2026 IRS quarterly due dates (Apr 15, Jun 15, Sep 15, Jan 15).

> **Disclaimer:** Local estimate only for reference — not formal legal or tax advice.

## Privacy & offline use

All calculations and saved inputs (`localStorage`) stay 100% on your device. No signup, no server upload, and no URL tracking of your numbers.

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/us-1099-tax/` with a fixed title and random cache buster, excluding URL parameters, fragments, and user inputs. Local previews, offline launches, and downloaded files skip counting.

Browser tabs check for updates each time you open or reload the page. Installed home-screen apps update only when you select **? → Check for updates and install**. Press `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a fixed standalone offline copy.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
