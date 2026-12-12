# Family Table

A static, four-week dinner rotation and grocery planner for six people. Open `index.html` in a browser, or deploy the folder to Netlify. No dependencies, build process, API credentials, or database required.

- Select a week and swap dinners from the meal repertoire. Shopping quantities are combined across dinners.
- Check off purchases and cooked meals, add groceries, copy remaining items, or print.
- Toggle weekly breakfast/lunch essentials; all quantities are estimates. Pantry seasonings and preferred brands may need adjustment.
- State is stored in the current browser's localStorage, not synchronized. No personal account information is included. A noindex directive discourages indexing but is not access control.

## Netlify deployment
Connect this directory as a repository to the Netlify project, with no build command and publish directory `.`. Alternatively, upload the folder or ZIP manually in the existing project's Deploys tab. For CLI users, run `netlify deploy --prod --dir=. --site=37f48d12-6a7e-4389-8b5a-53ac550fc8d2` from this directory after authentication.
