

import React, { useState } from 'react';

const ShareButtons = ({ imageUrl, caption, onClose }) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareError, setShareError] = useState(null);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = `meme-${Date.now()}.png`;
    link.href = imageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(imageUrl);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = imageUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          document.execCommand('copy');
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) {
          setShareError('Failed to copy');
          setTimeout(() => setShareError(null), 2000);
        }
        
        textArea.remove();
      }
    } catch (err) {
      setShareError('Failed to copy');
      setTimeout(() => setShareError(null), 2000);
    }
  };

  const shareOnTwitter = () => {
    try {
      const text = encodeURIComponent(caption || 'Check out this meme! 🎭');
      const url = encodeURIComponent(window.location.href);
      // Use window.open with proper parameters to avoid blocking
      const shareWindow = window.open(
        `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
      if (!shareWindow) {
        // If popup was blocked, show message
        setShareError('Popup blocked! Please allow popups for this site.');
        setTimeout(() => setShareError(null), 3000);
      }
    } catch (err) {
      console.error('Twitter share error:', err);
    }
  };

  const shareOnFacebook = () => {
    try {
      const url = encodeURIComponent(window.location.href);
      const shareWindow = window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${url}`,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
      if (!shareWindow) {
        setShareError('Popup blocked! Please allow popups for this site.');
        setTimeout(() => setShareError(null), 3000);
      }
    } catch (err) {
      console.error('Facebook share error:', err);
    }
  };

  const shareOnWhatsApp = () => {
    try {
      const text = encodeURIComponent(`${caption || 'Check out this meme!'} - ${window.location.href}`);
      const shareWindow = window.open(
        `https://wa.me/?text=${text}`,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
      if (!shareWindow) {
        setShareError('Popup blocked! Please allow popups for this site.');
        setTimeout(() => setShareError(null), 3000);
      }
    } catch (err) {
      console.error('WhatsApp share error:', err);
    }
  };

  const shareOnReddit = () => {
    try {
      const url = encodeURIComponent(window.location.href);
      const title = encodeURIComponent(caption || 'Check out this meme!');
      const shareWindow = window.open(
        `https://www.reddit.com/submit?url=${url}&title=${title}`,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
      if (!shareWindow) {
        setShareError('Popup blocked! Please allow popups for this site.');
        setTimeout(() => setShareError(null), 3000);
      }
    } catch (err) {
      console.error('Reddit share error:', err);
    }
  };

  const shareOnLinkedIn = () => {
    try {
      const url = encodeURIComponent(window.location.href);
      const title = encodeURIComponent(caption || 'Check out this meme!');
      const shareWindow = window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
      if (!shareWindow) {
        setShareError('Popup blocked! Please allow popups for this site.');
        setTimeout(() => setShareError(null), 3000);
      }
    } catch (err) {
      console.error('LinkedIn share error:', err);
    }
  };

  const shareNative = async () => {
    if (navigator.share) {
      try {
        // Convert data URL to blob for native sharing
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], 'meme.png', { type: 'image/png' });
        
        await navigator.share({
          title: 'Meme Generator',
          text: caption || 'Check out this meme!',
          files: [file]
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Native share error:', err);
          setShareError('Sharing failed');
          setTimeout(() => setShareError(null), 2000);
        }
      }
    } else {
      setShareError('Native sharing not supported on this device');
      setTimeout(() => setShareError(null), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="p-4 border-b border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-semibold">Share Your Meme</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-4">
          {/* Success/Error Messages */}
          {copySuccess && (
            <div className="mb-4 bg-green-500 text-white p-2 rounded text-center">
              ✅ Copied to clipboard!
            </div>
          )}
          
          {shareError && (
            <div className="mb-4 bg-yellow-500 text-white p-2 rounded text-center">
              ⚠️ {shareError}
            </div>
          )}

          {/* Preview */}
          <div className="mb-4 rounded-lg overflow-hidden border-2 border-gray-700">
            <img 
              src={imageUrl} 
              alt="Your meme" 
              className="w-full h-auto"
            />
          </div>

          {/* Caption Preview */}
          {caption && (
            <div className="mb-4 p-3 bg-gray-700 rounded-lg text-center">
              <p className="text-gray-200">{caption}</p>
            </div>
          )}

          {/* Share Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Native Share (if available) */}
            {navigator.share && (
              <button
                onClick={shareNative}
                className="bg-purple-600 hover:bg-purple-700 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
              >
                <span className="text-2xl">📱</span>
                <span className="text-sm">Native Share</span>
              </button>
            )}

            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">📥</span>
              <span className="text-sm">Download</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="bg-gray-600 hover:bg-gray-700 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">🔗</span>
              <span className="text-sm">
                {copySuccess ? 'Copied!' : 'Copy Link'}
              </span>
            </button>

            <button
              onClick={shareOnTwitter}
              className="bg-blue-400 hover:bg-blue-500 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">🐦</span>
              <span className="text-sm">Twitter</span>
            </button>

            <button
              onClick={shareOnFacebook}
              className="bg-blue-600 hover:bg-blue-700 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">📘</span>
              <span className="text-sm">Facebook</span>
            </button>

            <button
              onClick={shareOnWhatsApp}
              className="bg-green-500 hover:bg-green-600 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">📱</span>
              <span className="text-sm">WhatsApp</span>
            </button>

            <button
              onClick={shareOnReddit}
              className="bg-orange-600 hover:bg-orange-700 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">🤖</span>
              <span className="text-sm">Reddit</span>
            </button>

            <button
              onClick={shareOnLinkedIn}
              className="bg-blue-700 hover:bg-blue-800 p-3 rounded-lg flex flex-col items-center gap-2 transition transform hover:scale-105"
            >
              <span className="text-2xl">🔗</span>
              <span className="text-sm">LinkedIn</span>
            </button>
          </div>

          {/* Popup blocker notice */}
          <div className="mt-4 p-3 bg-blue-900 bg-opacity-50 rounded-lg text-sm text-gray-300">
            <p>⚠️ If buttons don't work, please enable popups for this site.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareButtons;