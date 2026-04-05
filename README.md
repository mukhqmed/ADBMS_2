# 📦 Redis Inventory Manager

A browser-based CRUD inventory application built with **Node.js**, **Express**, and **Redis** as the primary key-value data store.

> **Course:** Advanced Database Systems  
> **Assignment:** Assignment 2 — Redis as a NoSQL Database

---

## 🖼️ Screenshots

### Main Interface — Add Product Form
![Add Product Form](screenshots/01-add-product-form.png)
*The home page with the product entry form and Redis connection status badge.*

---

### Product List — Cards View
![Product List](screenshots/02-product-list.png)
*All stored products displayed as cards with Edit and Delete controls.*

---

### Edit Mode
![Edit Mode](screenshots/03-edit-mode.png)
*Editing an existing product — the form pre-fills with the current values.*

---

### Redis CLI — Key Inspection
![Redis CLI](screenshots/04-redis-cli.png)
*Redis CLI showing stored keys using the `student-app:item:*` prefix pattern.*

---

## 🗂️ Project Structure

```
redis-inventory-manager/
├── public/
│   ├── index.html      # Single-page frontend UI
│   ├── style.css       # Dark-theme styles
│   └── app.js          # Frontend JavaScript (fetch API)
├── routes/
│   └── items.js        # Express routes for all CRUD endpoints
├── screenshots/         # Add your screenshots here
├── server.js           # Express app entry point
├── redis.js            # Redis client singleton
├── package.json
├── .env.example
└── README.md
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Redis](https://redis.io/docs/getting-started/) running locally on port `6379`

To start Redis locally:
```bash
# macOS (Homebrew)
brew services start redis

# Ubuntu / Debian
sudo systemctl start redis

# Windows (WSL or Docker)
docker run -d -p 6379:6379 redis
```

---

## 🚀 Getting Started

```bash
# 1. Clone or unzip the project
cd redis-inventory-manager

# 2. Install dependencies
npm install

# 3. (Optional) copy and edit environment variables
cp .env.example .env

# 4. Start the server
npm start
# or for auto-restart on changes:
npm run dev

# 5. Open your browser
#    http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint     | Description              |
|--------|-------------|--------------------------|
| GET    | `/health`    | Redis connection status  |
| POST   | `/items`     | Create a new product     |
| GET    | `/items`     | List all products        |
| GET    | `/items/:id` | Get a single product     |
| PUT    | `/items/:id` | Update an existing product |
| DELETE | `/items/:id` | Delete a product         |

### Example — Create a Product

```bash
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"name":"Wireless Mouse","description":"Bluetooth mouse for office use","value":25}'
```

**Response:**
```json
{
  "message": "Product created successfully.",
  "product": {
    "id": "prd-3f2a1b",
    "name": "Wireless Mouse",
    "description": "Bluetooth mouse for office use",
    "value": 25,
    "createdAt": "2026-03-28T15:00:00.000Z"
  }
}
```

### Example — Get All Products

```bash
curl http://localhost:3000/items
```

### Example — Update a Product

```bash
curl -X PUT http://localhost:3000/items/prd-3f2a1b \
  -H "Content-Type: application/json" \
  -d '{"value":29.99}'
```

### Example — Delete a Product

```bash
curl -X DELETE http://localhost:3000/items/prd-3f2a1b
```

---

## 🗄️ Redis Key Design

Each product is stored as a JSON string under a namespaced key:

```
student-app:item:<productId>
```

**Example key:** `student-app:item:prd-3f2a1b`

**Stored value:**
```json
{
  "id": "prd-3f2a1b",
  "name": "Wireless Mouse",
  "description": "Bluetooth mouse for office use",
  "value": 25,
  "createdAt": "2026-03-28T15:00:00.000Z"
}
```

To inspect in the Redis CLI:
```bash
redis-cli
> KEYS student-app:item:*
> GET student-app:item:prd-3f2a1b
```

---

## ✅ Features

- ➕ Add products with auto-generated or custom IDs
- 📋 View all products as responsive cards
- ✏️ Edit products inline (form pre-fills with existing data)
- 🗑️ Delete products with confirmation
- 🟢 Live Redis connection status badge
- ⏱️ Timestamps on every record (createdAt / updatedAt)
- 🔒 Input validation on both frontend and backend

---

## 🧰 Technologies

| Layer    | Technology        |
|----------|-------------------|
| Runtime  | Node.js           |
| Server   | Express.js        |
| Database | Redis (key-value) |
| Frontend | HTML / CSS / JS   |
| Client   | Fetch API         |

---

## 📚 Conclusion

This project demonstrates that Redis is not only a caching layer — it can serve as a fully functional primary NoSQL data store for small web applications. The combination of Redis key namespacing, JSON serialization, and a clean Express REST API provides a practical and high-performance inventory solution.
