# DentFlow – receptionist app (desktop + mobile)

A working front-end prototype of DentFlow, a dental clinic management app built for the front desk. The desktop system and the mobile app share one set of clinic data, so an action on one shows up on the other.

**Live demo:** https://dentflow-mocha.vercel.app

## Run it locally
No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. React 18, ReactDOM and htm load from public CDNs.

## Files
| File | What it holds |
| --- | --- |
| `index.html` | Fonts, theme tokens (light and dark) and all shared styles |
| `data.js` | Sample clinic: doctors and working days, treatments with average times, patients, appointments, queue tokens, payments, follow-ups, enquiries, team messages |
| `core.js` | Helpers (time, money, slots, wait estimates, delay detection), the store (undo, demo clock, saved in the browser), icons and UI parts |
| `logic.js` | Clinic operations (book, check in, walk-in, call in, mark done, collect, reschedule, cancel…) and the Flow AI rules |
| `flows.js` | Drawers / mobile sheets: search, registration with duplicate check, booking, check-in, token, walk-in, collect, manage queue, reschedule, Flow AI panel |
| `pages.js` | Pages: Overview, Live queue, Appointments, Patients + profile, Doctors calendar, Follow-ups, Enquiries, Messages, Billing, Transactions, Notifications, Settings |
| `onboarding.js` | First-run receptionist onboarding (profile, patient import, practice booking) with the Flow AI guide |
| `account.js` | Sign-in screen (after logging out) and Account settings |
| `app.js` | Routing, desktop sidebar shell, mobile shell, account menu, Desktop/Mobile switch |

## Notes
- Onboarding shows on first visit. Replay it from the account menu (sidebar, bottom) or open the link with `#onboarding`.
- Flow AI is rule-based on the app's own data. It never acts without Approve, and every action has Undo.
- A demo clock runs the clinic day so delays, waits and alerts change. Pause it, speed it up or reset the data in Settings.
- Phone and WhatsApp actions show the number or copy the message instead of placing real calls or sending messages.
- Sign-in is a demo: any password with 4+ characters works. All data stays in the browser.
