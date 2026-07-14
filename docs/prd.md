# Requirements Document

## 1. Application Overview

**Application Name**: ShopNet Zambia

**Description**: ShopNet Zambia is a trusted business discovery marketplace platform where buyers and sellers connect. This is NOT an e-commerce checkout system. All transactions occur directly between buyer and seller through external channels (WhatsApp, Phone, SMS, Email, Physical Visit). The platform only processes payments for its own services: shop verification fees, premium memberships, advertisements, bus tickets, and event tickets.

## 2. Users and Usage Scenarios

### 2.1 Target Users

1. **Visitors**: Browse products, shops, stories, promotions, events, and bus services without registration
2. **Registered Users**: Full platform access including seller contact, favourites, shop following, ticket purchases
3. **Free Shop Owners**: Basic shop management with limited product listings
4. **Verified Shop Owners**: Enhanced shop capabilities with unlimited products and advertising
5. **Premium Shop Owners**: Advanced features with priority placement
6. **Moderators**: Regional content oversight
7. **Admins**: Platform operations management
8. **Super Admins**: Complete system control

### 2.2 Core Usage Scenarios

- Buyers discover local businesses and products through search and browsing
- Shop owners showcase their products and services to attract customers
- Users purchase bus and event tickets directly through the platform
- Businesses advertise their products and services to targeted audiences
- Admins manage platform operations, content moderation, and system configuration

## 3. Page Structure and Functionality

### 3.1 Page Hierarchy

```
ShopNet Zambia
├── Public Pages (Visitor Access)
│   ├── Splash Screen
│   ├── Welcome Screen
│   ├── Home Page
│   ├── Search Page
│   ├── Categories Page
│   ├── Product Detail Page
│   ├── Shop Profile Page
│   ├── Stories Viewer
│   ├── Promotions Page
│   ├── Events Page
│   ├── Bus Services Page
│   └── Login/Register Pages
├── User Dashboard (Registered Users)
│   ├── Profile Management
│   ├── Notifications Centre
│   ├── Favourites
│   ├── Followed Shops Feed
│   ├── Ticket History
│   └── Account Settings
├── Seller Dashboard (Shop Owners)
│   ├── Overview Dashboard
│   ├── Product Management
│   ├── Categories Management
│   ├── Stories Management
│   ├── Video Management
│   ├── Analytics Dashboard
│   ├── Advertisements Management
│   ├── Followers List
│   ├── Orders Management
│   ├── Verification & Subscription
│   └── Shop Settings
├── Admin Dashboard
│   ├── Dashboard Overview
│   ├── Users Management
│   ├── Shops Management
│   ├── Products Management
│   ├── Categories Management
│   ├── Payments Management
│   ├── Advertisements Management
│   ├── Notifications Management
│   ├── Reports Management
│   ├── Analytics Dashboard
│   ├── Hero Banners Management
│   ├── Stories Management
│   ├── Verification Management
│   ├── Maintenance Management
│   ├── Security Management
│   └── App Settings
└── Ticket Systems
    ├── Bus Ticket Booking
    ├── Event Ticket Booking
    ├── Operator Dashboard
    └── Organiser Dashboard
```

### 3.2 Public Pages

#### 3.2.1 Splash Screen
- Display app logo and branding
- Auto-transition to Welcome Screen or Home Page based on user status

#### 3.2.2 Welcome Screen
- Introduction to platform features
- Options to Login or Register
- Skip to browse as Visitor

#### 3.2.3 Home Page
- Top navigation bar with search, categories, notifications icon
- Hero banners section with animated carousel
- Story bar at top (Instagram-style horizontal scroll)
- Facebook-style infinite scrolling feed containing:
  - Products from followed shops
  - Sponsored products
  - Verified shops
  - Trending products
  - Nearby businesses
  - Promotions
  - Advertisements
- Bottom mobile navigation: Home, Search, Categories, Profile
- Light/Dark theme toggle

#### 3.2.4 Search Page
- AI-powered natural language search input
- Search suggestions and autocomplete
- Filter options: category, location, price range, verified status
- Search results display products, shops, events, bus services
- Recent searches history

#### 3.2.5 Categories Page
- Grid display of all business categories
- Category icons and names
- Click to view category-specific products and shops

#### 3.2.6 Product Detail Page
- Product image gallery with multiple photos
- One 20-second video player
- Product name, description, bulk price, discount price
- Product variants selection
- Availability status
- Tags and categories
- Shop information card
- Contact seller options: WhatsApp, Phone Call, SMS, Email, Physical Visit (requires registration)
- Share, Favourite, Report buttons
- Related products section

#### 3.2.7 Shop Profile Page
- Shop logo and cover photo
- Shop name and verified badge (if applicable)
- Business category
- Shop description
- Business hours with \"Open Now\" indicator
- Contact methods display
- Location map (Google Maps integration)
- QR business card
- Follow/Unfollow button (requires registration)
- Products grid
- Customer reviews section with star ratings
- Shop statistics: followers count, products count

#### 3.2.8 Stories Viewer
- Full-screen story display
- Progress bar for story duration
- Tap left/right to navigate between stories
- Story analytics tracking
- Auto-advance to next story
- Close button to exit viewer

#### 3.2.9 Promotions Page
- List of active promotions from verified shops
- Promotion cards with discount details
- Filter by category and location
- Click to view promotion details and shop

#### 3.2.10 Events Page
- Upcoming events list
- Event cards with image, title, date, location, ticket types
- Filter by date, location, category
- Click to view event details and purchase tickets

#### 3.2.11 Bus Services Page
- Bus operators list
- Route search by origin and destination
- Available routes display with departure times
- Click to view route details and book tickets

#### 3.2.12 Login/Register Pages
- Email and password input fields
- Strong password requirements display
- Email verification flow
- Password recovery option
- Register new account with email verification

### 3.3 User Dashboard

#### 3.3.1 Profile Management
- Edit profile photo
- Update personal information
- View account statistics

#### 3.3.2 Notifications Centre
- List of all notifications
- Mark as read/unread
- Delete notifications
- Notification preferences settings

#### 3.3.3 Favourites
- Saved products grid
- Remove from favourites
- Quick access to product details

#### 3.3.4 Followed Shops Feed
- Updates from followed shops
- New products, stories, promotions from followed shops
- Unfollow option

#### 3.3.5 Ticket History
- Bus tickets list with QR codes
- Event tickets list with QR codes
- Ticket details and status
- Download/Share ticket

#### 3.3.6 Account Settings
- Security settings: password change, login history, device management
- Privacy settings
- Notification preferences
- Language and timezone selection
- Theme preference
- Delete account option

### 3.4 Seller Dashboard

#### 3.4.1 Overview Dashboard
- Key metrics display: total products, total views, total followers, total leads
- Recent activity feed
- Quick actions: Add Product, Create Story, View Analytics
- Subscription status and expiry date

#### 3.4.2 Product Management
- Products list with status indicators
- Add new product form:
  - Upload multiple photos
  - Upload one 20-second video
  - Enter product name
  - AI-generated description option (enter product name, AI generates description, SEO keywords, tags)
  - Set bulk price and discount price
  - Add product variants
  - Set availability toggle
  - Select tags and categories
- Edit existing products
- Delete products
- Product performance metrics

#### 3.4.3 Categories Management
- Create custom product categories
- Edit category names
- Delete categories
- Assign products to categories

#### 3.4.4 Stories Management
- Create new story (image or video)
- View active stories
- Story analytics: views, clicks, shares
- Delete stories

#### 3.4.5 Video Management
- Upload product videos
- Edit video details
- Delete videos
- Video performance metrics

#### 3.4.6 Analytics Dashboard
- Visitors count
- Product views
- Shares count
- Contact clicks: WhatsApp, Phone, SMS, Email
- Followers growth chart
- Top viewed products
- Geographic data: most viewed city/country
- Daily leads report
- Monthly summary reports

#### 3.4.7 Advertisements Management
- Create new advertisement campaign
- Select ad placement: homepage banner, popup, sponsored product, story ad, search ad, category ad
- Set budget and duration
- View active campaigns
- Campaign performance metrics
- Pause/Resume campaigns

#### 3.4.8 Followers List
- View all shop followers
- Follower statistics
- Send targeted notifications to followers

#### 3.4.9 Orders Management
- Bus ticket orders list
- Event ticket orders list
- Order details and status
- Generate reports

#### 3.4.10 Verification & Subscription
- Apply for shop verification
- Upload verification documents: Business Certificate, TPIN, NRC, Passport, Company Registration, Tax Clearance, Trading License
- View verification status
- Upgrade to Premium/Gold/Platinum tiers
- Select subscription duration: 3 months, 6 months, 12 months, Lifetime
- Payment for verification and subscriptions
- View subscription history

#### 3.4.11 Shop Settings
- Edit shop profile: logo, cover photo, description, business category
- Set business hours for each day (Monday-Sunday)
- Update contact methods
- Set shop location on map
- Generate QR business card
- Manage customer reviews settings
- Create and manage coupons: coupon code, discount percentage, expiry date, max uses
- Create flash sales with countdown timer

### 3.5 Admin Dashboard

#### 3.5.1 Dashboard Overview
- Platform statistics: total users, total shops, total products, total revenue
- Recent activities log
- Pending verifications count
- Reported content count
- System health indicators
- AI Admin Assistant: natural language query input for reports and data

#### 3.5.2 Users Management
- Users list with search and filters
- View user details
- Suspend/Activate user accounts
- Delete users
- View user activity logs
- Send notifications to specific users

#### 3.5.3 Shops Management
- Shops list with verification status
- View shop details
- Approve/Reject shop applications
- Suspend/Activate shops
- Delete shops
- Assign verification badges
- Manage featured shops (Featured Today/Week/Month)

#### 3.5.4 Products Management
- All products list
- Search and filter products
- View product details
- Remove products
- Moderate reported products

#### 3.5.5 Categories Management
- Business categories list
- Add new categories
- Edit category names
- Delete categories
- Assign categories to countries

#### 3.5.6 Payments Management
- All transactions list
- Payment details: verification fees, subscriptions, advertisements, tickets
- Payment status tracking
- Generate financial reports
- Refund processing

#### 3.5.7 Advertisements Management
- All advertisement campaigns list
- Approve/Reject ad campaigns
- Monitor ad performance
- Set advertisement pricing
- Manage ad placements availability

#### 3.5.8 Notifications Management
- Create broadcast notifications
- Schedule notification campaigns
- Target users by: country, city, user type, shop type
- View notification delivery reports
- Track click rates

#### 3.5.9 Reports Management
- View reported products
- View reported shops
- View reported reviews
- Investigate reports
- Take action: remove content, suspend accounts, dismiss reports

#### 3.5.10 Analytics Dashboard
- Platform-wide analytics
- User growth charts
- Revenue reports
- Geographic distribution
- Popular categories
- Top performing shops
- Export data reports

#### 3.5.11 Hero Banners Management
- Create hero banners for homepage
- Upload banner images
- Set banner links
- Set display order
- Schedule banner display periods
- Enable/Disable banners

#### 3.5.12 Stories Management
- View all platform stories
- Moderate story content
- Remove inappropriate stories
- View story analytics

#### 3.5.13 Verification Management
- Pending verification applications list
- Review verification documents
- Approve/Reject verifications
- Set verification fee amount
- Manage verification validity periods
- Send verification status notifications

#### 3.5.14 Maintenance Management
- Enable/Disable maintenance mode
- Set maintenance message
- Schedule maintenance windows
- View system logs
- Database backup management

#### 3.5.15 Security Management
- View login attempts
- Monitor suspicious activities
- Manage security policies
- Configure spam protection
- Audit logs access

#### 3.5.16 App Settings
- General Settings:
  - App name, logo, splash screen
  - Theme colours
  - Homepage layout configuration
- Business Rules:
  - Verification fee (default K500)
  - Free shop product limit (default 3)
  - Verification validity periods (3/6/12 months/Lifetime)
  - Advertisement pricing
  - Ticket commission fees
- Payment Configuration:
  - Payment methods setup
  - Manual payment instructions
- Email Settings:
  - SMTP configuration
  - Email templates management
- Integration Settings:
  - Firebase settings
  - Google Maps API key
  - Storage configuration
- SEO Settings:
  - Meta tags
  - Social media links
- Localization:
  - Countries management
  - Cities management
  - Languages management
  - Timezones management
- API Management:
  - API keys configuration
  - API access control

### 3.6 Ticket Systems

#### 3.6.1 Bus Ticket Booking
- Select origin and destination
- Choose travel date
- View available buses and departure times
- Select bus and view seat map
- Choose seat from interactive seat map
- Enter passenger details
- Payment for ticket
- Receive QR ticket

#### 3.6.2 Event Ticket Booking
- Browse events list
- View event details
- Select ticket type (VIP, General, etc.)
- Enter attendee details
- Payment for ticket
- Receive QR ticket

#### 3.6.3 Operator Dashboard (Bus)
- Manage bus fleet
- Create and manage routes
- Set departure times
- Configure seat maps
- View bookings
- Scan QR tickets for boarding
- Generate attendance reports

#### 3.6.4 Organiser Dashboard (Events)
- Create and manage events
- Set multiple ticket types with pricing
- View ticket sales
- Scan QR tickets at event entrance
- Generate attendance reports
- View revenue reports

## 4. Business Rules and Logic

### 4.1 User Access Rules

1. Visitors may browse all content but cannot:
   - Contact sellers
   - Create shops
   - Save favourites
   - Follow shops
   - Buy tickets
   - Leave reviews
   - Receive notifications

2. Registered users must verify email before full access

3. Only registered users may apply to create shops

4. Shop owners must complete shop profile before publishing products

### 4.2 Shop Tier Rules

1. **Free Shop**:
   - Maximum 3 active products
   - Maximum 1 story per 24 hours
   - No advertising capabilities
   - No homepage promotion
   - Basic analytics only

2. **Verified Shop** (K500 fee):
   - Unlimited products
   - Unlimited stories
   - Unlimited categories
   - Verified badge display
   - Featured in search results
   - Can create advertisements
   - Enhanced analytics
   - Priority support

3. **Premium/Gold/Platinum Shops**:
   - All Verified benefits
   - Homepage priority placement
   - Premium badge display
   - AI insights
   - Unlimited advertisements

### 4.3 Verification and Subscription Logic

1. Shop verification requires document upload and admin approval

2. Verification fee payment required before approval

3. Subscription durations: 3 months, 6 months, 12 months, Lifetime

4. On subscription expiry:
   - Badge automatically removed
   - Product limits re-applied (max 3 for Free tier)
   - Admin and owner receive expiry notification
   - Shop remains active but downgraded to Free tier

5. Owner may renew subscription at any time

### 4.4 Product Rules

1. Every product must belong to exactly one shop

2. Product must have at least one photo

3. Video is optional, maximum 20 seconds

4. Product availability can be toggled on/off

5. Discount price must be less than bulk price

6. Products from suspended shops are hidden from public view

### 4.5 Transaction Rules

1. Platform NEVER processes payments for products

2. All product transactions occur externally between buyer and seller

3. Platform only processes payments for:
   - Shop verification fees
   - Premium memberships/subscriptions
   - Advertisement campaigns
   - Bus tickets
   - Event tickets

4. Ticket purchases generate QR codes for validation

### 4.6 Story Rules

1. Stories expire automatically after 24 hours

2. Free shops limited to 1 story per 24 hours

3. Verified and Premium shops have unlimited stories

4. Story analytics tracked: views, clicks, shares

### 4.7 Review Rules

1. Only registered users may leave reviews

2. Reviews require star rating (1-5) and optional text

3. Users may upload photos with reviews

4. Shop owners may reply to reviews

5. Admin may moderate and remove inappropriate reviews

6. Users may report abusive reviews

### 4.8 Advertisement Rules

1. Only verified shops may create advertisements

2. Advertisement campaigns require payment before activation

3. Admin must approve advertisement content

4. Advertisements display based on targeting criteria: country, city, category

5. Campaign performance tracked: impressions, clicks, conversions

### 4.9 Notification Rules

1. Visitors do not receive notifications

2. Registered users receive notifications for:
   - New products from followed shops
   - New stories from followed shops
   - Promotions from followed shops
   - Ticket booking confirmations
   - Subscription expiry reminders
   - Admin broadcasts

3. Users may configure notification preferences

4. Notifications delivered via: push notifications, browser notifications, in-app notifications, email

### 4.10 Search Logic

1. AI-powered natural language search interprets queries like:
   - \"Hotels in Livingstone\"
   - \"Cars below K80,000\"
   - \"Phones with 8GB RAM\"

2. Search results include: products, shops, events, bus services

3. Verified shops prioritized in search results

4. Search filters: category, location, price range, verified status

### 4.11 Coupon and Flash Sale Rules

1. Shop owners create coupons with:
   - Unique coupon code
   - Discount percentage
   - Expiry date
   - Maximum uses limit

2. Flash sales include countdown timer

3. Coupons and flash sales visible on shop profile and product pages

### 4.12 Multi-Country Support

1. Platform supports multiple countries, currencies, languages, timezones

2. Content filtered by user's selected country

3. Advertisements targeted by country and city

4. Regional moderators assigned to specific countries

### 4.13 Admin Control Rules

1. Admins may:
   - Suspend user accounts
   - Remove products
   - Disable shops
   - Broadcast notifications
   - Modify all app settings
   - Approve/Reject verifications
   - Moderate content

2. Super Admins additionally may:
   - Create/Delete admin accounts
   - Access security settings
   - Manage billing configuration
   - Configure API keys
   - Perform system maintenance

3. All admin actions logged in audit trail

## 5. Exception and Boundary Conditions

| Scenario | Handling |
|----------|----------|
| User attempts to contact seller without registration | Display prompt to register or login |
| Free shop owner tries to add 4th product | Display upgrade prompt to Verified tier |
| Free shop owner tries to create 2nd story within 24 hours | Display limit message and upgrade prompt |
| User uploads image exceeding size limit | Display error message with size requirement |
| User uploads video exceeding 20 seconds | Display error message and trim option |
| Shop verification documents rejected | Notify owner with rejection reason and resubmission option |
| Subscription expires | Auto-downgrade to Free tier, remove badge, notify owner |
| Payment fails for ticket purchase | Display error message and retry option |
| QR ticket scanned twice | Display alert that ticket already used |
| User reports product/shop/review | Create report for admin review |
| Advertisement content violates policies | Admin rejects with reason, refund processed |
| User forgets password | Send password reset link to registered email |
| Email verification link expires | Provide option to resend verification email |
| Shop owner deletes product with active advertisement | Advertisement automatically paused |
| User tries to follow own shop | Display message that cannot follow own shop |
| Search returns no results | Display \"No results found\" with suggestions |
| Story upload fails | Display error message and retry option |
| Map location cannot be determined | Allow manual address entry |
| Notification delivery fails | Retry delivery, log failure |
| User account suspended | Display suspension message on login attempt |
| Maintenance mode enabled | Display maintenance message to all users |

## 6. Acceptance Criteria

1. Visitor opens app, browses products and shops, views product details, attempts to contact seller, receives prompt to register
2. User registers with email, receives verification email, verifies account, logs in successfully
3. Registered user applies for shop, uploads verification documents, pays K500 fee, admin approves, shop becomes Verified
4. Shop owner adds products with photos and video, creates stories, views analytics showing visitor count and contact clicks
5. User searches \"Hotels in Livingstone\", views results, selects hotel shop, follows shop, receives notification when shop posts new product
6. User browses bus services, selects route, chooses seat from seat map, pays for ticket, receives QR ticket, ticket scanned successfully at boarding
7. Admin logs in, views pending verifications, approves shop verification, creates broadcast notification, notification delivered to all registered users
8. Shop subscription expires, badge removed automatically, product limit reduced to 3, owner receives expiry notification

## 7. Out of Scope for This Release

- In-app messaging between buyers and sellers
- Product comparison feature
- Wishlist sharing with other users
- Social media account login (Facebook, Google)
- Seller performance ratings separate from shop reviews
- Bulk product import via CSV
- Multi-language product descriptions
- Video calls or live chat support
- Augmented reality product preview
- Blockchain-based verification
- Cryptocurrency payment options
- Automated translation of user reviews
- Integration with external inventory management systems
- White-label solutions for other countries
- Franchise or multi-location shop management
- Advanced AI recommendations engine
- Gamification features (badges, points, leaderboards)
- Subscription boxes or recurring orders
- Seller training courses or certification programs