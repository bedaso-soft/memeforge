import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import NodeCache from 'node-cache';
import connectDB from './config/db.js';
import Meme from './models/Meme.js';
import authRoutes from './routes/auth.js';
import { protect } from './middleware/auth.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes cache

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Increase limit for base64 images

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.'
});
app.use('/generate-caption', limiter);
app.use('/api/memes', limiter);

// Test route
app.get("/", (req, res) => {
  res.send("Meme Generator API is working 🚀");
});

// 🤖 Generate AI Caption
app.post("/generate-caption", 
  body('prompt').notEmpty().trim().escape(),
  body('style').isIn(['funny', 'savage', 'dark', 'wholesome']),
  async (req, res) => {
    try {
      // Validation
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { prompt, style } = req.body;
      
      // Check cache
      const cacheKey = `${style}-${prompt}`;
      const cached = cache.get(cacheKey);
      if (cached) {
        console.log('Returning cached response');
        return res.json({ caption: cached });
      }

      // Style-specific prompts
      const stylePrompts = {
        funny: "Make it very funny and relatable, use wordplay if possible",
        savage: "Make it savage, bold, slightly offensive but hilarious",
        dark: "Make it dark humor, morbid but clever and funny",
        wholesome: "Make it wholesome, uplifting, and heartwarming but still funny"
      };

      console.log("Generating caption for:", prompt, "style:", style);

      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are a professional meme caption writer. Create viral-worthy captions."
            },
            {
              role: "user",
              content: `Write a meme caption about "${prompt}". 
              Style: ${stylePrompts[style] || stylePrompts.funny}
              
              Rules:
              - EXACTLY 2 lines
              - First line = setup/context
              - Second line = punchline
              - Keep it short and punchy
              - No explanations or extra text
              - Just return the two lines, nothing else`
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      const caption = response.data.choices[0].message.content.trim();
      
      // Cache the response
      cache.set(cacheKey, caption);

      res.json({ caption });

    } catch (error) {
      console.error("AI Generation Error:", error.response?.data || error.message);
      res.status(500).json({ 
        error: "AI generation failed",
        details: error.message 
      });
    }
  }
);

app.use('/api/auth', authRoutes);

// Protect meme routes (update existing routes)
app.post("/api/memes", protect, async (req, res) => {
  try {
    const memeData = {
      ...req.body,
      user: req.user._id  // Add user ID from auth
    };

    const meme = await Meme.create(memeData);
    res.status(201).json({ success: true, meme });
  } catch (error) {
    console.error('Error saving meme:', error);
    res.status(500).json({ error: 'Failed to save meme' });
  }
});

// Get user's memes
app.get("/api/memes/my-memes", protect, async (req, res) => {
  try {
    const memes = await Meme.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({ success: true, memes });
  } catch (error) {
    console.error('Error fetching user memes:', error);
    res.status(500).json({ error: 'Failed to fetch memes' });
  }
});

// Like/Unlike meme
app.post("/api/memes/:id/like", protect, async (req, res) => {
  try {
    const meme = await Meme.findById(req.params.id);
    
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    const hasLiked = meme.likes.includes(req.user._id);
    
    if (hasLiked) {
      // Unlike
      meme.likes = meme.likes.filter(id => id.toString() !== req.user._id.toString());
      meme.likeCount -= 1;
    } else {
      // Like
      meme.likes.push(req.user._id);
      meme.likeCount += 1;
    }

    await meme.save();

    res.json({
      success: true,
      liked: !hasLiked,
      likeCount: meme.likeCount
    });

  } catch (error) {
    console.error('Error liking meme:', error);
    res.status(500).json({ error: 'Failed to like meme' });
  }
});

// 📸 Save meme to MongoDB
app.post("/api/memes", 
  body('imageUrl').notEmpty(),
  body('topText').optional(),
  body('bottomText').optional(),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const memeData = {
        ...req.body,
        // Compress base64 if too large (you can implement this)
      };

      const meme = await Meme.create(memeData);
      
      // Remove old memes if user has more than 50
      const count = await Meme.countDocuments({ userId: 'anonymous' });
      if (count > 50) {
        const oldestMemes = await Meme.find({ userId: 'anonymous' })
          .sort({ createdAt: 1 })
          .limit(count - 50);
        
        const idsToDelete = oldestMemes.map(m => m._id);
        await Meme.deleteMany({ _id: { $in: idsToDelete } });
      }

      res.status(201).json({ 
        success: true, 
        meme,
        message: 'Meme saved successfully' 
      });

    } catch (error) {
      console.error('Error saving meme:', error);
      res.status(500).json({ error: 'Failed to save meme' });
    }
  }
);

// 📋 Get recent memes
app.get("/api/memes/recent", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    
    const memes = await Meme.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-__v'); // Exclude version field

    res.json({ 
      success: true, 
      memes,
      count: memes.length 
    });

  } catch (error) {
    console.error('Error fetching memes:', error);
    res.status(500).json({ error: 'Failed to fetch memes' });
  }
});

// 👍 Like a meme
app.post("/api/memes/:id/like", async (req, res) => {
  try {
    const meme = await Meme.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    res.json({ success: true, likes: meme.likes });

  } catch (error) {
    console.error('Error liking meme:', error);
    res.status(500).json({ error: 'Failed to like meme' });
  }
});

// 🔄 Increment share count
app.post("/api/memes/:id/share", async (req, res) => {
  try {
    const meme = await Meme.findByIdAndUpdate(
      req.params.id,
      { $inc: { shareCount: 1 } },
      { new: true }
    );
    
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    res.json({ success: true, shareCount: meme.shareCount });

  } catch (error) {
    console.error('Error updating share count:', error);
    res.status(500).json({ error: 'Failed to update share count' });
  }
});

// 🗑️ Delete a meme
app.delete("/api/memes/:id", async (req, res) => {
  try {
    const meme = await Meme.findByIdAndDelete(req.params.id);
    
    if (!meme) {
      return res.status(404).json({ error: 'Meme not found' });
    }

    res.json({ success: true, message: 'Meme deleted' });

  } catch (error) {
    console.error('Error deleting meme:', error);
    res.status(500).json({ error: 'Failed to delete meme' });
  }
});

// 📊 Get stats
app.get("/api/stats", async (req, res) => {
  try {
    const totalMemes = await Meme.countDocuments();
    const totalLikes = await Meme.aggregate([
      { $group: { _id: null, total: { $sum: "$likes" } } }
    ]);
    
    const styleStats = await Meme.aggregate([
      { $group: { _id: "$style", count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalMemes,
        totalLikes: totalLikes[0]?.total || 0,
        styleDistribution: styleStats
      }
    });

  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`);
});



//  const users = []; // In-memory user store (for demo purposes only)

// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import axios from "axios";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// dotenv.config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// // test route
// app.get("/", (req, res) => {
//   res.send("API is working 🚀");
// });



// app.post("/signup", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // check if user exists
//     const existingUser = users.find((u) => u.email === email);
//     if (existingUser) {
//       return res.status(400).json({ error: "User already exists" });
//     }

//     // hash password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     const user = { email, password: hashedPassword };
//     users.push(user);

//     res.json({ message: "Signup successful 🚀" });

//   } catch (err) {
//     res.status(500).json({ error: "Signup failed" });
//   }
// });

// // login route
// app.post("/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = users.find((u) => u.email === email);
//     if (!user) {
//       return res.status(400).json({ error: "user not found" });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(400).json({ error: "Invalid credentials" });
//     }

//     const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, {
//       expiresIn: "1d",
//     });

//     res.json({ token });

//   } catch (err) {
//     res.status(500).json({ error: "Login failed" });
//   }
// });

// // ✅ DeepSeek API

// app.post("/generate-caption", async (req, res) => {
//   try {
//     const { prompt } = req.body;

//     console.log("Request received:", prompt);

// const response = await axios.post(
//   "https://openrouter.ai/api/v1/chat/completions",
//   {
//     model: "openai/gpt-4o-mini",
//     messages: [
//       {
//         role: "user",
//         content: `Write a funny meme caption in 2 lines about ${prompt}`,
//       },
//     ],
//   },
//   {
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//   }
// );

//     console.log("AI Response:", response.data);

//     const text =
//       response.data.choices[0].message.content ||
//       "No caption generated 😅";

//     res.json({ caption: text });

//   } catch (error) {
//     console.error("ERROR:", error.response?.data || error.message);
//     res.status(500).json({ error: "AI generation failed" });
//   }
// });

// app.listen(5000, () => {
//   console.log("Server running on port 5000");
// });
