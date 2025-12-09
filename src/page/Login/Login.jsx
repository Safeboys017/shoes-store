import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });

  // อัปเดตข้อมูลใน Input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ส่งข้อมูลล็อกอิน
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        console.log("Attempting login...");
        // ส่งข้อมูลไปเช็คที่ Server
        const response = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const data = await response.json();

        if (response.ok) {
            // ล็อกอินสำเร็จ บันทึกข้อมูลลงเครื่อง
            alert("ยินดีต้อนรับ " + data.user.username);
            localStorage.setItem('currentUser', JSON.stringify(data.user));
            
            // กลับไปหน้าแรกและรีเฟรช
            navigate('/');
            window.location.reload();
        } else {
           
            alert("แจ้งเตือน: " + data.message);
        }
    } catch (error) { 
        console.error("Login Error:", error);
        alert("เชื่อมต่อ Server ไม่ได้"); 
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>เข้าสู่ระบบ (Login)</h2>
        
        <form onSubmit={handleSubmit}>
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
          
          {/* ลิงก์ลืมรหัสผ่าน */}
          <div style={{textAlign: 'right', marginBottom: '10px'}}>
             <Link to="/forgot-password" style={{fontSize: '12px', color: 'gray', textDecoration: 'none'}}>
                ลืมรหัสผ่าน?
             </Link>
          </div>

          <button type="submit" style={styles.button}>Login</button>
        </form>

        <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #eee' }} />

        <p>ยังไม่มีบัญชีสมาชิก?</p>
        <Link to="/register">
           <button style={styles.secondaryButton}>สมัครสมาชิก (Register)</button>
        </Link>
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
      padding: '50px 20px', 
      backgroundColor: '#f5f5f5', 
      minHeight: '60vh' 
  },
  card: { 
      backgroundColor: 'white', 
      padding: '40px', 
      borderRadius: '8px', 
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)', 
      width: '100%', 
      maxWidth: '400px', 
      textAlign: 'center' 
  },
  inputGroup: { 
      marginBottom: '10px', 
      textAlign: 'left' 
  },
  input: { 
      width: '100%', 
      padding: '10px', 
      marginTop: '5px', 
      borderRadius: '4px', 
      border: '1px solid #ddd', 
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
      fontWeight: 'bold' 
  },
  secondaryButton: { 
      width: '100%', 
      padding: '12px', 
      backgroundColor: 'white', 
      color: 'black', 
      border: '1px solid black', 
      borderRadius: '4px', 
      cursor: 'pointer', 
      marginTop: '10px' 
  }
};

export default LoginPage;