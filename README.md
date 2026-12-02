# MACEDA_CTINASSL_INF241_2627

Urban Roll

A React + Vite prototype based on the provided Urban Roll login, sign-up, password reset, tea menu, sushi menu, and item-detail screens.

## Repository layout

- `WEBSITE/` contains the Urban Roll application.
- `SELF PACED ACTIVITY TEMPLATES/` contains the course activity PDF.

## Run locally

Make sure the MongoDB Windows service is running. In one terminal, start the API:

```sh
cd WEBSITE
npm install
npm run server
```

In a second terminal, start the frontend:

```sh
cd WEBSITE
npm run dev
```

The API connects to `mongodb://127.0.0.1:27017/urban_roll` by default. Check `http://127.0.0.1:3001/api/health` for API and database status. Set the `MONGODB_URI` environment variable to use a different connection string; keep credentials private and out of source control.

Create an account from the sign-up screen, then use the username or email and password to log in. Account records are stored in the MongoDB `users` collection; passwords are stored as bcrypt hashes. Password reset is unavailable until email verification is configured. Search checks both the tea and sushi menus, regardless of the active category. Cart items and the **Order Now** demo confirmation remain in memory and do not contact a restaurant.

## Inventory database

The API creates an `inventories` collection in the `urban_roll` database when it starts. It seeds stock records for the current tea and sushi menu only when a SKU is missing, so later stock changes are preserved.

- View active inventory: `GET http://127.0.0.1:3001/api/inventory`
- Filter by category: `GET http://127.0.0.1:3001/api/inventory?category=tea`
- Update quantity or availability: `PATCH http://127.0.0.1:3001/api/inventory/TEA-SENCHA` with JSON such as `{ "stock": 20, "isActive": true }`

Inventory write endpoints currently have no staff authentication because the app has no staff/admin login yet. Add authorization before deploying the API publicly.
