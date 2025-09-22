# LeftoverLink Frontend

A React Native Expo app for the LeftoverLink food delivery platform, connecting customers with delivery agents for leftover food sharing.

## Features

### Customer Features

- **Food Browsing**: Browse available food items with detailed descriptions and pricing
- **Shopping Cart**: Add/remove items, manage quantities, and view cart totals
- **Checkout & Payment**: Multiple payment options (Wallet, COD, Online)
- **Order Management**: Track order status and view order history
- **Digital Wallet**: Add money, view balance, and transaction history
- **User Profile**: Manage account settings and preferences

### Delivery Agent Features

- **Available Orders**: View and claim available delivery orders
- **Order Management**: Track assigned orders and update delivery status
- **COD Collection**: Collect cash on delivery and submit to company
- **Earnings Tracking**: View earnings, delivery statistics, and payment history
- **Profile Management**: Update availability, vehicle info, and contact details
- **Digital Wallet**: Manage delivery expenses and earnings

## Tech Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **React Navigation**: Navigation and routing
- **React Native Paper**: Material Design components
- **Axios**: HTTP client for API communication
- **Expo Secure Store**: Secure token storage
- **React Native Toast Message**: User notifications

## Installation

1. **Prerequisites**

   - Node.js (v16 or higher)
   - npm or yarn
   - Expo CLI
   - iOS Simulator (for iOS development)
   - Android Studio (for Android development)

2. **Install Dependencies**

   ```bash
   cd leftoverlink-frontend
   npm install
   ```

3. **Start Development Server**

   ```bash
   npm start
   ```

4. **Run on Device/Simulator**

   ```bash
   # iOS
   npm run ios

   # Android
   npm run android

   # Web
   npm run web
   ```

## Project Structure

```
leftoverlink-frontend/
├── App.js                          # Main app component
├── app.json                        # Expo configuration
├── babel.config.js                 # Babel configuration
├── package.json                    # Dependencies and scripts
├── src/
│   ├── context/
│   │   └── AuthContext.js          # Authentication context
│   ├── navigation/
│   │   ├── CustomerTabs.js         # Customer navigation
│   │   └── DeliveryTabs.js         # Delivery agent navigation
│   ├── screens/
│   │   ├── LoginScreen.js          # Login screen
│   │   ├── customer/               # Customer screens
│   │   │   ├── FoodListScreen.js
│   │   │   ├── FoodDetailScreen.js
│   │   │   ├── CartScreen.js
│   │   │   ├── CheckoutScreen.js
│   │   │   ├── OrdersScreen.js
│   │   │   ├── WalletScreen.js
│   │   │   └── ProfileScreen.js
│   │   └── delivery/               # Delivery agent screens
│   │       ├── AvailableOrdersScreen.js
│   │       ├── MyOrdersScreen.js
│   │       ├── OrderDetailScreen.js
│   │       ├── CODSubmissionScreen.js
│   │       ├── EarningsScreen.js
│   │       ├── DeliveryWalletScreen.js
│   │       └── DeliveryProfileScreen.js
│   ├── services/
│   │   └── api.js                  # API service layer
│   └── styles/
│       └── theme.js                # Theme and styling
└── README.md
```

## API Integration

The app integrates with the LeftoverLink Django backend API:

- **Base URL**: `http://localhost:8000`
- **Authentication**: JWT token-based authentication
- **Endpoints**: Complete integration with all backend endpoints

### Key API Services

- `authAPI`: Login and token management
- `foodAPI`: Food item management
- `cartAPI`: Shopping cart operations
- `checkoutAPI`: Checkout and payment processing
- `walletAPI`: Wallet operations
- `ordersAPI`: Order management
- `deliveryAPI`: Delivery agent operations

## User Flows

### Customer Flow

1. **Login** → Select customer type and authenticate
2. **Browse Food** → View available food items
3. **Add to Cart** → Select items and quantities
4. **Checkout** → Review order and select payment method
5. **Payment** → Process payment (Wallet/COD/Online)
6. **Track Order** → Monitor delivery status
7. **Wallet Management** → Add money and view transactions

### Delivery Agent Flow

1. **Login** → Select delivery agent type and authenticate
2. **View Available Orders** → Browse unassigned orders
3. **Take Order** → Claim delivery orders
4. **Update Status** → Track delivery progress
5. **Collect COD** → Handle cash on delivery payments
6. **Submit COD** → Submit collected payments to company
7. **View Earnings** → Track earnings and performance

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```
API_BASE_URL=http://localhost:8000
```

### Backend Connection

Update the API base URL in `src/services/api.js`:

```javascript
const BASE_URL = "http://your-backend-url:8000";
```

## Demo Credentials

### Customer

- Username: `qwerty`
- Password: `admin`

### Delivery Agent

- Username: `delivery_user`
- Password: `delivery_pass`

## Features in Detail

### Authentication

- JWT token-based authentication
- Secure token storage using Expo Secure Store
- Role-based access control (Customer/Delivery Agent)
- Automatic token refresh

### Navigation

- Tab-based navigation for different user types
- Stack navigation for detailed screens
- Deep linking support
- Smooth transitions and animations

### State Management

- React Context for authentication state
- Local state management for UI components
- API state management with loading/error states

### UI/UX

- Material Design components
- Consistent color scheme and typography
- Responsive design for different screen sizes
- Loading states and error handling
- Toast notifications for user feedback

## Development

### Code Style

- ESLint configuration for code quality
- Consistent naming conventions
- Component-based architecture
- Separation of concerns

### Testing

- Unit tests for utility functions
- Component testing with React Native Testing Library
- Integration tests for API services

### Performance

- Image optimization
- Lazy loading for large lists
- Memory management
- Bundle size optimization

## Deployment

### Building for Production

```bash
# Build for iOS
expo build:ios

# Build for Android
expo build:android
```

### App Store Deployment

1. Configure app.json with production settings
2. Build production bundle
3. Submit to App Store/Google Play Store

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

### Upcoming Features

- Push notifications for order updates
- Real-time order tracking
- In-app chat between customers and delivery agents
- Advanced analytics and reporting
- Multi-language support
- Dark mode theme
- Offline mode support
