# Subscriptions: expiry, reset, renewal, reminders

- While a plan is active, the reset button is locked and shows the end date.
- After the plan ends, the seller can reset it at any time. Reset clears only the plan.
  The store, its details and its services stay on the server.
- When a plan ends, the store is hidden from customers. It stays visible to the seller in
  Live store, with a Renew button. Nothing is deleted.
- Renewal adds to any remaining days, and the seller gets "Plan renewed successfully until <date>".
- Reminders: one notification per day, starting 5 days before the end date.

## Daily job (required for reminders when nobody visits the site)
1. Set a long random value for 'cron_key' in api/config.php.
2. In cPanel > Cron Jobs, add a daily job (for example at 09:00):
   curl -s "https://thought-flare.com/real/api/index.php?action=run_daily&key=YOUR_KEY" > /dev/null
3. Keep the key secret. Leave 'cron_key' empty to switch the job off.
