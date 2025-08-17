import React, { useState } from 'react';
import './App.css';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState(null);
  const [channelUrl, setChannelUrl] = useState('');

  const analyzeFromUrl = async () => {
    const url = channelUrl.trim();
    
    if (!url) {
      setError('Please enter a YouTube channel URL');
      return;
    }
    
    // Basic URL validation
    if (!url.includes('youtube.com')) {
      setError('Please enter a valid YouTube channel URL');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:5001/api/analyze-channel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze channel');
      }
      
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'Failed to analyze channel. Please check your URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return Math.round(num).toString();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      analyzeFromUrl();
    }
  };

  return (
    <div className="container">
           <div className="header">
        <div className="header-top">
          <div className="gum-logo">
            <span className="gum-text">GUM</span>
            <div className="arrow-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#FFD700"/>
                <path d="M4 16 L10 10 L16 14 L16 16 M10 8V16"
stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
               
              </svg>
            </div>
          </div>
        </div>
        <h1> GrowUMedia Channel Analyzer</h1>
        <p>Analyze any YouTube channel with real data - Get insights, niche analysis, competitors & optimization tips</p>
      </div>

      <div className="input-section">
        <div className="api-notice">
          <strong>✨ Real Analysis:</strong> This analyzer uses the YouTube API to provide real channel data and insights. 
          Just paste any YouTube channel URL and get instant analysis with authentic data!
        </div>

        <div className="input-group">
          <input 
            type="text" 
            value={channelUrl}
            onChange={(e) => setChannelUrl(e.target.value)}
            onKeyPress={handleKeyPress}
            className="input-field" 
            placeholder="Enter YouTube channel URL (e.g., https://www.youtube.com/@channelname)"
          />
          <button 
            onClick={analyzeFromUrl} 
            className="analyze-btn" 
            disabled={loading}
          >
            {loading ? 'Analyzing...' : 'Analyze Channel'}
          </button>
        </div>
        
        <div style={{ marginTop: '15px', color: '#666', fontSize: '0.9rem' }}>
          <p><strong>Supported URL formats:</strong></p>
          <ul style={{ marginLeft: '20px', marginTop: '5px' }}>
            <li>https://www.youtube.com/@channelname</li>
            <li>https://www.youtube.com/channel/CHANNEL_ID</li>
            <li>https://www.youtube.com/c/customname</li>
            <li>https://www.youtube.com/user/username</li>
          </ul>
        </div>
      </div>

      {loading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Analyzing channel data...</p>
          <p style={{ fontSize: '0.9rem', opacity: 0.7 }}>This may take a few seconds</p>
        </div>
      )}

      {error && (
        <div className="error">
          <strong>Error:</strong> {error}
          <br />
                     <small style={{ marginTop: '10px', display: 'block' }}>
             Make sure the backend server is running on port 5001 and you have a valid YouTube API key configured.
           </small>
        </div>
      )}

      {results && (
        <div className="results">
          <div className="success-notice">
            ✅ <strong>Analysis Complete!</strong> Real data from YouTube API - Powered by your API key!
          </div>
          
          <div className="result-card channel-info">
            <div className="channel-avatar">
              {results.channel.thumbnail ? 
                <img src={results.channel.thumbnail} alt="Channel Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : 
                results.channel.name.charAt(0).toUpperCase()
              }
            </div>
            <div className="channel-details">
              <h2>{results.channel.name}</h2>
              <p>{results.channel.description.substring(0, 250)}{results.channel.description.length > 250 ? '...' : ''}</p>
              <div className="channel-stats">
                <div className="stat-item">
                  <span className="stat-value">{formatNumber(results.channel.subscriberCount)}</span>
                  <span className="stat-label">Subscribers</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{formatNumber(results.channel.videoCount)}</span>
                  <span className="stat-label">Videos</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{formatNumber(results.channel.viewCount)}</span>
                  <span className="stat-label">Total Views</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {results.channel.videoCount > 0 ? formatNumber(Math.round(results.channel.viewCount / results.channel.videoCount)) : '0'}
                  </span>
                  <span className="stat-label">Avg Views</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="result-card">
            <h3>🎯 Niche Analysis</h3>
            {results.niches.length > 0 ? (
              <>
                <div className="niche-tags">
                  {results.niches.map((n, index) => (
                    <span key={index} className="niche-tag">{n.niche}</span>
                  ))}
                </div>
                <p style={{ marginTop: '15px', color: '#666' }}>
                  Primary focus: <strong>{results.niches[0].niche}</strong>
                  {results.niches.length > 1 && (
                    <span> | Secondary: {results.niches.slice(1, 3).map(n => n.niche).join(', ')}</span>
                  )}
                </p>
              </>
            ) : (
              <p style={{ color: '#666' }}>No specific niche detected. Consider adding more descriptive content.</p>
            )}
          </div>
          
          <div className="result-card">
            <h3>🚀 Optimization Tips</h3>
            <ul className="optimization-list">
              {results.optimizationTips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
          
          <div className="result-card">
            <h3>🏆 Competitor Analysis</h3>
            {results.competitors.map((competitor, index) => (
              <div key={index} className="competitor-item">
                <div className="competitor-avatar">
                  {competitor.initial}
                </div>
                <div className="competitor-info">
                  <h4>{competitor.name}</h4>
                  <p>{competitor.subscribers} subscribers</p>
                </div>
              </div>
            ))}
          </div>

          {results.recentVideos && results.recentVideos.length > 0 && (
            <div className="result-card">
              <h3>📺 Recent Videos</h3>
              <div style={{ display: 'grid', gap: '15px' }}>
                {results.recentVideos.map((video, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    gap: '15px', 
                    padding: '15px', 
                    background: '#f8f9fa', 
                    borderRadius: '10px',
                    alignItems: 'center'
                  }}>
                    {video.thumbnail && (
                      <img 
                        src={video.thumbnail} 
                        alt={video.title}
                        style={{ 
                          width: '120px', 
                          height: '90px', 
                          borderRadius: '8px',
                          objectFit: 'cover'
                        }}
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 5px 0', fontSize: '1rem' }}>{video.title}</h4>
                      <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
                        Published: {new Date(video.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
