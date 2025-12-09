import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function RegisterPage() {
  const navigate = useNavigate(); 

  // สำหรับเก็บข้อมูลในฟอร์ม
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  // อัปเดตข้อมูลเมื่อพิมพ์
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ปุ่ม Submit
  const handleSubmit = async (e) => {
    e.preventDefault(); 

    // ตรวจสอบรหัสผ่านว่าตรงกันไหม
    if (formData.password !== formData.confirmPassword) {
        alert("รหัสผ่านไม่ตรงกัน กรุณาลองใหม่อีกครั้ง");
        return;
    }

    try {
        console.log("กำลังส่งข้อมูลไปที่ Server...", formData);

        
        const response = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json', 
            },
            body: JSON.stringify({
                fullname: formData.fullname,
                email: formData.email,
                password: formData.password
            }),
        });

        const data = await response.json();

        // ตรวจสอบผลลัพธ์จาก Server
        if (response.ok) {
            alert("สมัครสมาชิกเรียบร้อยแล้ว! กรุณาเข้าสู่ระบบ");
            navigate('/login'); // เด้งไปหน้า Login
        } else {
            
            alert("แจ้งเตือน: " + (data.message || "ไม่สามารถสมัครได้"));
        }

    } catch (error) {
        console.error("Error:", error);
        alert("เชื่อมต่อ Server ไม่ได้! (กรุณาเช็คว่ารัน node server.js หรือยัง)");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>สมัครสมาชิก (Register)</h2>
        
        <form onSubmit={handleSubmit}>
            <div style={styles.inputGroup}>
                <input 
                    type="text" 
                    name="fullname"
                    placeholder="ชื่อผู้ใช้งาน (Username)" 
                    style={styles.input} 
                    value={formData.fullname}
                    onChange={handleChange}
                    required
                />
            </div>
            
            <div style={styles.inputGroup}>
                <input 
                    type="email" 
                    name="email"
                    placeholder="Email" 
                    style={styles.input} 
                    value={formData.email}
                    onChange={handleChange}
                    required
                />
            </div>
            
            <div style={styles.inputGroup}>
                <input 
                    type="password" 
                    name="password"
                    placeholder="Password" 
                    style={styles.input} 
                    value={formData.password}
                    onChange={handleChange}
                    required
                />
            </div>

            <div style={styles.inputGroup}>
                <input 
                    type="password" 
                    name="confirmPassword"
                    placeholder="Confirm Password" 
                    style={styles.input} 
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                />
            </div>

            <button type="submit" style={styles.button}>ยืนยันการสมัคร</button>
        </form>
        
        <p style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
           มีบัญชีอยู่แล้ว? <Link to="/login" style={{ color: 'black', fontWeight: 'bold' }}>เข้าสู่ระบบที่นี่</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
    title: { 
      marginBottom: '20px', 
      fontSize: '24px', 
      fontWeight: 'bold' 
  },

  container: { 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center',
      padding: '50px 20px', 
      backgroundColor: '#f5f5f5', 
      minHeight: '80vh' 
  },
  card: { 
      backgroundColor: 'white', 
      padding: '40px', 
      borderRadius: '8px', 
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)', 
      width: '100%', 
      maxWidth: '400px', 
      textAlign: 'center' 
  },
  inputGroup: {
      marginBottom: '15px'
  },
  input: { 
      width: '100%', 
      padding: '12px', 
      borderRadius: '4px', 
      border: '1px solid #ddd',
      fontSize: '16px',
      boxSizing: 'border-box'
  },
  button: { 
      width: '100%', 
      padding: '12px', 
      backgroundColor: 'black', 
      color: 'white', 
      border: 'none', 
      borderRadius: '4px', 
      cursor: 'pointer', 
      fontWeight: 'bold',
      marginTop: '10px',
      fontSize: '16px'
  }
};

export default RegisterPage;