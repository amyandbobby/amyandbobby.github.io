# Connecting the RSVP form to a Google Sheet

The RSVP form sends each reply to a small Google Apps Script that adds one row per guest to a Google Sheet Amy owns. It's free and has no monthly limit that a wedding would reach.

Do this from Amy's (or Bobby's) Google account:

1. Create a new Google Sheet, for example "Wedding RSVPs".
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in everything from [`apps-script.gs`](apps-script.gs), and save.
3. Optional: put an email address in `NOTIFY_EMAIL` at the top to get an email for each RSVP.
4. Click **Deploy → New deployment**. Choose the type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, then **Deploy**. Google asks to authorise the script the first time; allow it.
5. Copy the **Web app URL** (it ends in `/exec`). Opening it in a browser should show `{"ok":true,...}`.
6. In `invitation/index.html`, paste that URL into `CONFIG.rsvp.endpoint`.

Send a test RSVP from the live site and check that a row appears in the sheet, then delete the test row.

## Notes

- Each reply has a **Reply ID**, shared by everyone on that invitation, so a household's rows are easy to group.
- If a guest sends a second reply to change their answer, it arrives as new rows. The latest row for a name is the current answer.
- If you change the script later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
- The form closes itself after January 10, 2027 (`CONFIG.rsvp.deadline`). Adding `?rsvp=open` to the address reopens it for a late guest.
- Opened from `localhost` with no endpoint set, the form runs in preview mode: it shows the thank-you screen but saves nothing.
