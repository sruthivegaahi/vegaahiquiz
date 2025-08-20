require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const xlsx = require('xlsx');
const bcrypt = require('bcrypt'); 

const User = require('./models/User'); 

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://192.168.0.5:5173',
    'http://124.123.120.85'
  ],
  credentials: true
}));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

app.use('/uploads', express.static('uploads'));
const uploadDirs = [
  path.join(__dirname, 'uploads/thumbnails'),
  path.join(__dirname, 'uploads/videos'),
];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
  
});

const upload = multer({ storage: multer.memoryStorage() });


// Helper function to capitalize first letter
function capitalizeFirstLetter(str) {
  if (!str) return '';
  const lower = str.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

app.post('/upload-users-excel', upload.single("file"), async (req, res) => {
  try {
    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(sheet);

    const savedEmails = [];

    for (const user of data) {
      if (!user.email || !user.password || !user.name || !user.collegeName || !user.branch || !user.gender) continue;

      // Convert to lowercase before checking/saving
      const emailLower = user.email.toLowerCase();
      const branchLower = user.branch.toLowerCase();
      const collegeLower = user.collegeName.toLowerCase();
      const roleLower = user.role && ['student', 'admin'].includes(user.role.toLowerCase())
        ? user.role.toLowerCase()
        : 'student';

      const exists = await User.findOne({ email: emailLower });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(String(user.password), 10);

        const newUser = new User({
          name: user.name,        // Name can remain as is
          email: emailLower,
          password: hashedPassword,
          role: roleLower,
          collegeName: collegeLower,
          branch: branchLower,
          gender: capitalizeFirstLetter(user.gender) // Capitalized to match enum
        });

        await newUser.save();
        savedEmails.push(emailLower);
      }
    }

    res.json({ message: "Upload successful", users: savedEmails });
  } catch (error) {
    console.error("Upload error:", error.message);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
});


const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const courseRoutes = require('./routes/course');
const quizRoutes = require('./routes/quiz');
const followRoutes = require('./routes/follow');
const notificationRoutes = require('./routes/notification');
const adminRoutes = require('./routes/admin');
const enrollmentsRoutes = require('./routes/enrollments');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use('/api/quizzes', quizRoutes);

app.use('/api/admin', adminRoutes);


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});


app.use(express.static(path.resolve(__dirname, '../frontend/dist')));

app.get('/*', (req, res) => {
  res.sendFile(path.resolve(__dirname, '../frontend/dist/index.html'));
});

const PORT = 8100;
const HOST = '0.0.0.0';  


app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});

