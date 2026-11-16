## Options

### 1. Cloudflare Registrar

* **Not Free (At-Cost Model):** You pay an annual wholesale fee **per domain** with zero markup or hidden renewal hikes, plus the mandatory ~$0.20 ICANN fee. No paid Cloudflare plan is required.
* **Example Annual Costs:** `.com` (~$10.46–$11.17/yr), `.net` (~$11.86/yr), `.co.uk` (~$5.30/yr).
* **Included Free Features:** WHOIS privacy protection, DNSSEC, SSL certificates, DNS hosting, and unlimited subdomains (`sub.yourdomain.com`).

---

## Registrar Transfer Process: Zero-Downtime Domain Transfer Checklist

To avoid DNS interruption during the 5-day registrar transfer window, decouple your DNS hosting from your domain registration first:

1. **Move DNS First:** Create a free Cloudflare account, add your domain, and verify your imported DNS records. Update the nameservers at your *current* registrar to point to Cloudflare and wait a few hours for propagation.
2. **Unlock & Get Auth Code:** At your current registrar, disable the transfer lock (and WHOIS privacy if required) and request the **EPP / Auth Code**.
3. **Initiate Transfer:** In Cloudflare Registrar, enter your domain, input the Auth Code, and pay for 1 year of renewal (which extends your current expiration date by a year).
4. **Approve & Wait:** Manually approve the transfer out at your old registrar to expedite it, or wait up to 5 calendar days for automatic completion. Your site will remain online without interruption throughout.

#### Cloudflare Specific: Transfer Functionality

The **Transfer Domains** section in the Cloudflare dashboard is a dedicated wizard designed to safely bring an existing domain over to Cloudflare Registrar while preventing accidental website downtime.

[[]]![[images/Pasted image 20261116153706.png]]

---

##### Eligibility Checklist (Pre-Transfer Rules)

Under ICANN regulations, a domain cannot be transferred if:
* **The 60-Day Rule:** It was registered or transferred within the last 60 days.
* **Recent Contact Changes:** The domain's WHOIS contact information (such as the owner's email) was substantially modified recently.
* **Expired Status:** The domain is currently expired at your old registrar (you must renew it there before transferring).
##### Step-by-Step Dashboard Workflow

1. **Add and Scan DNS First**
   * Before entering a transfer code, Cloudflare requires you to add the domain to your account and switch its nameservers to Cloudflare. This ensures your DNS records are safe and active prior to the registrar move.
2. **Unlock and Get the Auth Code**
   * Log in to your current registrar, disable the transfer lock, and request your **EPP / Authorization Code**.
3. **Input Code and Pay Wholesale Cost**
   * Return to Cloudflare's Transfer section, paste the code, and pay for the mandatory **1-year extension** (which tacks 12 months onto your current expiration date at wholesale pricing with no markup).
4. **Approve and Finalize**
   * Cloudflare submits the request to the registry. You can log into your old registrar to manually approve/expedite the transfer out, or let it complete automatically within **5 calendar days** with zero site downtime.