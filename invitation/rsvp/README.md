# Where RSVPs go

## By email

Each reply is emailed through [FormSubmit](https://formsubmit.co), which is free, needs no account and has no monthly limit. The email shows who replied, whether each guest is coming, any dietary restrictions, how many are coming in all, the guest's email address and their note. Its subject reads like `New RSVP: Jane Smith & John Smith (2 attending)`, and replying to it answers the guest.

The site sends replies to Amy's address (`CONFIG.rsvp.emailTo`). The RSVP settings sit in a small script of their own, just below the page's main `CONFIG` block, so a slip while editing the other details can't stop guests from replying.

A guest who comes back to the page after replying sees their reply (who is coming) rather than a fresh form; **Change or add a reply** opens the form with their answers filled in. When a guest replies again from the same browser (to change their answer or add a plus one), the email's subject starts `Updated RSVP:` instead, and its first line says which earlier reply it replaces: go by the newest. A reply from a different phone or computer can't be recognised this way and arrives as a `New RSVP`.

To send replies to an address:

1. In `invitation/index.html`, put the address in `CONFIG.rsvp.emailTo` and publish.
2. Send one test RSVP from the live site. That first reply isn't delivered: FormSubmit emails the address an **Activate Form** link instead (look in Spam or Promotions too). Click the link in the newest of those emails: each new one cancels the links in the ones before it.
3. Send another test RSVP. It should arrive as the RSVP email.
4. Optional: the activation also brings a random code. Putting that code in `emailTo` in place of the address keeps the address out of the page's source, away from spam bots.

If the address hasn't been activated, the form tells the guest something went wrong and asks them to try again or message Amy or Bobby, so activate the address before sharing the link. If a guest changes their answer, a second email arrives; the newest one is their current answer.

## In a Google Sheet (optional, not set up)

The form can also add a row per guest to a Google Sheet, as well as or instead of the email.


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
- Opened from `localhost` with neither `emailTo` nor `endpoint` set, the form runs in preview mode: it shows the thank-you screen but saves nothing.
- If the form's code ever fails to start (or a guest has scripts turned off), the RSVP card shows a note asking them to refresh or message Amy or Bobby, instead of a form that can't send.
