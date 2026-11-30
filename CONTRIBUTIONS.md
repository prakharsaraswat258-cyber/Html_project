# Team contributions

Vehicle Rental website. Only HTML, CSS and plain JavaScript. All data is saved in the browser's localStorage.

| Member | Part | What it covers |
|---|---|---|
| Prakhar Saraswat | Part 1: Design, Home page and Vehicle list | The look of the whole site, the navbar, saving data, sample vehicles, browsing with filter and sort |
| Shivendra | Part 2: Accounts and Booking | Register, login, the vehicle page, price and date rules, booking, clash check, My Bookings, cancel |
| Dushyant | Part 3: Admin and Notifications | Admin dashboard: manage vehicles, payment, rental status, maintenance. In-app notifications |

## Files of each member

**Part 1 - Prakhar**
- `index.html` (home page), `vehicles.html` (list of vehicles)
- `css/style.css` Part 1 section: base, navbar, buttons, cards, tags, messages, home page, filters
- `js/storage.js` (save and read data in localStorage)
- `js/data.js` (sample vehicles and the admin account)
- `js/layout.js` (navbar and small helpers used by every page)
- `js/list.js` (vehicle cards, type filter, price sort)
- `images/` (car, bike and scooter drawings)

**Part 2 - Shivendra**
- `register.html`, `login.html`, `vehicle.html`, `my-bookings.html`
- `css/style.css` Part 2 section: vehicle details page (details layout, live total box, booked dates)
- `js/auth.js` (who is logged in, logout, login check)
- `js/account.js` (register and login forms)
- `js/logic.js` (rules: days, total price, date checks, clash, cancel)
- `js/vehicle.js` (vehicle details, live total, Book button)
- `js/my-bookings.js` (user's bookings and Cancel)
- `tests/` (checks for the rules in logic.js, run with `node tests/check.js`)

**Part 3 - Dushyant**
- `admin.html`, `notifications.html`
- `css/style.css` Part 3 section: forms, tables, admin tabs, notifications list
- `js/admin.js` (vehicles, bookings, payment, rental status, maintenance)
- `js/notifications.js` (add, count and read notifications)
- `js/notifications-page.js` (the notifications page)

## Lines of code (HTML + CSS + JavaScript, with comments)

| Member | Lines |
|---|---|
| Prakhar | 720 |
| Shivendra | 812 |
| Dushyant | 734 |
| **Total** | **2,266** |

## The 8 modules from the assignment

| Module | Who |
|---|---|
| User registration | Shivendra |
| Vehicle listing management | Prakhar (browse list) + Dushyant (admin add / make unavailable) |
| Availability management | Shivendra (booked dates, clash refused) + Dushyant (available on/off) |
| Booking | Shivendra |
| Payment (a record: "Pay at pickup", Unpaid / Paid) | Dushyant |
| Rental tracking (Booked / Ongoing / Returned) | Dushyant |
| Maintenance scheduling | Dushyant |
| Notifications (in-app) | Dushyant |
| Admin dashboard | Dushyant |

## How the parts join

Every page loads the same scripts in this order:

```html
<script src="js/logic.js"></script>          <!-- Shivendra -->
<script src="js/storage.js"></script>        <!-- Prakhar -->
<script src="js/data.js"></script>           <!-- Prakhar -->
<script src="js/auth.js"></script>           <!-- Shivendra -->
<script src="js/notifications.js"></script>  <!-- Dushyant -->
<script src="js/layout.js"></script>         <!-- Prakhar -->
<script src="js/....js"></script>            <!-- the page's own script -->
```

- Everyone uses Prakhar's `getData()` and `saveData()` to read and save data.
- Prakhar's navbar uses Shivendra's `getCurrentUser()` and Dushyant's `countUnread()`.
- Shivendra's booking and cancel use Dushyant's `addNotification()`.
- Dushyant's admin page uses Shivendra's `validateDates()` and `findClash()` for maintenance.

## Run it

Double-click `index.html`. Admin login: `admin@demo.com` / `admin123`. Register a normal user yourself.
