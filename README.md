# ShopSphere — Mini E-Commerce App

A responsive demonstration storefront built for InternCircle Project 05 (Full-Stack Web Development).

## Features

- 8 products rendered dynamically from a JavaScript object array
- Category filtering, search, and price sorting
- Add to cart, change quantities, and remove products
- Cart item count and line totals
- Subtotal, delivery fee (₹40 below ₹999), and grand total calculations
- INR formatting with `toLocaleString('en-IN', { style: 'currency', currency: 'INR' })`
- Cart persistence through `localStorage`
- Slide-out cart and modal checkout preview
- Responsive layout for mobile and desktop
- Demo-only checkout: no payment details are collected

## Run locally

1. Download or clone this repository.
2. Open `index.html` in your browser, or use VS Code with the Live Server extension.

No build step or dependencies are required.

## Cart calculation

- Product prices are stored as numbers in the `products` array.
- Subtotal is calculated with `reduce()` from product price × quantity.
- Delivery is ₹40 when the subtotal is greater than ₹0 and below ₹999; otherwise it is free.
- Grand total = subtotal + delivery.

## Project structure

```text
shopsphere/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Note

This is a front-end learning project. Checkout is a preview only; it does not process payments or collect card details. Product photography is loaded from Unsplash URLs and therefore requires an internet connection.
