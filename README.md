

# Wanderlust 🌍🏡

Wanderlust is a full-stack web application for listing, browsing, and booking properties (houses, villas, cabins, etc.). Think of it like a simplified Airbnb where users can explore stays, hosts can add listings, and bookings can be made seamlessly.

---

## Table of Contents

- [Demo / Live Site](#demo--live-site)  
- [Features](#features)  
- [Tech Stack](#tech-stack)  
- [Project Structure](#project-structure)  
- [Getting Started / Installation](#getting-started--installation)  
- [Environment Variables](#environment-variables)  
- [Running the App](#running-the-app)  
- [API Endpoints](#api-endpoints)  
- [Possible Enhancements](#possible-enhancements)  
- [Contributing](#contributing)  
- [License](#license)  

---

## Demo / Live Site

[Live Demo](https://wanderlust-2-wv5d.onrender.com/listings)  

---

## Features

- List and browse properties (houses, villas, cabins)  
- View detailed property pages with images, amenities, pricing  
- Host users can add/edit/delete their listings  
- Search / filter properties (by location, price, etc.)  
- Booking functionality  
- User authentication (signup/login)  
- Image upload (using a cloud storage service)  
- Responsive UI layout  

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | EJS, HTML, CSS, JavaScript, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB (Atlas or local) |
| Image Storage | Cloudinary |
| Authentication / Sessions | Express-session / Passport (or similar) |
| Deployment | Render (or platform of choice) |

---

## Project Structure

```
wanderlust/ ├── backend/
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middlewares/
│   ├── app.js / server.js
│   └── package.json
├── frontend/ (if separated) or views
│   ├── public/
│   ├── views/ (EJS templates)
│   └── package.json
├── .env
├── package.json
└── README.md
```

## Getting Started / Installation

Follow these steps to set up the project locally.

1. **Clone the repository**  
   ```bash
   git clone https://github.com/Priyanshuydv0/wanderlust.git
   cd wanderlust

2. Install dependencies

npm install
# If you have a separate frontend folder:
# cd frontend && npm install


3. Set up environment variables
Create a .env file in the root directory and define the variables (see Environment Variables).


4. Set up the database
Use MongoDB Atlas or a local MongoDB instance. Make sure your connection URI is correct in .env.




```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=some_random_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
Add .env to .gitignore so credentials aren’t exposed.


---

Running the App

To launch the app locally:

# If backend & frontend are together
npm start  
# Or (for development with hot reload)
npm run dev  

# If frontend is separate
# in root / backend
npm run dev  
# in frontend (if exists)
cd frontend
npm start

Then open your browser and go to http://localhost:5000 (or the port you configured).


---

API Endpoints (Examples)

Here are probable routes your app supports. Please adjust to match your actual implementation.

Method	Route	Purpose

GET	/listings	Fetch all property listings
GET	/listings/:id	Fetch details for one listing
POST	/listings	Create a new property listing
PUT	/listings/:id	Update a listing
DELETE	/listings/:id	Delete a listing
POST	/auth/register	Register new user
POST	/auth/login	Login user, start session
POST	/bookings	Create booking
GET	/bookings/:userId	Get bookings for a user


You may also have routes for image uploads, reviews, etc.


---

Possible Enhancements

Integrate a payment gateway (Stripe, PayPal)

Add user reviews & ratings

Advanced filtering / search (map-based, geolocation)

Email / SMS notifications

Admin dashboard / analytics

Role-based access (admin vs host vs guest)

Offline support / PWA version

Performance optimization / caching



---

Contributing

Feel free to open issues or pull requests. Here are a few tips:

1. Fork the repo


2. Create a new branch: git checkout -b feature/YourFeature


3. Make your changes & commit with clear message


4. Push to your fork, then open a PR


5. Ensure code is clean, documented, and works with existing tests (if any)



Please follow coding style guidelines, and write clear commit messages.


---

License

This project is licensed under the MIT License — feel free to use, modify, or distribute it. See the LICENSE file for details.

