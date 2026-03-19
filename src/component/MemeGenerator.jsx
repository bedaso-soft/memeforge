
import React, { useEffect, useState, useRef, useCallback } from "react";
import { toPng } from "html-to-image";
import Draggable from "react-draggable";
import { SketchPicker } from 'react-color';
import ShareButtons from "../ShareButtons";
import MemeStats from "./MemeStats"; 
import LoadingSpinner from "./LoadingSpinner"; 
import ErrorMessage from "./ErrorMessage";
import imageCompression from 'browser-image-compression';
import UserMenu from './UserMenu';
import { useAuth } from '../context/AuthContext';

const MemeGenerator = () => {


// Inside the component
const { user } = useAuth();
  // State management
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null); // Store original file for blob cleanup
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [topic, setTopic] = useState(""); // Separate topic for AI
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState({
    templates: false,
    ai: false,
    save: false
  });
  const [error, setError] = useState(null);

  // Customization states
  const [font, setFont] = useState("Impact");
  const [fontSize, setFontSize] = useState(32);
  const [textColor, setTextColor] = useState("#ffffff");
  const [outlineColor, setOutlineColor] = useState("#000000");
  const [style, setStyle] = useState("funny");
  const [showColorPicker, setShowColorPicker] = useState(null); // 'text' or 'outline'
  
  // Share and recent memes
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareImageUrl, setShareImageUrl] = useState('');
  const [recentMemes, setRecentMemes] = useState([]);
  const [showStats, setShowStats] = useState(false);


  const topRef = useRef(null);
  const bottomRef = useRef(null);
  const memeRef = useRef();
  const blobUrls = useRef([]); 

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      blobUrls.current.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  // 📥 Upload and compress image
  const handleImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setLoading(prev => ({ ...prev, templates: true }));
      setError(null);

      // Compress image
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1024,
        useWebWorker: true
      };

      const compressedFile = await imageCompression(file, options);
      
      // Clean up old blob URL
      if (imageFile) {
        URL.revokeObjectURL(imageFile);
      }

      const url = URL.createObjectURL(compressedFile);
      blobUrls.current.push(url); 
      
      setImage(url);
      setImageFile(url);
      setTopText("");
      setBottomText("");
      
    } catch (err) {
      setError("Failed to upload image. Please try again.");
      console.error(err);
    } finally {
      setLoading(prev => ({ ...prev, templates: false }));
    }
  };

  // 📡 Fetch templates with error handling
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(prev => ({ ...prev, templates: true }));
        const res = await fetch("https://api.imgflip.com/get_memes");
        
        if (!res.ok) throw new Error('Failed to fetch templates');
        
        const data = await res.json();
        setMemes(data.data.memes);
        setError(null);
      } catch (err) {
        setError("Failed to load templates. Please refresh.");
        console.error(err);
      } finally {
        setLoading(prev => ({ ...prev, templates: false }));
      }
    };

    fetchTemplates();
  }, []);

  // 🆕 Load recent memes from MongoDB
  useEffect(() => {
    const fetchRecentMemes = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/memes/recent?limit=12');
        const data = await res.json();
        
        if (data.success) {
          setRecentMemes(data.memes);
        }
      } catch (err) {
        console.error('Failed to fetch recent memes:', err);
      }
    };

    fetchRecentMemes();
  }, []);

  // 🤖 AI Caption Generator 
  const generateCaption = async () => {
    try {
      setLoading(prev => ({ ...prev, ai: true }));
      setError(null);

      const finalTopic = topic.trim() || "random life situation";
      
      const res = await fetch("http://localhost:5000/generate-caption", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          prompt: finalTopic,
          style: style 
        }),
      });

      if (!res.ok) throw new Error('AI generation failed');

      const data = await res.json();
      const parts = data.caption.split('\n').filter(line => line.trim());

      setTopText(parts[0] || "When you try your best");
      setBottomText(parts[1] || "...but you don't succeed");

    } catch (err) {
      setError("Failed to generate caption. Using fallback.");
      console.error(err);
      
      // Fallback captions
      const fallbacks = {
        funny: ["When you finally fix the bug", "But it breaks in production"],
        savage: ["My code works", "I have no idea why"],
        dark: ["Me waking up", "To go to work"],
        wholesome: ["When someone believes in you", "You believe in yourself"]
      };
      
      setTopText(fallbacks[style][0]);
      setBottomText(fallbacks[style][1]);
      
    } finally {
      setLoading(prev => ({ ...prev, ai: false }));
    }
  };

  // 💾 Save meme to MongoDB
  const saveMeme = async (dataUrl) => {
    try {
      setLoading(prev => ({ ...prev, save: true }));

      const memeData = {
        imageUrl: dataUrl,
        topText,
        bottomText,
        style,
        font,
        fontSize
      };

      const res = await fetch('http://localhost:5000/api/memes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(memeData),
      });

      const data = await res.json();
      
      if (data.success) {
        // Update recent memes list
        setRecentMemes(prev => [data.meme, ...prev].slice(0, 12));
      }

    } catch (err) {
      console.error('Failed to save meme:', err);
    } finally {
      setLoading(prev => ({ ...prev, save: false }));
    }
  };

  // 📥 Download with bounds check
  const downloadMeme = useCallback(async () => {
    if (!memeRef.current) return;

    try {
      if (topRef.current) {
        topRef.current.style.top = "10px";
      }
      if (bottomRef.current) {
        bottomRef.current.style.bottom = "10px";
      }

      const dataUrl = await toPng(memeRef.current, {
        quality: 0.95,
        pixelRatio: 2,
      });

      await saveMeme(dataUrl);

      // Download
      const link = document.createElement("a");
      link.download = `meme-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();

    } catch (err) {
      setError("Failed to download meme");
      console.error(err);
    }
  }, [topText, bottomText, style, font, fontSize]);

  // 📤 Handle share
  const handleShare = useCallback(async () => {
    if (!memeRef.current) return;
    
    try {
      // Reset text positions
      if (topRef.current) {
        topRef.current.style.top = "10px";
      }
      if (bottomRef.current) {
        bottomRef.current.style.bottom = "10px";
      }

      const dataUrl = await toPng(memeRef.current, {
        quality: 0.95,
        pixelRatio: 2,
      });
      
      setShareImageUrl(dataUrl);
      setShowShareModal(true);
      
      await saveMeme(dataUrl);

    } catch (err) {
      setError("Failed to prepare image for sharing");
      console.error(err);
    }
  }, [topText, bottomText, style, font, fontSize]);

  // 🆕 Load recent meme into editor
  const loadRecentMeme = (meme) => {
    setImage(meme.imageUrl);
    setTopText(meme.topText);
    setBottomText(meme.bottomText);
    setStyle(meme.style);
    setFont(meme.font || 'Impact');
    setFontSize(meme.fontSize || 32);
  };

  // 🔄 Reset
  const resetMeme = () => {
    if (imageFile) {
      URL.revokeObjectURL(imageFile);
      blobUrls.current = blobUrls.current.filter(url => url !== imageFile);
    }
    
    setImage(null);
    setImageFile(null);
    setTopText("");
    setBottomText("");
    setTopic("");
    setError(null);
  };

  // 🎨 Dynamic text style
  const getMemeTextStyle = () => ({
    fontFamily: font,
    fontSize: `${fontSize}px`,
    color: textColor,
    textTransform: "uppercase",
    textAlign: "center",
    textShadow: `
      -2px -2px 0 ${outlineColor},
      2px -2px 0 ${outlineColor},
      -2px 2px 0 ${outlineColor},
      2px 2px 0 ${outlineColor}
    `,
    cursor: "move",
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    padding: "0 10px",
    width: "100%",
    wordWrap: "break-word",
    WebkitTextStroke: outlineColor !== '#000000' ? `1px ${outlineColor}` : 'none',
  });

  return (
    <div className="bg-gray-900 min-h-screen text-white pb-10 px-6">
      <div className="text-center pt-20 px-6">
        <h1 className="text-5xl font-semibold sm:text-6xl bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
          Generate Memes Effortlessly 🚀
        </h1>
        <p className="mt-4 text-gray-400">
          Create, customize, and share hilarious memes with AI
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError(null)} 
        />
      )}

      {/* Controls */}
      <div className="mt-10 flex flex-col items-center gap-4 w-full max-w-md mx-auto">
        {/* Image Upload */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Upload Image
          </label>
          <input 
            type="file" 
            onChange={handleImage} 
            accept="image/*"
            disabled={loading.templates}
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 disabled:opacity-50"
          />
        </div>

        {/* Topic Input (Separate from caption) */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Topic for AI (optional)
          </label>
          <input
            type="text"
            placeholder="e.g., Monday mornings, coding bugs, relationships..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="px-4 py-2 rounded bg-gray-800 border border-gray-700 w-full focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Style Selector */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Meme Style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="px-4 py-2 rounded bg-gray-800 border border-gray-700 w-full focus:outline-none focus:border-indigo-500"
          >
            <option value="funny">😂 Funny</option>
            <option value="savage">🔥 Savage</option>
            <option value="dark">🖤 Dark</option>
            <option value="wholesome">😊 Wholesome</option>
          </select>
        </div>

        {/* Font Selection */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Font
          </label>
          <select
            value={font}
            onChange={(e) => setFont(e.target.value)}
            className="px-4 py-2 rounded bg-gray-800 border border-gray-700 w-full focus:outline-none focus:border-indigo-500"
          >
            <option value="Impact">Impact (Classic)</option>
            <option value="Arial">Arial</option>
            <option value="Comic Sans MS">Comic Sans</option>
            <option value="Courier New">Courier New</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Roboto">Roboto</option>
            <option value="Oswald">Oswald</option>
          </select>
        </div>

        {/* Font Size */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Font Size: {fontSize}px
          </label>
          <input
            type="range"
            min="16"
            max="72"
            value={fontSize}
            onChange={(e) => setFontSize(e.target.value)}
            className="w-full accent-indigo-500"
          />
        </div>

        {/* Color Controls */}
        <div className="w-full grid grid-cols-2 gap-4">
          {/* Text Color */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Text Color
            </label>
            <div 
              onClick={() => setShowColorPicker(showColorPicker === 'text' ? null : 'text')}
              className="w-full h-10 rounded cursor-pointer border-2 border-gray-700"
              style={{ backgroundColor: textColor }}
            />
            {showColorPicker === 'text' && (
              <div className="absolute z-10 mt-2">
                <div className="fixed inset-0" onClick={() => setShowColorPicker(null)} />
                <SketchPicker
                  color={textColor}
                  onChange={(color) => setTextColor(color.hex)}
                />
              </div>
            )}
          </div>

          {/* Outline Color */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Outline Color
            </label>
            <div 
              onClick={() => setShowColorPicker(showColorPicker === 'outline' ? null : 'outline')}
              className="w-full h-10 rounded cursor-pointer border-2 border-gray-700"
              style={{ backgroundColor: outlineColor }}
            />
            {showColorPicker === 'outline' && (
              <div className="absolute z-10 mt-2">
                <div className="fixed inset-0" onClick={() => setShowColorPicker(null)} />
                <SketchPicker
                  color={outlineColor}
                  onChange={(color) => setOutlineColor(color.hex)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="mt-10 w-full max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4 text-center">🎯 Popular Templates</h2>
        {loading.templates ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {memes.slice(0, 8).map((meme) => (
              <img
                key={meme.id}
                src={meme.url}
                alt={meme.name}
                loading="lazy"
                onClick={() => {
                  setImage(meme.url);
                  setTopText("");
                  setBottomText("");
                  setError(null);
                }}
                className="cursor-pointer rounded-lg hover:scale-105 transition duration-200 border-2 border-transparent hover:border-indigo-500 object-cover h-32 w-full"
              />
            ))}
          </div>
        )}
      </div>

      {/* Meme Preview */}
      {image && (
        <div className="mt-10 flex flex-col items-center gap-4 w-full max-w-2xl mx-auto">
          {/* Meme Container */}
          <div 
            ref={memeRef} 
            className="relative rounded-lg overflow-hidden bg-gray-800"
            style={{ maxWidth: '100%' }}
          >
            <img 
              src={image} 
              alt="meme preview" 
              className="max-w-full h-auto rounded-lg pointer-events-none"
            />

            {topText && (
              <Draggable 
                nodeRef={topRef} 
                bounds="parent"
                defaultPosition={{ x: 0, y: 10 }}
              >
                <div 
                  ref={topRef} 
                  style={getMemeTextStyle()}
                  className="select-none"
                >
                  {topText}
                </div>
              </Draggable>
            )}

            {bottomText && (
              <Draggable 
                nodeRef={bottomRef} 
                bounds="parent"
                defaultPosition={{ x: 0, y: 0 }}
              >
                <div 
                  ref={bottomRef} 
                  style={{
                    ...getMemeTextStyle(),
                    bottom: "10px",
                    top: 'auto'
                  }}
                  className="select-none"
                >
                  {bottomText}
                </div>
              </Draggable>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap justify-center">
            <button 
              onClick={downloadMeme} 
              disabled={loading.save}
              className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>📥</span> 
              {loading.save ? 'Saving...' : 'Download'}
            </button>

            <button 
              onClick={handleShare}
              disabled={loading.save}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2 disabled:opacity-50"
            >
              <span>📤</span> Share
            </button>

            <button 
              onClick={generateCaption} 
              disabled={loading.ai} 
              className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2 disabled:opacity-50"
            >
              <span>{loading.ai ? '⏳' : '🤖'}</span>
              {loading.ai ? 'Generating...' : 'AI Caption'}
            </button>

            <button 
              onClick={resetMeme} 
              className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2"
            >
              <span>🔄</span> Reset
            </button>

            <button 
              onClick={() => setShowStats(!showStats)}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2"
            >
              <span>📊</span> Stats
            </button>
          </div>

          {/* Meme Stats */}
          {showStats && <MemeStats />}
        </div>
      )}

      {/* Recent Memes Gallery */}
      {recentMemes.length > 0 && (
        <div className="mt-16 w-full max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-center">🕒 Your Recent Memes</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentMemes.map((meme) => (
              <div 
                key={meme._id}
                className="relative group cursor-pointer"
              >
                <img 
                  src={meme.imageUrl} 
                  alt="Recent meme"
                  className="rounded-lg border-2 border-gray-700 group-hover:border-blue-500 transition w-full h-32 object-cover"
                  onClick={() => loadRecentMeme(meme)}
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition rounded-lg flex items-center justify-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShareImageUrl(meme.imageUrl);
                      setShowShareModal(true);
                    }}
                    className="opacity-0 group-hover:opacity-100 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition"
                    title="Share"
                  >
                    📤
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      loadRecentMeme(meme);
                    }}
                    className="opacity-0 group-hover:opacity-100 bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition"
                    title="Edit"
                  >
                    ✏️
                  </button>
                </div>
                <div className="absolute top-1 right-1 bg-black bg-opacity-50 text-xs px-1 rounded">
                  ❤️ {meme.likes || 0}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <ShareButtons 
          imageUrl={shareImageUrl}
          caption={`${topText} ${bottomText}`}
          onClose={() => {
            setShowShareModal(false);
            setShareImageUrl('');
          }}
        />
      )}
    </div>
  );
};

export default MemeGenerator;

