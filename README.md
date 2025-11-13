# FreeFromDebt - Comprehensive Financial Management Platform

![FreeFromDebt Logo](https://img.shields.io/badge/FreeFromDebt-Financial%20Freedom-blue)
![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-yellow)

A powerful, AI-powered financial management platform that helps users take control of their debt, budget effectively, and achieve financial freedom through gamification and advanced analytics.

## 🌟 Features

### 💰 Core Financial Management
- **Debt Tracking**: Manage multiple debts with interest rates and payoff strategies
- **Budget Planning**: Create and track budgets across multiple categories
- **Payment Automation**: Schedule recurring payments with smart reminders
- **Goal Setting**: Set financial milestones and track progress visually

### 🤖 AI-Powered Insights
- **Smart Advisor**: Get personalized financial advice using advanced AI
- **Debt Optimization**: Compare snowball vs avalanche payoff strategies
- **Savings Planning**: AI-powered savings goal recommendations
- **Investment Guidance**: Basic investment and retirement planning advice

### 📊 Advanced Analytics & Reporting
- **Interactive Charts**: Visualize your financial data with beautiful charts
- **Trend Analysis**: Track payment patterns and budget performance over time
- **Export Capabilities**: Export your data in JSON or CSV formats
- **Comprehensive Reports**: Generate detailed financial reports

### 🎮 Gamification & Motivation
- **Achievement System**: Unlock badges for reaching financial milestones
- **Financial Challenges**: Join 5 types of money-saving challenges
- **Progress Tracking**: Visual progress indicators and streak counters
- **Social Features**: Compete with friends and share progress (optional)

### 🔔 Real-time Notifications
- **Payment Reminders**: Never miss a payment with smart alerts
- **Goal Alerts**: Get notified when you reach financial targets
- **Challenge Updates**: Real-time progress updates on active challenges
- **System Notifications**: Stay informed about important account changes

### ⚙️ Customization & Settings
- **Theme Options**: Light, dark, and system theme support
- **Privacy Controls**: Complete control over your data and privacy
- **Notification Preferences**: Customize how and when you receive alerts
- **Currency & Date Formats**: Support for multiple currencies and date formats

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0 or later
- npm or yarn package manager
- SQLite (included with Prisma)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/debtpayoff.git
   cd debtpayoff
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   npm run db:generate
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Credentials
To explore the application immediately, use these demo credentials:

**Primary Demo User:**
- Email: `demo@debtpayoff.com`
- Password: `demo123`

**Alternative Demo User:**
- Email: `user@example.com`
- Password: `password123`

## 📁 Project Structure

```
debtpayoff/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── settings/          # Settings page
│   │   ├── notifications/     # Notifications page
│   │   └── page.tsx           # Main dashboard
│   ├── components/            # React components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── debts/             # Debt management
│   │   ├── budgets/           # Budget management
│   │   ├── ai/                # AI advisor
│   │   ├── gamification/      # Gamification features
│   │   ├── reports/           # Analytics and reports
│   │   ├── data/              # Data management
│   │   ├── settings/          # User settings
│   │   └── notifications/     # Notification system
│   └── lib/                   # Utility libraries
│       ├── auth.ts            # NextAuth configuration
│       ├── db.ts              # Database connection
│       └── socket.ts          # WebSocket setup
├── prisma/
│   └── schema.prisma          # Database schema
├── public/                    # Static assets
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## 🛠️ Technology Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Recharts** - Composable charting library
- **Framer Motion** - Production-ready motion library
- **Zustand** - Small, fast, and scalable state management

### Backend
- **NextAuth.js v4** - Authentication for Next.js
- **Prisma** - Next-generation ORM for Node.js
- **SQLite** - Lightweight, serverless database
- **Socket.io** - Real-time bidirectional event-based communication
- **z-ai-web-dev-sdk** - AI integration for financial advice

### Development Tools
- **ESLint** - Pluggable JavaScript linter
- **Prettier** - Opinionated code formatter
- **TypeScript** - Static type checking
- **Nodemon** - Monitor for changes and restart server

## 📊 API Endpoints

### Authentication
- `GET /api/auth/session` - Get current session
- `POST /api/auth/signin` - Sign in user
- `POST /api/auth/signout` - Sign out user

### Debt Management
- `GET /api/debts` - Get user's debts
- `POST /api/debts` - Create new debt
- `PUT /api/debts/[id]` - Update debt
- `DELETE /api/debts/[id]` - Delete debt

### Budget Management
- `GET /api/budgets` - Get user's budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/[id]` - Update budget
- `DELETE /api/budgets/[id]` - Delete budget

### Payments
- `GET /api/payments` - Get payment history
- `POST /api/payments` - Record new payment
- `PUT /api/payments/[id]` - Update payment

### AI Advisor
- `POST /api/ai/advice` - Get AI financial advice
- `GET /api/ai/history` - Get advice history

### Gamification
- `GET /api/gamification/achievements` - Get user achievements
- `GET /api/gamification/challenges` - Get available challenges
- `POST /api/gamification/challenges/[id]/join` - Join challenge
- `PUT /api/gamification/challenges/[id]/progress` - Update progress

### Data Management
- `GET /api/data/export` - Export user data
- `POST /api/data/import` - Import user data

### Notifications
- `GET /api/notifications` - Get user notifications
- `POST /api/notifications` - Create notification
- `PUT /api/notifications/[id]/read` - Mark as read
- `DELETE /api/notifications/[id]` - Delete notification

### User Settings
- `GET /api/user/settings` - Get user settings
- `PUT /api/user/settings` - Update user settings

## 🎯 Key Features Deep Dive

### Debt Payoff Strategies
The application implements two popular debt payoff methods:

**Snowball Method:**
- Pay minimum payments on all debts
- Attack smallest debt with extra payments
- Psychological wins from quick victories

**Avalanche Method:**
- Pay minimum payments on all debts
- Attack highest interest rate debt first
- Mathematically optimal for interest savings

### AI-Powered Financial Advisor
Our AI assistant provides personalized advice on:
- Debt payoff optimization
- Savings goal planning
- Investment recommendations
- Retirement planning
- Credit score improvement
- Budget optimization
- Custom financial questions

### Gamification System
Stay motivated with:
- **Achievements**: Unlock badges for financial milestones
- **Challenges**: Join timed financial challenges
- **Streaks**: Maintain consistent financial habits
- **Leaderboards**: Compete with other users (optional)

### Advanced Analytics
Visualize your financial journey with:
- **Debt Breakdown Charts**: Pie charts showing debt distribution
- **Payment Trend Analysis**: Line charts showing payment history
- **Budget Performance**: Bar charts comparing budgeted vs actual
- **Progress Tracking**: Area charts showing cumulative progress

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# AI SDK (optional)
Z_AI_API_KEY="your-z-ai-api-key"
```

### Database Schema
The application uses Prisma with SQLite. Key models include:
- `User` - User accounts and authentication
- `Debt` - Debt accounts and details
- `Budget` - Budget categories and limits
- `Payment` - Payment history and records
- `Achievement` - User achievements and milestones
- `Challenge` - Financial challenges
- `UserChallenge` - User participation in challenges
- `Notification` - User notifications and alerts

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Setup
1. **Database**: For production, consider using PostgreSQL or MySQL
2. **Environment Variables**: Set all required environment variables
3. **Domain**: Configure your domain and SSL certificates
4. **Monitoring**: Set up application monitoring and logging

### Deployment Platforms
- **Vercel**: Recommended for Next.js applications
- **Netlify**: Alternative deployment option
- **AWS**: For more complex infrastructure needs
- **DigitalOcean**: Affordable cloud hosting option

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add some amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines
- Follow the existing code style
- Write TypeScript for all new code
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** - For the amazing React framework
- **shadcn/ui** - For the beautiful UI components
- **Prisma Team** - For the excellent ORM
- **Recharts** - For the powerful charting library
- **z-ai-web-dev-sdk** - For the AI integration capabilities

## 📞 Support

If you encounter any issues or have questions:

1. **Check the documentation** - Review this README and inline code comments
2. **Search existing issues** - Check if your question has already been answered
3. **Create a new issue** - Provide detailed information about your problem
4. **Join our community** - Connect with other users and developers

### Contact Information
- **GitHub Issues**: [Create an issue](https://github.com/your-username/debtpayoff/issues)
- **Email**: support@debtpayoff.com
- **Discord**: [Join our community](https://discord.gg/debtpayoff)

## 🗺️ Roadmap

### Upcoming Features
- [ ] Mobile app development (React Native)
- [ ] Bank account integration (Plaid API)
- [ ] Advanced investment tracking
- [ ] Tax planning and optimization
- [ ] Collaborative budgeting for families
- [ ] Enhanced reporting with PDF export
- [ ] Multi-currency support
- [ ] Advanced AI features with machine learning

### Version History
- **v1.0.0** - Initial release with core features
  - Debt management and payoff strategies
  - Budget tracking and analytics
  - AI-powered financial advisor
  - Gamification and challenges
  - Advanced reporting and charts
  - Data export/import functionality
  - Comprehensive notification system
  - User settings and customization

---

**Built with ❤️ for financial freedom and empowerment**

FreeFromDebt - Your journey to financial freedom starts here!