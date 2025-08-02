const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session'); 
const User = require('./models/user');
const taskRoutes = require('./routes/taskRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const authRoutes = require('./routes/authRoutes'); 

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const port = 3000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: 'my-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } 
}));

app.use((req, res, next) => {
  const protectedFiles = ['/manager.html', '/employee.html'];

  if (protectedFiles.includes(req.path)) {
    if (!req.session.user) {
      return res.redirect('/login.html');
    }

    if (req.path === '/manager.html' && req.session.user.role !== 'manager') {
      return res.status(403).send('❌ Access denied: Manager only');
    }
    if (req.path === '/employee.html' && req.session.user.role !== 'employee') {
      return res.status(403).send('❌ Access denied: Employee only');
    }
  }

  next();
});

app.use(express.static(path.join(__dirname, '..')));

app.use('/api/tasks', taskRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/auth', authRoutes); 

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'login.html'));
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, password });

    if (!user) {
      return res.send("❌ Invalid email or password.");
    }

    req.session.user = {
      id: user._id,
      role: user.role,
      email: user.email
    };

    if (user.role === 'manager') {
      return res.redirect('/manager.html');
    } else if (user.role === 'employee') {
      return res.redirect('/employee.html');
    } else {
      return res.send("❌ User role not recognized.");
    }
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).send("❌ Server error.");
  }
});

app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
