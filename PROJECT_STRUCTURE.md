# MeiHua Mart — Complete File Structure
## MERN Stack | Global B2B Marketplace

```
meihua-mart/
├── client/                          # React 18 + Vite frontend
│   ├── public/
│   │   ├── index.html
│   │   ├── favicon.ico
│   │   └── robots.txt
│   ├── src/
│   │   ├── main.jsx                 # React entry point
│   │   ├── App.jsx                  # Root component + routing
│   │   ├── index.css                # Global styles
│   │   │
│   │   ├── pages/                   # All page components
│   │   │   ├── public/
│   │   │   │   ├── HomePage.jsx
│   │   │   │   ├── AboutPage.jsx
│   │   │   │   ├── HowItWorksPage.jsx
│   │   │   │   ├── ContactPage.jsx
│   │   │   │   └── PricingPage.jsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   ├── RegisterBuyerPage.jsx
│   │   │   │   ├── RegisterSupplierPage.jsx
│   │   │   │   └── ForgotPasswordPage.jsx
│   │   │   ├── category/
│   │   │   │   ├── AllCategoriesPage.jsx
│   │   │   │   ├── CategoryListingPage.jsx
│   │   │   │   └── ProductDetailPage.jsx
│   │   │   ├── search/
│   │   │   │   └── SearchResultsPage.jsx
│   │   │   ├── supplier/
│   │   │   │   └── SupplierProfilePage.jsx
│   │   │   ├── buyer/
│   │   │   │   ├── BuyerDashboard.jsx
│   │   │   │   ├── MyOrdersPage.jsx
│   │   │   │   ├── MyRFQsPage.jsx
│   │   │   │   ├── CreateRFQPage.jsx
│   │   │   │   ├── MessagesPage.jsx
│   │   │   │   └── TradeToolsPage.jsx
│   │   │   ├── supplier-dash/
│   │   │   │   ├── SupplierDashboard.jsx
│   │   │   │   ├── ProductManagementPage.jsx
│   │   │   │   ├── AddProductPage.jsx
│   │   │   │   ├── RFQInboxPage.jsx
│   │   │   │   └── SupplierOrdersPage.jsx
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── UserManagementPage.jsx
│   │   │       └── KYCQueuePage.jsx
│   │   │
│   │   ├── components/              # Reusable components
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── product/
│   │   │   │   ├── ProductCard.jsx
│   │   │   │   └── ProductGrid.jsx
│   │   │   ├── category/
│   │   │   │   └── CategoryTree.jsx
│   │   │   └── ui/
│   │   │       ├── Button.jsx
│   │   │       ├── Modal.jsx
│   │   │       └── Badge.jsx
│   │   │
│   │   ├── store/                   # Redux Toolkit
│   │   │   ├── index.js
│   │   │   ├── authSlice.js
│   │   │   ├── productSlice.js
│   │   │   └── cartSlice.js
│   │   │
│   │   ├── hooks/                   # Custom hooks
│   │   │   ├── useAuth.js
│   │   │   └── useDebounce.js
│   │   │
│   │   ├── services/                # API calls
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── productService.js
│   │   │   └── orderService.js
│   │   │
│   │   ├── utils/                   # Helpers
│   │   │   ├── formatCurrency.js
│   │   │   └── validators.js
│   │   │
│   │   └── locales/                 # i18n translations
│   │       ├── en/translation.json
│   │       ├── bn/translation.json
│   │       └── zh/translation.json
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Node.js + Express backend
│   ├── index.js                     # Server entry point
│   ├── app.js                       # Express app setup
│   │
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   ├── redis.js                 # Redis connection
│   │   └── env.js                   # Environment config
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── product.routes.js
│   │   ├── category.routes.js
│   │   ├── order.routes.js
│   │   ├── rfq.routes.js
│   │   ├── payment.routes.js
│   │   ├── supplier.routes.js
│   │   ├── search.routes.js
│   │   └── trade.routes.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── product.controller.js
│   │   ├── category.controller.js
│   │   ├── order.controller.js
│   │   ├── rfq.controller.js
│   │   ├── payment.controller.js
│   │   ├── supplier.controller.js
│   │   └── search.controller.js
│   │
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Product.model.js
│   │   ├── Category.model.js
│   │   ├── Order.model.js
│   │   ├── RFQ.model.js
│   │   ├── Payment.model.js
│   │   └── Supplier.model.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── upload.middleware.js
│   │
│   └── utils/
│       ├── jwt.js
│       ├── email.js
│       └── response.js
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## BUILD ORDER
1. Project setup (package.json, env, docker)
2. Server entry + DB connections
3. All Models
4. All Middleware
5. All Controllers + Routes
6. Client entry + App.jsx + routing
7. Layout components (Navbar, Footer)
8. Public pages (Home, About, etc.)
9. Auth pages
10. Category + Product pages
11. Buyer dashboard pages
12. Supplier dashboard pages
13. Admin pages
14. Redux store + services
15. i18n + utils
