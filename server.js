const express = require("express");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const db = require('./config/db');

// --- Middleware ---
app.use(express.static("public"));
app.set("views", "./views");
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// --- Routes ---
app.get("/", (req, res) => {
  res.render("index", {
    title: "หน้าแรก - เว็บแอปพลิเคชันของฉัน",
    username: "นักศึกษา ปวส.3",
  });
});

app.get("/about", (req, res) => {
  res.render("about", {
    title: "เกี่ยวกับเรา",
    username: "นักศึกษา ปวส.3",
  });
});

app.get("/contact", (req, res) => {
  res.render("contact", {
    title: "ติดต่อเรา",
    username: "นักศึกษา ปวส.3",
  });
});

// --- Login System ---
app.get("/login", (req, res) => {
  res.render("login", {
    title: "เข้าสู่ระบบ",
    message: null,
    messageType: null,
  });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render("login", {
      title: "ข้อผิดพลาด",
      message: "กรุณากรอกข้อมูลให้ครบถ้วน",
      messageType: "danger",
    });
  }
  if (password.length < 6) {
    return res.render("login", {
      title: "ข้อผิดพลาด",
      message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัว",
      messageType: "warning",
    });
  }
  
  if (username === "admin" && password === "admin123") {
    return res.render("login", {
      title: "เข้าสู่ระบบสำเร็จ",
      message: `ยินดีต้อนรับ ${username}!`,
      messageType: "success",
    });
  } else {
    return res.render("login", {
      title: "ข้อผิดพลาด",
      message: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง",
      messageType: "danger",
    });
  }
});

// --- Register System ---
app.get("/register", (req, res) => {
  res.render("register", {
    title: "ลงทะเบียน",
    message: null,
    messageType: null,
  });
});

app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.render("register", {
      title: "ลงทะเบียน",
      message: "กรุณากรอกข้อมูลให้ครบถ้วน",
      messageType: "danger",
    });
  }

  if (password.length < 6) {
    return res.render("register", {
      title: "ลงทะเบียน",
      message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัว",
      messageType: "warning",
    });
  }

  try {
    const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    const values = [username, email, password];
    await db.query(sql, values);

    res.render("register", {
      title: "ลงทะเบียนสำเร็จ",
      message: `ลงทะเบียนสำเร็จแล้ว ยินดีต้อนรับ ${username}!`,
      messageType: "success",
    });
    
  } catch (error) {
    console.error('Error occurred while registering user:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.render('register', {
        title: 'ลงทะเบียน',
        message: 'ชื่อผู้ใช้งานหรืออีเมลนี้ถูกใช้งานแล้ว',
        messageType: 'warning'
      });
    }
    res.status(500).send('เกิดข้อผิดพลาดในการลงทะเบียนผู้ใช้งาน');
  }
});

// --- Database Data Routes ---
app.get('/users', async (req, res) => {
  try {
    // ดึงข้อมูลผู้ใช้และเรียงลำดับจาก ID ล่าสุดไปเก่าสุด
    const sql = 'SELECT id, username, email, created_at FROM users ORDER BY id DESC';
    const [rows] = await db.query(sql);
    
    res.render('users', {
      title: 'รายชื่อผู้ใช้งานในระบบ',
      users_data: rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้งาน');
  }
});

app.get("/datastore", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT `product-id`, `product-name`, price, description FROM datastore"
    );

    res.render("product", {
      title: "รายชื่อสินค้าในระบบ",
      datastore_data: rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("เกิดข้อผิดพลาดในการดึงข้อมูลสินค้า");
  }
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running strongly on http://localhost:${PORT}`);
});