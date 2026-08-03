
# 🛒 SnapCart — Smart Scan & Go Checkout System

> A modern retail solution that eliminates checkout queues by enabling customers to scan products, pay digitally, and exit seamlessly.

---

## 🚀 Overview

**SnapCart** is a smart checkout web application designed to revolutionize the in-store shopping experience. It allows customers to scan product barcodes, manage their cart in real-time, and complete payments digitally — all without waiting in billing queues.

This system also provides store owners with a powerful dashboard to manage inventory, monitor transactions, and streamline operations.

---

## 🎯 Problem Statement

Traditional retail stores suffer from:

* Long checkout queues 🕒
* Inefficient billing systems 💳
* Poor customer experience 😕

**SnapCart solves this by enabling a frictionless, self-checkout experience.**

---

## ✨ Key Features

### 👤 Customer Side

* 📱 Scan products directly using mobile/web
* 🛒 Real-time cart management
* 💳 Digital payment integration (UPI/Card-ready structure)
* 🔐 User authentication (Login/Profile)
* 📦 Order summary & tracking

### 🏪 Store Owner Side

* 📊 Dashboard for store management
* 📦 Inventory management system
* ➕ Add / Update / Remove products
* 📈 Monitor sales & transactions

---

## 🛠 Tech Stack

| Category     | Technology Used                    |
| ------------ | ---------------------------------- |
| Frontend     | React.js                           |
| Styling      | CSS                                |
| Backend/Auth | Firebase                           |
| Database     | Firebase Firestore                 |
| Utilities    | JavaScript (GST calculations etc.) |

---

## 📂 Project Structure

```
snapcart/
│
├── public/
│   ├── index.html
│   └── assets
│
├── src/
│   ├── components/
│   │   ├── ProductCard.jsx
│   │   └── CartItem.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Cart.jsx
│   │   ├── Login.jsx
│   │   ├── Payment.jsx
│   │   ├── Profile.jsx
│   │   └── owner/
│   │       ├── OwnerDashboard.jsx
│   │       ├── Inventory.jsx
│   │       └── OwnerLogin.jsx
│   │
│   ├── firebase/
│   │   └── config.js
│   │
│   ├── utils/
│   │   └── gst.js
│   │
│   ├── App.jsx
│   └── index.js
│
└── package.json
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/sumeshranjan14/snapcart.git
cd snapcart
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Configure Firebase

* Go to Firebase Console
* Create a project
* Replace config in:

```
src/firebase/config.js
```

### 4️⃣ Run the application

```bash
npm start
```

App will run on:

```
http://localhost:3000
```

---

## 🔄 Application Flow

1. User logs in
2. Enters store → scans products
3. Items added to cart dynamically
4. User proceeds to payment
5. Payment completed → exit store

---



* Home Page
* Cart Page
* Payment Page
* Owner Dashboard

---

## 💡 Future Enhancements

* 📷 Barcode Scanner using camera (real-time)
* 📍 GPS-based store detection
* 🤖 AI-based product recommendations
* 📊 Advanced analytics dashboard
* 💰 Real payment gateway integration (Razorpay/Stripe)
* 🔔 Push notifications

---

## 🔐 Security Considerations

* Firebase Authentication for secure login
* Firestore rules for data protection
* Input validation on all forms

---

## 📈 Business Impact

* Reduces checkout time significantly ⏱
* Improves customer satisfaction 😊
* Increases store efficiency 📊
* Enables cashier-less retail model 🏪

---

## 🤝 Contribution Guidelines

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a pull request

---

## 📄 License

This project is licensed under the .

---

## 👨‍💻 Author

**Sumesh Ranjan**

* Passionate about building real-world tech solutions
* Focused on innovation in retail & automation

---

## ⭐ Support

If you like this project:

* ⭐ Star the repo
* 🍴 Fork it
* 📢 Share it

---

> 💬 *"Reimagining retail with technology — one scan at a time."*
