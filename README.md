# BriefReady: static deployment

## Files the site needs (keep them together in one folder)
| File | What it is |
|---|---|
| `index.html` | Page markup |
| `app.css` | Your custom styles, unchanged |
| `tailwind.css` | Compiled Tailwind utilities (replaces the runtime script) |
| `app.js` | Your application logic, plus four fixes |

No server code and no build step are required. The other files are only for rebuilding the CSS.

## Deploy
- **Netlify:** Add new site > Deploy manually, then drag in the folder.
- **Vercel:** import a repository holding the folder. Framework preset "Other", no build command,
  output directory `.` (leave Install Command empty or overridden to skip it).
- **GitHub Pages:** push the files to a repository, then Settings > Pages > Deploy from a branch.
- **Shared hosting / cPanel:** upload the four files into `public_html` or a subfolder.

Asset paths are relative (`./app.js`), so a subfolder URL works. File names are case-sensitive on most hosts.

## After deploying
1. Hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on Mac).
2. Open DevTools > Network and reload: `app.css`, `tailwind.css` and `app.js` should each return 200.
3. The Console should show no red errors (a missing favicon.ico message is harmless).
4. Analyze a sample, open AI Connect > Copy Shareable Link, choose WhatsApp, and open the link
   in a private window. The Client Guide should appear.
5. Answer, tap Copy Reply Code, and import it in the original tab.

## Rebuilding the CSS (only after adding new Tailwind classes)
    npm install
    npm run build:css

Keep `app.css` linked **before** `tailwind.css` in `index.html`.
Write class names in full in the code; names assembled from pieces are not detected.
