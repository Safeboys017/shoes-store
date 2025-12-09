import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function ForgotPassword() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); 
    const [email, setEmail] = useState('');
    
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // ขอ OTP ---
    const handleRequestOTP = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            // ยิงไปที่ API /forgot-password เพื่อขอ OTP
            const response = await fetch('http://localhost:3000/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json();
            
            if (response.ok) {
                alert("ส่งรหัส OTP ไปที่อีเมล " + email + " แล้ว! (กรุณาเช็คใน Inbox หรือ Junk)");
                setStep(2); // ไปหน้ากรอก OTP
            } else {
                alert(data.message || "ไม่สามารถส่ง OTP ได้");
            }
        } catch (error) { 
            console.error("Request OTP Error:", error);
            alert("เชื่อมต่อ Server ไม่ได้"); 
        } finally {
            setIsLoading(false);
        }
    };

    // เปลี่ยนรหัสผ่าน
    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            alert("รหัสผ่านใหม่ไม่ตรงกัน");
            return;
        }

        try {
            // ยิงไปที่ API /reset-password-otp เพื่อเปลี่ยนรหัส
            const response = await fetch('http://localhost:3000/reset-password-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp, newPassword })
            });
            
            const data = await response.json();
            
            if (response.ok) { 
                alert("เปลี่ยนรหัสผ่านสำเร็จ! กรุณาเข้าสู่ระบบด้วยรหัสใหม่");
                navigate('/login');
            } else {
                alert(data.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
            }
        } catch (error) { 
            console.error("Reset Password Error:", error);
            alert("เชื่อมต่อ Server ไม่ได้"); 
        }
    };

    return ( 
        <div style={styles.container}>
            <div style={styles.card}>
                <h2>กู้คืนรหัสผ่าน</h2>
                
                {step === 1 ? (
                    <form onSubmit={handleRequestOTP}>
                        <p style={{marginBottom:'15px', color:'#666'}}>
                            กรุณากรอกอีเมลที่ใช้สมัครสมาชิก <br/>ระบบจะส่งรหัส OTP ไปให้ทางอีเมล
                        </p>
                        <input 
                            type="email" placeholder="example@mail.com" style={styles.input} required 
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                        />
                        <button type="submit" style={styles.button} disabled={isLoading}>
                            {isLoading ? 'กำลังส่ง...' : 'ส่งรหัส OTP'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>
                        <p style={{marginBottom:'15px', color:'green'}}>
                            กรุณาเช็คอีเมลและนำรหัส OTP 6 หลักมากรอก
                        </p>
                        <div style={{textAlign:'left'}}>
                            <label style={{fontSize:'12px', fontWeight:'bold'}}>อีเมล:</label>
                            <input type="text" value={email} disabled style={{...styles.input, backgroundColor:'#eee', color:'#555'}} />
                            
                            <label style={{fontSize:'12px', fontWeight:'bold'}}>รหัส OTP:</label>
                            <input 
                                type="text" placeholder="XXXXXX" style={styles.input} required 
                                maxLength="6"
                                onChange={(e) => setOtp(e.target.value)}
                            />

                            <label style={{fontSize:'12px', fontWeight:'bold'}}>รหัสผ่านใหม่:</label>
                            <input 
                                type="password" placeholder="New Password" style={styles.input} required 
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <input 
                                type="password" placeholder="Confirm Password" style={styles.input} required 
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                        <button type="submit" style={styles.button}>ยืนยันเปลี่ยนรหัสผ่าน</button>
                    </form>
                )}

                <div style={{marginTop: '20px'}}>
                    <Link to="/login" style={{color: '#333', fontSize:'14px'}}>ยกเลิก</Link>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', justifyContent: 'center', padding: '50px 20px', backgroundColor: '#f5f5f5', minHeight: '60vh' },
    card: { backgroundColor: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px', textAlign: 'center' },
    input: { width: '100%', padding: '12px', margin: '5px 0 15px', borderRadius: '4px', border: '1px solid #ddd', boxSizing: 'border-box' },
    button: { width: '100%', padding: '12px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }
};

export default ForgotPassword;