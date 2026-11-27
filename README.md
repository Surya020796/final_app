# OneFit Connect: App Prototype (Team 4)

Click-through prototype of the OneFit Connect platform. Plain HTML, CSS and JavaScript. No build step, no server, no password.

## Try it locally
Open `index.html` in a browser (or run `python3 -m http.server` in this folder and visit http://localhost:8000).

## Deploy free on GitHub Pages (no git commands needed)
1. Sign in at github.com, click **New repository**, name it `onefit-connect-app`, set it to **Public**, click **Create repository**.
2. On the empty repo page click **uploading an existing file**.
3. Unzip this package, open the folder, select EVERYTHING inside it (`index.html`, `app.js`, `db.js`, `config.js`, `style.css`, `theme.css`, the `.jpg` images, `README.md`) and drag it into the browser window. Wait for the upload to finish.
4. Click **Commit changes**.
5. Go to **Settings > Pages**. Under **Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, click **Save**.
6. After 1 to 2 minutes your link appears at the top of that page: `https://YOUR-USERNAME.github.io/onefit-connect-app/`

## Link the dashboard inside the app (optional)
After the dashboard is published, open `config.js` on GitHub (pencil icon), paste its link into `DASHBOARD_URL`, and commit. A dashboard button then appears in the Manager screens.

## What is in the prototype
Light, card-based theme with circular photo tabs on every portal.
- Member: Home, Book a Class (pick a location, a class type, then a class card with seats left and a Book button), My Bookings as cards (upcoming, attended, cancelled), Inbox, My Activity, Profile
- Staff: one card per class with time and registered count, grouped by class type. Open a class to see attended, no-show and total booked, search members, add a walk-in, select no-shows, send a reminder, and mark attendance complete
- Manager: Overview (members per location, most and fewest booked class types), Revenue and profit (editable cost assumptions), Staff information (staff per location, customer ratings, top performers and who needs coaching), Add new class (create types such as Zumba or Meditation, then schedule them), Member churn (one card per location showing high, medium and low risk members), Data flow
- Validation rules (duplicate, time conflict, full class), waitlist auto-promotion
- All roles share one store (browser storage standing in for the Shared DB). Open two tabs to watch changes sync.

Demo data is synthetic and stays in the visitor's browser. Use **Data flow > Reset demo data** to start over.
