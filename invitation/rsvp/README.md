# Where RSVPs go

When a guest presses **Send**, the reply goes to a small Google script, which does three things in one step:

1. **Saves it** in a Google Sheet, one row per guest.
2. **Emails the guest a confirmation**, signed "Amy & Bobby": "Thank you, Maria!", who is coming, the date, arrival time, venue and dress code (or a shorter note if they can't come). Replying to it reaches Amy.
3. **Emails Amy the RSVP**: who replied, whether each guest is coming, dietary restrictions, the guest's email address and their note, with a button that opens the guest list. Its subject reads like `New RSVP: Jane Smith & John Smith (2 attending)`, and replying to it answers the guest.

[FormSubmit](https://formsubmit.co), a free email service, is the spare. The site uses it only when:

- **the Google script can't be reached**, or hasn't answered after 20 seconds. Amy then gets the RSVP as a FormSubmit email whose subject says `(check the guest list)`: that reply may be missing from the sheet, and the guest may not have been emailed a confirmation.
- **the script saved the reply but didn't email Amy** (it had reached its daily email limit, say). Amy then gets her copy as an ordinary FormSubmit email.

So an RSVP gets through if either service is working. If neither takes it within 75 seconds, the guest is told to try again or message Amy or Bobby.

Nothing about a reply is kept in the guest's browser: every visit, and every refresh, starts with a fresh form. After sending, the thank-you card tells the guest where their confirmation went (or, if none could be sent, asks them to let Amy know directly if anything changes), and **RSVP for someone else** opens an empty form (for a son or daughter replying for their parents from the same phone).

The settings are in `invitation/index.html`, in a small script of their own just below the page's main `CONFIG` block (`CONFIG.rsvp`), so a slip while editing the other details can't stop guests from replying.

## The Google script and sheet

They live in the Google account of whoever sets them up. Guests see their confirmation come from "Amy & Bobby" at that account's address; their replies go to Amy.

To set it up (about 10 minutes):

1. Create a new Google Sheet, for example "Wedding RSVPs", and share it with Amy as a **Viewer**.
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code, paste in everything from [`apps-script.gs`](apps-script.gs), type Amy's email address between the quotes on the `AMY_EMAIL` line, and save.
3. Click **Deploy → New deployment**. Choose the type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, then **Deploy**. Google asks to authorise the script the first time (it needs to edit the sheet and send email from this account); allow it. If Google warns that the app isn't verified, choose **Advanced → Go to … (unsafe)**: it's your own script.
4. Copy the **Web app URL** (it ends in `/exec`). Opening it in a browser shows that it's live and how it's set, for example `{"ok":true,"message":"RSVP endpoint is live.","version":4,"confirmations":true,"repliesGoToAmy":true,"emailsAmy":true}`.
5. Paste that URL into `CONFIG.rsvp.endpoint` in `invitation/index.html` and publish.

To change the script later, paste the new code over the old and save, then **Deploy → Manage deployments → Edit (the pencil) → Version: New version → Deploy**. The URL stays the same. Open the URL afterwards and check the `version` it shows.

Two switches sit at the top of the script. `EMAIL_AMY = false` stops the script's emails to Amy (the site then sends her FormSubmit copies instead). `SEND_CONFIRMATIONS = false` stops the guests' confirmations; the sheet keeps filling in.

### Good to know

- **Email limit.** A regular Gmail account can send about 100 emails a day through a script. Each RSVP uses two, the guest's and Amy's, so that's about 50 RSVPs a day. Past that, replies are still saved, the guest's thank-you card asks them to let Amy know directly if anything changes, and Amy's copy comes through FormSubmit.
- **The Confirmation column** says, for each reply, whether the guest's email went out, and why not if it didn't: an address with a typo, the daily limit, or possible spam.
- **Possible spam.** A reply that fills in the form's hidden box (which people can't see), or that has a web address in a name or diet, is still saved and sent to Amy, marked as possible spam, but the guest isn't emailed.
- **Mistyped addresses.** If a guest mistypes their email address, the bounce notice arrives in the inbox of the Google account that runs the script.
- **Testing.** A reply sent from a preview of the site on your own computer (from `localhost`, or the file opened straight from its folder) is saved and confirmed like any other, but nothing goes to Amy: the script doesn't email her about it, the site never uses FormSubmit from a preview, and the sheet marks the reply `test`. A reply sent from the live site is real: Amy is emailed. Delete test rows from the sheet afterwards.
- **Reply ID.** Everyone on one reply shares a Reply ID, so a household's rows are easy to group.
- **Changed answers.** If a guest sends a second reply, it arrives as new rows and a new email. The latest row for a name is the current answer.

## FormSubmit, the spare

It's free and needs no account. Its emails go to the address in `CONFIG.rsvp.emailTo`, which has to be switched on once:

1. Put the address in `CONFIG.rsvp.emailTo` and publish.
2. Send FormSubmit one test for that address. That first one isn't delivered: FormSubmit emails the address an **Activate Form** link instead (look in Spam or Promotions too). Click the link in the newest of those emails: each new one cancels the links in the ones before it.
3. Optional: the activation also brings a random code. Putting that code in `emailTo` in place of the address keeps the address out of the page's source, away from spam bots.

Until the address is switched on, the spare can't deliver, so do this before sharing the link. Amy's address has been switched on.

## Notes

- The form closes itself after January 10, 2027 (`CONFIG.rsvp.deadline`). Adding `?rsvp=open` to the address reopens it for a late guest.
- With `CONFIG.rsvp.endpoint` left `''`, the form works through FormSubmit alone, as it did before the sheet. With `emailTo` left `''`, it works through the Google script alone.
- Opened on your own computer with no `endpoint` set, the form runs in preview mode: it shows the thank-you screen but saves nothing.
- If the form's code ever fails to start (or a guest has scripts turned off), the RSVP card shows a note asking them to refresh or message Amy or Bobby, instead of a form that can't send.
