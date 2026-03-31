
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


# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
