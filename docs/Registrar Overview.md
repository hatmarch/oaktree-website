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
