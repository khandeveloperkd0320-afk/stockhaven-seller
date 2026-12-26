NEXORA APP (HTML, CSS, JavaScript and PHP with MySQL)

FILES
  index.html               customer app (HTML)
  admin.html               admin dashboard (HTML)
  assets/app.css           app styles (CSS)
  assets/app.js            app logic (JavaScript)
  assets/admin.css         dashboard styles (CSS)
  assets/admin.js          dashboard logic (JavaScript)
  api.js                   browser side of the API (JavaScript)
  api/index.php            server side: all requests (PHP)
  api/config.php           database settings (EDIT THIS)
  api/db.php               database connection (PHP)
  api/create_admin.php     creates an admin login (command line only)
  api/.htaccess            keeps config.php and db.php private (Apache)
  database.sql             creates the database and tables (run once)

REQUIREMENTS
  PHP 8.0 or newer with the PDO MySQL extension (default on most hosts)
  MySQL 8 or MariaDB 10.4 or newer
  A web host or local server such as XAMPP (Apache + PHP + MySQL)

STEP 1: Create the database
  phpMyAdmin > SQL tab > paste the whole of database.sql > Go.
  This creates the database "nexora" with these tables:
    users, admins, subscriptions, stores, products, orders, alerts (notifications), user_state (cart and settings).
  For a database created from an earlier version: drop the old "nexora" database first, then run this file.
  If your database was made before the payouts table was added, do NOT drop it. Run
  migrate_orders.sql and then migrate_payouts.sql in phpMyAdmin (SQL tab), once each.
  Without the payouts table the admin Seller payouts section cannot load.
  Also run migrate_errors.sql once (the admin Errors section needs it).
  Also run migrate_delete_account.sql once (the delete-account feature needs it).

  NEW DATABASE ONLY: database.sql creates everything from scratch. On most hosts you cannot
  run its CREATE DATABASE and USE lines, so on a live host use the migration files above
  on your existing database instead. Do not run database.sql on a database that already has data.
  The old "notifications" table is no longer used.

STEP 2: Create a database user (recommended, not root)
  Uncomment and run the 3 CREATE USER / GRANT lines at the end of database.sql,
  after changing the password. Skip this on XAMPP if you use the root user.

STEP 3: Edit api/config.php
  Set db_user and db_pass to the user from Step 2 (or root on XAMPP).

STEP 4: Create the admin login (run once, from a terminal inside the api folder)
  php create_admin.php youradminname "a strong password of at least 10 characters"

STEP 5: Upload or copy the whole folder to the web server
  Hosting: upload everything to public_html (or a subfolder such as public_html/nexora).
  XAMPP: copy the folder into htdocs\nexora and open http://localhost/nexora/

STEP 6: Open the site
  Customer app:  https://yourdomain/        (index.html)
  Admin:         https://yourdomain/admin.html

WHAT IS IN THE DATABASE NOW
  - Accounts (users), admin logins, subscriptions and approvals
  - Stores and products: visible to every user once a store is live
  - Orders: visible to the buyer and to the store owner
  - Notifications: stored per account, so they appear on every device the account logs in on
  - Cart and contact details: stored per account
  - Account details (name, mobile, email): stored in the database

IMPORTANT BEFORE REAL USE
  - Use HTTPS on the live site. Passwords and the admin login are sent over the connection.
  - Photos (store logos, backgrounds and product images) are stored inside the database for now.
    Large photos should move to files later.
  - If large uploads fail, ask your host to raise post_max_size and upload_max_filesize to 8M.
  - Nothing is kept only in the browser. Stores, services, cart, orders, notifications and account
    details are all saved in the database, so they work the same on every device. The browser keeps
    only one small flag: that the sign-up prompt was seen.
  - The USDT conversion uses PKR_PER_USDT at the top of assets/app.js. Set it to the current rate.
    Amounts are always saved in PKR; USDT only changes how they are shown.
  - Known gaps: if two devices edit the same store at once, the last save wins. A seller's email cannot
    be changed once they have a store, orders or payments (the server refuses the change). Any logged-in user can send
    notifications to any account, so spam protection should be added before launch.

- Orders: a payment sent to Stockhaven for a Stockhaven-collects order is checked in the admin Orders section. Run migrate_orders.sql once on an existing database.
- CSV product import: choose the .csv file and its product images together (Upload CSV and images).
  In the "image" column write the file name (e.g. red-rose.jpg). Several images: separate with ;
  Names are matched without caring about capital letters.
