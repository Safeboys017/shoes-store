import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcrypt';
import nodemailer from 'nodemailer'; 
import dotenv from "dotenv";
import omise from "omise";

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // อนุญาตให้ทุกเว็บ ทุกโดเมน ยิงเข้ามาขอข้อมูลได้  
app.use(express.json());   
app.use('/images', express.static('public/images'));

//  Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',      
    database: 'Shoes_shop' 
});

db.connect(err => {
    if (err) console.error('❌ DB Connect Error:', err.message);
    else console.log('✅ Connected to MySQL successfully.');
});

// Email Config 
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'pevarit@gmail.com', 
        pass: 'rxhn xinb eohu gwgm'    
    }
});

// Omise Config 
dotenv.config();
const omiseClient = omise({
    secretKey: process.env.OMISE_SECRET_KEY,
});



// API Register 
app.post('/register', async (req, res) => {
    const { fullname, email, password } = req.body;
    if (!fullname || !email || !password) { // ตรวจสอบข้อมูล
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });
    }

    try {
        // เช็คอีเมลซ้ำ
        db.query("SELECT email FROM users WHERE email = ?", [email], async (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            if (results.length > 0) return res.status(400).json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' });

            // เข้ารหัสรหัสผ่าน
            const hashedPassword = await bcrypt.hash(password, 10);
            
            // บันทึกข้อมูล
            const sql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
            db.query(sql, [fullname, email, hashedPassword], (err, result) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'สมัครสมาชิกสำเร็จ!' });
            });
        });
    } catch (error) { 
        res.status(500).json({ message: 'Server Error' }); 
    }
});


// API Login (เข้าสู่ระบบ)

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    // ค้นหา user จากอีเมล
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: 'ไม่พบอีเมลนี้ในระบบ' });

        const user = results[0];
        // เปรียบเทียบรหัสผ่าน
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้อง' });

        // ส่งข้อมูลผู้ใช้กลับ
        res.json({
            message: 'เข้าสู่ระบบสำเร็จ',
            user: { id: user.id, username: user.username, email: user.email, address: user.address, phone: user.phone}
        });
    });
});


// API Forgot Password (ขอ OTP)
app.post('/forgot-password', (req, res) => {
    const { email } = req.body;
    // เช็คว่ามีอีเมลนี้ไหม
    db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'ไม่พบอีเมลนี้ในระบบ' });

        // สร้าง OTP 6 หลัก และเวลาหมดอายุ 15 นาที
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 15 * 60 * 1000); 

        // บันทึก OTP ลงDBของผู้ใช้
        const updateSql = "UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?";
        db.query(updateSql, [otp, expires, email], async (err) => {
            if (err) return res.status(500).json({ error: err.message });
            // email config
            const mailOptions = {
                from: 'Shoe Shop Support',
                to: email,
                subject: 'รหัส OTP กู้คืนรหัสผ่าน',
                text: `รหัส OTP ของคุณคือ: ${otp} (มีอายุ 15 นาที)`
            };

            try {
                await transporter.sendMail(mailOptions);
                res.json({ message: 'ส่ง OTP สำเร็จ' });
            } catch (mailError) {
                res.status(500).json({ message: 'ส่งอีเมลไม่สำเร็จ' });
            }
        });
    });
});


// API Reset Password
app.post('/reset-password-otp', async (req, res) => {
    const { email, otp, newPassword } = req.body;

    // ตรวจสอบ OTP
    const sql = "SELECT * FROM users WHERE email = ? AND reset_token = ? AND reset_token_expires > NOW()";
    
    db.query(sql, [email, otp], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(400).json({ message: 'OTP ไม่ถูกต้องหรือหมดอายุ' });

        // เปลี่ยนรหัสผ่านใหม่
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // อัปเดตรหัสผ่านและลบ OTP
        const updateSql = "UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE email = ?";
        
        db.query(updateSql, [hashedPassword, email], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'เปลี่ยนรหัสผ่านสำเร็จ!' });
        });
    });
});


// API Change Password (ในหน้า Account)
app.post('/change-password', async (req, res) => {
    const { userId, oldPassword, newPassword } = req.body;
    // ดึงข้อมูลผู้ใช้
    db.query("SELECT * FROM users WHERE id = ?", [userId], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = results[0];
        
        // เช็ครหัสผ่านเดิม
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: 'รหัสผ่านเดิมไม่ถูกต้อง' });

        // ตั้งรหัสผ่านใหม่
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'เปลี่ยนรหัสผ่านสำเร็จ!' });
        });
    });
});


// API Update User Profile 
app.put('/user/update', (req, res) => {
    const { userId, address, phone } = req.body;
    // อัปเดตข้อมูลผู้ใช้
    const sql = "UPDATE users SET address = ?, phone = ? WHERE id = ?";
    db.query(sql, [address, phone, userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // ส่งข้อมูลใหม่กลับไป
        res.json({ 
            message: 'บันทึกข้อมูลสำเร็จ', 
            user: { address, phone } 
        });
    });
});


// API Search Shoes (ค้นหาสินค้า) 
app.get('/api/shoes/search', (req, res) => {
    const { q } = req.query; // รับคำค้นหาจาก URL parameter
    
    if (!q) return res.json([]); 

    const searchTerm = `%${q}%`; 
    // ค้นหาจากชื่อรุ่น หรือ แบรนด์
    const sql = "SELECT * FROM shoes_stock WHERE model_name LIKE ? OR brand LIKE ?";
    
    db.query(sql, [searchTerm, searchTerm], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});


// API Get Single Shoe (ดึงสินค้าทีละชิ้นตาม ID)
app.get('/api/shoes/:id', (req, res) => {
    const { id } = req.params; // รับ ID จาก URL parameter
    db.query("SELECT * FROM shoes_stock WHERE id = ?", [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Product not found' });
        res.json(results[0]); // ส่งกลับไป
    });
});


// API Toggle Wishlist 
app.post('/wishlist/toggle', (req, res) => {
    const { userId, productId } = req.body;

    // เช็คว่ามีใน Wishlist หรือยัง
    const checkSql = "SELECT * FROM wishlist WHERE user_id = ? AND product_id = ?";
    db.query(checkSql, [userId, productId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            // ถ้ามีแล้ว ลบออก
            db.query("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?", [userId, productId], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Removed', isFavorite: false });
            });
        } else {
            // ถ้ายังไม่มี เพิ่มเข้าไป
            db.query("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)", [userId, productId], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Added', isFavorite: true });
            });
        }
    });
});


// API Get Wishlist ดึงรายการที่ชอบทั้งหมดของ User
app.get('/wishlist/:userId', (req, res) => {
    const { userId } = req.params;
    const sql = `
        SELECT shoes_stock.* FROM wishlist 
        JOIN shoes_stock ON wishlist.product_id = shoes_stock.id 
        WHERE wishlist.user_id = ?
    `;
    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// API Cart 
app.post('/cart/add', (req, res) => { // เพิ่มสินค้าลงตะกร้า
    const { userId, productId, quantity = 1, size } = req.body; 

    // เช็คว่ามีสินค้านี้ + ไซส์นี้ ในตะกร้าหรือยัง
    const checkSql = "SELECT * FROM cart WHERE user_id = ? AND product_id = ? AND size = ?";
    
    db.query(checkSql, [userId, productId, size], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        if (results.length > 0) {
            // ถ้ามีสินค้านี้และไซส์นี้อยู่แล้ว บวกจำนวนเพิ่ม
            const newQty = results[0].quantity + quantity;
            db.query("UPDATE cart SET quantity = ? WHERE id = ?", [newQty, results[0].id], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Quantity updated' });
            });
        } else {
            // ถ้ายังไม่มี เพิ่มใหม่
            db.query("INSERT INTO cart (user_id, product_id, quantity, size) VALUES (?, ?, ?, ?)", 
            [userId, productId, quantity, size], (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Added to cart' });
            });
        }
    });
});

// ดึงสินค้าในตะกร้า    
app.get('/cart/:userId', (req, res) => {
    const { userId } = req.params;
    const sql = `SELECT cart.id as cart_id, cart.quantity, cart.size, shoes_stock.* FROM cart 
                 JOIN shoes_stock ON cart.product_id = shoes_stock.id 
                 WHERE cart.user_id = ?`;
    db.query(sql, [userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// อัปเดตจำนวน
app.put('/cart/update', (req, res) => {
    const { cartId, quantity } = req.body;
    if (quantity <= 0) { // ถ้าจำนวนเป็น 0 หรือต่ำกว่า ให้ลบสินค้าออก
        return db.query("DELETE FROM cart WHERE id = ?", [cartId], (err) => {
            res.json({ message: 'Item removed' });
        });
    }
    // อัปเดตจำนวนสินค้า
    db.query("UPDATE cart SET quantity = ? WHERE id = ?", [quantity, cartId], (err) => {
        res.json({ message: 'Quantity updated' });
    });
});

// ลบสินค้า
app.delete('/cart/remove/:cartId', (req, res) => {
    const { cartId } = req.params;
    db.query("DELETE FROM cart WHERE id = ?", [cartId], (err) => {
        res.json({ message: 'Item removed' });
    });
});


// API Get All Shoes 
app.get('/api/shoes', (req, res) => {
    db.query("SELECT * FROM shoes_stock", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});


// API Create Order 
app.post('/orders/create', async (req, res) => { 
    const { userId, fullname, address, phone, total, paymentMethod, items, omiseToken } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: 'ตะกร้าสินค้าว่างเปล่า' });
    }

    // ตรวจสอบการจ่ายเงิน 
    if (paymentMethod === 'Credit Card') {
        if (!omiseToken) {
            return res.status(400).json({ message: 'ไม่พบ Token บัตรเครดิต' });
        }

        try {
            // เรียกใช้ Omise API เพื่อตัดเงินบัตรเครดิต
            const charge = await omiseClient.charges.create({
                amount: total * 100, 
                currency: 'thb',
                card: omiseToken
            });

            // เช็คสถานะการตัดเงิน
            if (charge.status !== 'successful') {
                return res.status(400).json({ 
                    message: `การชำระเงินล้มเหลว: ${charge.failure_message}` 
                });
            }
            
            // ถ้าสำเร็จ จะทำงานต่อด้านล่างเพื่อบันทึก Order
            console.log('Charge Successful:', charge.id);

        } catch (err) {
            console.error('Omise Charge Error:', err);
            return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการชำระเงินกับ Omise' });
        }
    }

    // บันทึก Order ลง Database
    const orderSql = "INSERT INTO orders (user_id, fullname, address, phone, total_price, payment_method) VALUES (?, ?, ?, ?, ?, ?)";
    
    db.query(orderSql, [userId, fullname, address, phone, total, paymentMethod], (err, result) => {
        if (err) {
            console.error("Insert Order Error:", err);
            return res.status(500).json({ error: err.message });
        }
        
        const orderId = result.insertId; // ได้เลข Order ID ที่เพิ่งสร้างมา

        // บันทึกลง order_items 
        const orderItemsData = items.map(item => [
            orderId, 
            item.id, 
            item.quantity, 
            item.price,
            item.size
        ]);

        const itemsSql = "INSERT INTO order_items (order_id, product_id, quantity, price, size) VALUES ?";

        // บันทึกสินค้าลง order_items
        db.query(itemsSql, [orderItemsData], (err) => {
            if (err) {
                console.error("Insert Items Error:", err);
                return res.status(500).json({ error: err.message });
            }

            // ล้างตะกร้า
            db.query("DELETE FROM cart WHERE user_id = ?", [userId], (err) => {
                if (err) console.error("Clear Cart Error:", err);
                res.json({ message: 'สั่งซื้อสำเร็จ', orderId: orderId });
            });
        });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});