# Amardeep Dupatta House — Updated Account & Admin Dashboard

## What's included

### Customer account (after sign-in)
- Account dashboard with order and wishlist summaries.
- Sidebar sections: Dashboard, My Profile, My Orders, Order History, Wishlist and Logout.
- Edit and save name, email and phone number.
- Order cards show product thumbnails, quantities, prices, order date, total and status.
- Wishlist items show images and allow Add to Bag or Remove.
- Sections switch inside the account dashboard without navigating away.

### Admin panel
- Dashboard summary for products, orders and registered customers.
- Registered customer list and customer detail view.
- Customer detail includes contact details, registration date and that customer's orders.
- Orders show product thumbnails, quantities, item prices, customer contact/delivery address, order date and total.
- Admin can update order status.
- Admin can edit and save their own name, email and phone number.
- Existing product management remains available.

### Backend additions
- `PATCH /api/auth/profile` — update signed-in account details.
- `GET /api/auth/customers` — list registered customers (admin only).
- `GET /api/auth/customers/:id` — customer details and order list (admin only).
- Customer order history continues to find orders made under a previous account email after the email is changed.

## Run on Windows

Open two PowerShell terminals in the extracted project folder.

### 1. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Open `backend/.env` and set your MongoDB connection string and a long private `JWT_SECRET`. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to the administrator credentials you want to use. Make sure MongoDB is running (or use your MongoDB Atlas URI).

Create/reset the admin account:

```powershell
npm run seed:admin
```

Start the backend:

```powershell
npm run dev
```

API runs at `http://localhost:5000`.

### 2. Frontend (second terminal)

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Important

- This source ZIP intentionally excludes `node_modules` and the original local `.env` file. Install dependencies with `npm install` in both folders and create your own `backend/.env` from `.env.example`.
- Do not share your real `.env`, JWT secret, MongoDB credentials or admin password.
- The order history is based on orders placed with the signed-in customer's email. Guest orders are not automatically assigned to a customer account.


## Latest logo and map update
- The official Amardeep logo is bundled at `frontend/src/assets/amardeep-logo.png` and imported directly by the header and footer components, avoiding a fragile public URL.
- The Contact page includes an embedded Google Map and a directions link for Kashi Market, Ring Road, Surat, Gujarat, India.

## Home page and collection update
- Uses the supplied Amardeep logo in the header and footer.
- Home page uses the six supplied dupatta images stored locally in `frontend/public/images/` (no external image-host dependency for those collection images).
- Clicking a home collection image or a featured product image opens a same-page image popup with the collection/product description and the Surat store location.
- The home page includes the store location section and embedded map.
- Main navigation is simplified to Home, Shop Collection, About Us and Contact. Duplicate Best Sellers, New Arrivals, Dupattas and All Products menu links are removed; the single Shop Collection page contains the product catalogue.
- Contact page includes phone, WhatsApp, store address, directions and an embedded map.
