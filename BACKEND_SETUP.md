# Set up the Solvera enquiry inbox with MongoDB

The contact form saves messages in MongoDB Atlas. You can review them at the private website inbox, /admin/. Formspree and Supabase are not used.

## 1. Create a MongoDB Atlas database

1. Create an Atlas account and a cluster.
2. In Database Access, create a database user for the website. Give it read and write access only to the solvera database. Do not use your Atlas account password as the database password.
3. In Network Access, allow connections from the Netlify Functions that run this site.
4. In the cluster, choose Connect, then Drivers, then Node.js. Copy the connection string. Replace the username and password placeholders with the database user details.

MongoDB Atlas requires clients to be on the project's IP access list. Netlify Functions normally use changing outbound IPs. Netlify's static private connectivity is an Enterprise add-on; without a fixed egress IP, Atlas may require an allow-from-anywhere network entry. MongoDB warns that this exposes the database endpoint to the public internet. If you use that option, use a long unique database password and restrict the database user to read/write access on the solvera database only. See the MongoDB IP access list guidance before choosing this setting.

## 2. Add private settings in Netlify

In the Netlify site dashboard, open Project configuration, then Environment variables. Add these settings for the Functions runtime:

- MONGODB_URI — the full Atlas connection string.
- MONGODB_DB — solvera.
- ADMIN_EMAIL — the one email address allowed to sign in to the inbox.
- ADMIN_PASSWORD — a long, unique password for the website admin login.
- ADMIN_SESSION_SECRET — a separate random value of at least 32 characters, generated and kept in a password manager.

Keep the connection string, database password, admin password, and session secret in Netlify's private environment settings. Never put them in config.js, the browser, GitHub, or chat.

## 3. Deploy and sign in

After saving the settings, trigger a new Netlify deploy. When it finishes, open https://solvera-media-africa.netlify.app/admin/ and sign in using ADMIN_EMAIL and ADMIN_PASSWORD.

New enquiries will appear in the inbox. Use each enquiry's status menu to mark it New, Contacted, or Archived. The inbox keeps the latest 500 submissions.

## Test locally

1. Fill in the blank values in the local .env file. Keep MONGODB_URI, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET private.
2. In the project folder, run npm install once to install the MongoDB driver.
3. Start the site with npx netlify-cli dev. Netlify Dev reads the local .env file and runs the functions locally.
4. Open the local address printed in the terminal, then test the contact form and visit /admin/.

Do not use a basic static server such as Live Server for this test: it serves the pages but does not run the Netlify Functions. Netlify Dev is the local server for both the site and its backend.