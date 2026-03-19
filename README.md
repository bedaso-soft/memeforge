MemeForge - Full Stack AI Meme Generator

MemeForge is a full-stack AI-powered meme generator built with React, Node.js, and MongoDB, featuring authentication, meme customization, AI caption generation, and cloud-ready architecture.

Create, edit, save, and share memes effortlessly with a modern UI and powerful backend.

 Features
 Authentication

User registration & login

Persistent authentication (via context)

Protected actions (save memes, access user features)

 Meme Generator

Upload custom images

Select from trending meme templates (Imgflip API)

Add draggable top & bottom text

Real-time preview

🧠 AI Caption Generator

Generate captions based on a topic

Multiple styles:

😂 Funny

🔥 Savage

🖤 Dark

😊 Wholesome

Fallback captions for reliability

⚙️ Customization

Font selection (Impact, Arial, etc.)

Adjustable font size

Text color & outline color

Drag-and-drop positioning

💾 Meme Management

Save memes to MongoDB

View recent memes

Reload and edit saved memes

📤 Export & Sharing

Download memes as high-quality PNG

Share memes via built-in share modal

⚡ Performance & UX

Image compression before upload

Lazy loading templates

Loading indicators & error handling

Responsive design (mobile + desktop)

🛠️ Tech Stack
Frontend

React

Tailwind CSS

html-to-image

react-draggable

react-color

browser-image-compression

Backend

Node.js

Express.js

Database

MongoDB

APIs

Imgflip API (meme templates)

Custom AI caption API