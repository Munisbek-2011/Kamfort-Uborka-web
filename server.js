// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const upload = multer({ dest: 'users/avatars/' });

// Parse URL-encoded bodies (for text fields)
app.use(express.urlencoded({ extended: true }));
// Serve static files from project root and users folder
app.use(express.static(__dirname));
app.use('/users', express.static(path.join(__dirname, 'users')));

// Ensure directories exist
fs.mkdirSync('users', { recursive: true });
fs.mkdirSync('users/avatars', { recursive: true });

// Registration handler
app.post('/register', upload.single('avatar'), (req, res) => {
  const { username, email, password, age, gender, address } = req.body || {};

  if (!username || !email || !password || !age || !gender || !address) {
    return res.send("❌ Iltimos, barcha maydonlarni to'ldiring!");
  }

  const avatar = req.file
    ? `/users/avatars/${req.file.filename}`
    : '/Images/default-avatar.png';

  // Build profile HTML
  const profileHtml = `
<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <title>${username} - Profil</title>
  <link rel="icon" href="${avatar}" />
  <style>
    body { font-family: Arial, sans-serif; background: linear-gradient(135deg,#74ebd5,#ACB6E5); text-align:center; margin:0; padding:0; }
    .profile { margin:50px auto; background:white; padding:30px; border-radius:20px; width:450px; box-shadow:0 5px 20px rgba(0,0,0,0.2); animation:fadeIn 1s ease-in-out; }
    @keyframes fadeIn { from { opacity:0; transform:translateY(50px);} to { opacity:1; transform:translateY(0);} }
    .avatar { width:120px; height:120px; border-radius:50%; object-fit:cover; margin-bottom:20px; border:4px solid #74ebd5; }
    h1 { color:#0b3954; margin-bottom:10px; }
    p { font-size:16px; color:#333; margin:5px 0; }
    a { text-decoration:none; color:#0b3954; font-weight:bold; display:inline-block; margin-top:20px; }
    a:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <div class="profile">
    <img src="${avatar}" alt="Avatar" class="avatar" />
    <h1>Foydalanuvchi: ${username}</h1>
    <p><b>Email:</b> ${email}</p>
    <p><b>Yosh:</b> ${age}</p>
    <p><b>Jinsi:</b> ${gender}</p>
    <p><b>Manzil:</b> ${address}</p>
    <br><a href="/users.html">⬅ Barcha foydalanuvchilar</a>
  </div>
</body>
</html>`;

  // Save the profile
  const userFilePath = path.join(__dirname, 'users', `${username}.html`);
  fs.writeFileSync(userFilePath, profileHtml);

  // Update user list
  const listPath = path.join(__dirname, 'users', 'list.json');
  let users = [];
  if (fs.existsSync(listPath)) {
    users = JSON.parse(fs.readFileSync(listPath));
  }
  if (!users.includes(username)) {
    users.push(username);
    fs.writeFileSync(listPath, JSON.stringify(users));
  }

  // Redirect to new profile
  res.redirect(`/users/${username}.html`);
});

// Users list page
app.get('/users.html', (req, res) => {
  const listPath = path.join(__dirname, 'users', 'list.json');
  let users = [];
  if (fs.existsSync(listPath)) {
    users = JSON.parse(fs.readFileSync(listPath));
  }

  const userLinks = users
    .map(u => `<li><a href="/users/${u}.html">${u}</a></li>`)
    .join('') || '<li>Hali foydalanuvchi yo‘q</li>';

  res.send(`
<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <title>Foydalanuvchilar</title>
  <style>
    body { font-family:Arial; background:#f0f0f0; text-align:center; margin:40px; }
    h1 { color:#0b3954; }
    ul { list-style:none; padding:0; max-width:300px; margin:20px auto; text-align:left; }
    li { margin:10px 0; }
    a { color:#0b3954; font-weight:bold; text-decoration:none; font-size:18px; }
    a:hover { text-decoration:underline; }
    a.add-new { display:inline-block; margin-top:30px; font-size:16px; color:white; background:#0b3954; padding:10px 20px; border-radius:8px; text-decoration:none; transition:background 0.3s; }
    a.add-new:hover { background:#1a5276; }
  </style>
</head>
<body>
  <h1>Barcha Foydalanuvchilar</h1>
  <ul>${userLinks}</ul>
  <a href="/registration.html" class="add-new">➕ Yangi foydalanuvchi qo‘shish</a>
</body>
</html>`);
});

// Start server on port 8080
const PORT = 8080;
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));





