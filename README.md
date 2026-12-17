# Oikos prototype (17 December 2026)

Static, clickable prototype of Oikos. All data is sample data.

## Pages
- index.html: Home
- login.html: Login
- my-oikos.html: My Oikos (tabs: #overview #tasks #onboarding #meetings #learning #documents #team #profile #hr)
- tasks.html: Tasks (open tasks, board, review list)
- departments.html, dept-communications.html, dept-fundraising.html
- projects.html, project-online-school.html, project-english.html
- learning.html, onboarding.html, policy.html, qa.html, connect.html, notices.html

## Assets
- assets/oikos-tw.css: Tailwind, compiled from assets/tailwind-config.js
- assets/oikos.css: a few extra styles
- assets/oikos.js: all interactions (tabs, filters, search, dialogs, claiming tasks, finish form, review, onboarding)

## Rebuilding the CSS after changing classes
npm install tailwindcss@3 @tailwindcss/forms @tailwindcss/container-queries
npx tailwindcss -i in.css -o assets/oikos-tw.css --minify
(in.css holds the three @tailwind lines; the config must list the .html files as content)

Demo state (claimed tasks, onboarding progress, Away switch) is kept in the browser's localStorage only.
