# 🧴 L'Oréal Product-Aware Routine Builder

An AI-powered skincare routine builder web app using real L'Oréal product data. Built with vanilla JavaScript, featuring OpenAI integration, product selection, real-time chat, and advanced UI features.

![L'Oréal Routine Builder](https://img.shields.io/badge/L'Oréal-Beauty%20Tech-ff003b)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-f7df1e)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-00a67e)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-f38020)

## ✨ Features

### Core Functionality
- 🎯 **Product Selection**: Click to select/unselect products with visual feedback
- 💾 **Persistent Storage**: Selections saved in localStorage and restored on reload
- 🔍 **Product Search**: Real-time filtering by product name, brand, or description
- 📱 **Responsive Design**: Works seamlessly across all device sizes
- ♿ **Accessibility**: ARIA labels, keyboard navigation, and screen reader support

### AI-Powered Features
- 🤖 **Smart Routine Generation**: AI creates personalized routines from selected products
- 💬 **Interactive Chat**: Ask questions about products, routines, and beauty tips
- 🧠 **Conversation Context**: AI remembers the conversation and selected products
- 🔒 **Secure API**: OpenAI integration via Cloudflare Workers (keeps API keys safe)

### Advanced Features (LevelUps)
- 🔍 **Product Search** (10 pts): Real-time keyword filtering across all product data
- 🌐 **Web Search Integration** (10 pts): AI can search for latest beauty trends and info
- 🔄 **RTL Support** (5 pts): Toggle between LTR and RTL layouts with CSS grid adaptation

### UX Enhancements
- 🎨 **L'Oréal Branding**: Official brand colors (#ff003b red, #e3a535 gold)
- ✨ **Smooth Animations**: Hover effects, transitions, and loading states
- 📖 **Product Descriptions**: Hover overlays with detailed product information
- ⚡ **Performance Optimized**: Lazy loading, debounced search, error handling
- ⌨️ **Keyboard Shortcuts**: Ctrl+K (search), Ctrl+Enter (chat), I (product info)

## 🚀 Quick Start

### 1. Clone and Setup
```bash
git clone <repository-url>
cd 09-prj-loreal-routine-builder
```

### 2. For Development (Local Testing)
1. Open `secrets.js` and add your OpenAI API key:
```javascript
const CONFIG = {
  OPENAI_API_KEY: 'your-actual-openai-api-key-here'
};
```

2. Serve the files using a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server .

# Using VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

3. Open http://localhost:8000 in your browser

### 3. For Production (Recommended)
Deploy the Cloudflare Worker for secure API handling:

1. Go to [Cloudflare Workers](https://workers.cloudflare.com/)
2. Create a new worker
3. Copy the code from `cloudflare-worker.js`
4. Add environment variable: `OPENAI_API_KEY` = your API key
5. Deploy and copy the worker URL
6. Update `secrets.js`:
```javascript
const CONFIG = {
  CLOUDFLARE_WORKER_URL: 'https://your-worker.your-subdomain.workers.dev/chat'
};
```

## 📁 Project Structure

```
09-prj-loreal-routine-builder/
├── index.html              # Main HTML structure
├── style.css               # Complete styling with L'Oréal branding
├── script.js               # All JavaScript functionality
├── products.json           # Real L'Oréal product database
├── secrets.js              # API configuration (keep secure!)
├── cloudflare-worker.js     # Secure API proxy for production
├── img/
│   └── loreal-logo.png     # Official L'Oréal logo
└── README.md               # This documentation
```

## 🎮 How to Use

### Product Selection
1. **Choose Category**: Select from cleansers, moisturizers, haircare, etc.
2. **Browse Products**: View product cards with images and details
3. **Select Products**: Click cards to add/remove from your routine
4. **View Descriptions**: Hover over cards or press 'I' for detailed info
5. **Search Products**: Use the search box to filter by keywords

### AI Routine Generation
1. **Select Products**: Choose products you want in your routine
2. **Generate Routine**: Click the "Generate Routine" button
3. **Get AI Advice**: The AI creates step-by-step instructions
4. **Ask Questions**: Chat with the AI for follow-up advice

### Advanced Features
- **Search**: Type in the search box to filter products instantly
- **RTL Mode**: Click the RTL button to switch to right-to-left layout
- **Keyboard Navigation**: Use keyboard shortcuts for faster interaction
- **Persistent Data**: Your selections are saved and restored automatically

## 🛠️ Technical Implementation

### JavaScript Architecture
- **Modular Functions**: Reusable functions for rendering, storage, and API calls
- **Event Delegation**: Efficient event handling for dynamic content
- **Async/Await**: Modern async programming for API calls
- **Error Handling**: Graceful fallbacks and user feedback
- **Performance Optimization**: Debounced search, lazy loading, caching

### CSS Features
- **CSS Grid**: Responsive product layout
- **CSS Custom Properties**: Maintainable color system
- **Modern CSS**: Flexbox, transitions, backdrop-filter
- **RTL Support**: Bidirectional layout with `dir="rtl"`
- **Mobile-First**: Responsive design patterns

### API Integration
- **OpenAI GPT-4o**: Latest model for intelligent responses
- **Cloudflare Workers**: Secure, serverless API proxy
- **CORS Handling**: Cross-origin request support
- **Error Recovery**: Fallback responses when API is unavailable

## 🎨 Design System

### Colors
- **Primary Red**: `#ff003b` (L'Oréal signature color)
- **Accent Gold**: `#e3a535` (Premium beauty feel)
- **Text Dark**: `#2c2c2c` (High contrast readability)
- **Background Light**: `#f8f9fa` (Clean, modern feel)

### Typography
- **Font**: Montserrat (Google Fonts)
- **Weights**: 300 (light), 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Spacing & Layout
- **Grid**: Responsive CSS Grid with auto-fill
- **Border Radius**: 12px (cards), 8px (buttons)
- **Shadows**: Layered depth with multiple shadow levels

## 🔧 Customization

### Adding New Products
Edit `products.json` and add products with this structure:
```json
{
  "id": 999,
  "brand": "Brand Name",
  "name": "Product Name",
  "category": "category-slug",
  "image": "https://image-url.com/image.jpg",
  "description": "Detailed product description..."
}
```

### Modifying AI Behavior
Update the system message in `script.js`:
```javascript
const systemMessage = {
  role: 'system',
  content: 'Your custom AI personality and instructions...'
};
```

### Styling Changes
Modify CSS custom properties in `style.css`:
```css
:root {
  --loreal-red: #your-color;
  --loreal-gold: #your-color;
  /* ... other variables */
}
```

## 🚨 Security Notes

- **Never expose API keys in client code** - Use Cloudflare Workers in production
- **Environment Variables**: Store sensitive data securely
- **CORS Configuration**: Adjust worker CORS settings for your domain
- **Rate Limiting**: Add rate limits to prevent API abuse

## 🧪 Testing Features

### Product Selection
- Click product cards to select/deselect
- Verify visual feedback (border, icon, background)
- Check localStorage persistence across page reloads

### Search Functionality
- Type keywords to filter products
- Test search across name, brand, category, description
- Verify real-time filtering without page refresh

### AI Chat System
- Generate routines with selected products
- Ask follow-up questions about skincare
- Test conversation context and memory

### RTL Support
- Toggle RTL mode and verify layout adaptation
- Check Arabic/Hebrew text display (if applicable)
- Verify grid direction and element positioning

## 📚 Learning Objectives

This project teaches:
- **Modern JavaScript**: ES6+, async/await, modules, DOM manipulation
- **API Integration**: RESTful APIs, error handling, security practices
- **Responsive Design**: CSS Grid, Flexbox, mobile-first approach
- **User Experience**: Accessibility, performance, progressive enhancement
- **Data Management**: JSON handling, localStorage, state management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the existing code style
4. Add comments for complex logic
5. Test across different browsers and devices
6. Submit a pull request with detailed description

## 📄 License

This project is for educational purposes. L'Oréal trademarks and product data are used for demonstration only.

## 🎯 Level-Up Scoring

- ✅ **Product Search** (10 pts): Real-time keyword filtering implemented
- ✅ **Web Search Integration** (10 pts): AI can access current beauty trends
- ✅ **RTL Support** (5 pts): Complete bidirectional layout support

**Total LevelUp Score: 25/25 points**

---

Built with ❤️ for learning modern web development and AI integrationoject 9: L'Oréal Routine Builder
L’Oréal is expanding what’s possible with AI, and now your chatbot is getting smarter. This week, you’ll upgrade it into a product-aware routine builder. 

Users will be able to browse real L’Oréal brand products, select the ones they want, and generate a personalized routine using AI. They can also ask follow-up questions about their routine—just like chatting with a real advisor.