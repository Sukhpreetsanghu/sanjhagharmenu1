# Sanjha Ghar digital menu

## Preview on your computer
Run `python -m http.server` in this folder and open http://localhost:8000 (double-clicking index.html will not load the menu).

## Setup
1. **Logo:** already extracted to `assets/logo.png` (cropped from PDF page 1). Replace that file to change it.
2. **Sheet:** create a Google Sheet, File > Import > Upload `SanjhaGhar.csv` > Replace current sheet. Rename the tab to `MENU`.
3. **Script:** Extensions > Apps Script, paste `backend/google-apps-script.js`, save.
4. **Password:** Project Settings > Script Properties > add `ADMIN_PASSWORD` (long and unique). Never put it in the website files.
5. **Deploy API:** Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the `/exec` URL.
6. **Connect:** paste that URL into `API_URL` in `js/config.js`; add your Google review link there too.
7. **GitHub:** create a repository and upload the contents of this folder (index.html at the top level).
8. **Vercel:** Add New > Project > import the repository. Framework: Other. No build command. Deploy.
9. **Test:** open the live URL; try search, cart, WhatsApp message; open `/admin`, log in, change a price, reload the menu.
10. **QR code:** make one from the live URL with any QR generator and scan it before printing.

Sheet edits appear within about a minute (reload the page). After changing the script, use Deploy > Manage deployments > Edit > New version.

## Categories
Change an item's category in the sheet or admin page; a new name creates a new category. To rename one everywhere, use Find and replace in the sheet.

## To verify with the restaurant
- PDF page 8: number 80 printed twice, 81 missing.
- PDF page 11: Kadni Wala Dahi says "ਲਾਲ ਦਹੀ" in Punjabi.
- PDF page 13: thalis have no full Punjabi names.
- Mineral Water, Cane, Matka Kulfi are MRP (not added to totals).
- Proofread all Punjabi text.
- Takeaway-only products can be added to the same cart as dine-in items.
