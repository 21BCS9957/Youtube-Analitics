# 🎯 YouTube Channel Analyzer

A powerful React-based web application that analyzes YouTube channels using real data from the YouTube Data API v3. Get insights, niche analysis, competitor data, and AI-powered optimization tips.

![YouTube Analyzer](https://img.shields.io/badge/React-18.0.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-18.0.0-green)
![YouTube API](https://img.shields.io/badge/YouTube%20API-v3-red)

## ✨ Features

- **Real YouTube Data**: Uses YouTube Data API v3 for authentic channel statistics
- **Smart Niche Detection**: Automatically identifies channel niches based on content analysis
- **AI-Powered Tips**: Integration with Perplexity AI for intelligent optimization suggestions
- **Competitor Analysis**: Find and analyze competing channels in your niche
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Multiple URL Formats**: Supports all YouTube channel URL formats

## 🚀 Live Demo

[Try the YouTube Channel Analyzer](https://your-demo-link.com)

## 🛠️ Tech Stack

- **Frontend**: React.js, CSS3, JavaScript ES6+
- **Backend**: Node.js, Express.js
- **APIs**: YouTube Data API v3, Perplexity AI API
- **Styling**: Custom CSS with modern design principles

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- YouTube Data API v3 key
- Perplexity AI API key (optional)

## 🔧 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/youtube-channel-analyzer.git
cd youtube-channel-analyzer
```

### 2. Install dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Configure API keys
Create a `.env` file in the root directory:
```env
YOUTUBE_API_KEY=your_youtube_api_key_here
PERPLEXITY_API_KEY=your_perplexity_api_key_here
```

### 4. Start the application
```bash
# Start backend server (in one terminal)
cd server
npm start

# Start frontend (in another terminal)
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5001

## 🔑 API Configuration

### YouTube Data API v3
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable YouTube Data API v3
4. Create credentials (API Key)
5. Add the API key to your `.env` file

### Perplexity AI API (Optional)
1. Visit [Perplexity AI](https://www.perplexity.ai/settings/api)
2. Generate an API key
3. Add the API key to your `.env` file

## 📱 Usage

1. **Open the application** in your browser
2. **Paste a YouTube channel URL** in the input field
3. **Click "Analyze Channel"** to start the analysis
4. **View results** including:
   - Channel statistics
   - Niche analysis
   - AI-powered optimization tips
   - Competitor data
   - Recent videos

## 🌟 Supported URL Formats

- `https://www.youtube.com/@channelname`
- `https://www.youtube.com/channel/CHANNEL_ID`
- `https://www.youtube.com/c/customname`
- `https://www.youtube.com/user/username`

## 🎨 Features in Detail

### Channel Analysis
- Subscriber count, video count, total views
- Channel description and creation date
- Thumbnail display

### Niche Detection
- Automatic content categorization
- Score-based niche ranking
- Multi-niche support

### AI Optimization Tips
- Personalized recommendations
- Channel size-specific advice
- Industry best practices

### Competitor Analysis
- Similar channel identification
- Subscriber count comparison
- Niche-specific competitors

## 🔒 Security

- API keys are stored in environment variables
- CORS protection enabled
- Input validation and sanitization
- Rate limiting for API calls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- YouTube Data API v3 for channel data
- Perplexity AI for intelligent optimization tips
- React community for the amazing framework
- All contributors and supporters

## 📞 Support

If you have any questions or need help:
- Create an issue on GitHub
- Contact: your-email@example.com
- Documentation: [Wiki](https://github.com/yourusername/youtube-channel-analyzer/wiki)

## 🚀 Deployment

### Vercel (Frontend)
```bash
npm install -g vercel
vercel
```

### Heroku (Backend)
```bash
heroku create your-app-name
git push heroku main
```

---

⭐ **Star this repository if you found it helpful!**
