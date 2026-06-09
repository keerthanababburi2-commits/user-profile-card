const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// POST endpoint to process profile card data
app.post('/api/profile', (req, res) => {
  const { name, title, bio, imageUrl, location, skills, twitter, github, website, theme } = req.body;

  // Validation
  if (!name || name.trim() === '') {
    return res.status(400).json({ success: false, error: 'Name is required.' });
  }

  // Process & format the profile data
  const processedProfile = {
    id: `profile_${Date.now()}`,
    name: name.trim(),
    title: title ? title.trim() : 'No title provided',
    bio: bio ? bio.trim() : 'No bio provided.',
    imageUrl: imageUrl && imageUrl.trim() !== '' ? imageUrl.trim() : null,
    location: location ? location.trim() : null,
    skills: skills
      ? skills
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0)
          .slice(0, 8)
      : [],
    socials: {
      twitter: twitter ? twitter.trim().replace(/^@/, '') : null,
      github: github ? github.trim() : null,
      website: website ? website.trim() : null,
    },
    theme: theme || 'cosmic',
    initials: name
      .trim()
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2),
    generatedAt: new Date().toISOString(),
  };

  // Simulate slight processing delay (real-world feel)
  setTimeout(() => {
    res.status(200).json({ success: true, profile: processedProfile });
  }, 600);
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 User Profile Card Generator running!`);
  console.log(`   ➜  Local: http://localhost:${PORT}\n`);
});
