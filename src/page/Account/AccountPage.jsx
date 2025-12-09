import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './AccountPage.module.css';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';

function AccountPage({ onGlobalCountChange }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('profile'); 
  // เก็บรหัสผ่าน
  const [passData, setPassData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  
  // เก็บที่อยู่และเบอร์โทร
  const [profileData, setProfileData] = useState({ address: '', phone: '' }); 
  // เก็บสินค้าที่อยู่ใน Wishlist
  const [wishlistItems, setWishlistItems] = useState([]);

  //
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser'); // เช็ค Login
    if (!storedUser) {
        navigate('/login');
        return;
    }
    const parsedUser = JSON.parse(storedUser); 
    setUser(parsedUser);

    // โหลดข้อมูลที่อยู่และเบอร์โทร
    setProfileData({
        address: parsedUser.address || '',
        phone: parsedUser.phone || ''
    });
    // โหลด Wishlist ถ
    if (activeTab === 'wishlist') {
        fetchWishlist(parsedUser.id);
    } }, [navigate, activeTab]);
    
    // โหลด Wishlist
  const fetchWishlist = async (userId) => {
    try {
        const res = await fetch(`http://localhost:3000/wishlist/${userId}`);
        const data = await res.json();
        setWishlistItems(data);
    } catch (err) {
        console.error("Error fetching wishlist:", err);
    }
  };

  // จัดการการเปลี่ยนแปลง Wishlist
  const handleWishlistChange = (productId, isFavorite) => {
      if (!isFavorite) {
        // ลบสินค้าออกจาก Wishlist
          setWishlistItems(prevItems => prevItems.filter(item => item.id !== productId));
      }
  };
// เปลี่ยนรหัสผ่าน
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
        alert("รหัสผ่านใหม่ไม่ตรงกัน");
        return;
    }

    try {
        const res = await fetch('http://localhost:3000/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: user.id, 
                oldPassword: passData.oldPassword, 
                newPassword: passData.newPassword 
            })
        });
        const data = await res.json();
        if (res.ok) {
            alert("✅ เปลี่ยนรหัสผ่านสำเร็จ!");
            setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' });// เคลียร์ค่าในฟอร์ม
        } else {
            alert("❌ " + data.message);
        }
    } catch (err) { alert("เชื่อมต่อ Server ไม่ได้"); }
  };

  // บันทึกข้อมูลที่อยู่ และเบอร์โทร
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
        const res = await fetch('http://localhost:3000/user/update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: user.id, 
                address: profileData.address, 
                phone: profileData.phone 
            })
        });
        const data = await res.json();
        if (res.ok) {
            alert("✅ บันทึกข้อมูลสำเร็จ!");
            // อัปเดตข้อมูลใน LocalStorage เพื่อให้จำค่าล่าสุดไว้
            const updatedUser = { ...user, ...data.user };
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            setUser(updatedUser);
        }
    } catch (err) { alert("Error saving profile"); }
  };
    // ออกจากระบบ
  const handleLogout = () => {
      localStorage.removeItem('currentUser');
      navigate('/login');
      window.location.reload();
  };

  if (!user) return null;

  return (
    <div className={styles.container}>

        {/* sidebar */}
      <div className={styles.sidebar}>
        <h2 className={styles.sidebarTitle}>My Account</h2>
        <ul className={styles.menu}>
            {/* profile */}
            <li 
                className={`${styles.menuItem} ${activeTab === 'profile' ? styles.activeMenu : ''}`}
                onClick={() => setActiveTab('profile')}
            >
                Profile & Security
            </li>
            {/* wishlist */}
            <li 
                className={`${styles.menuItem} ${activeTab === 'wishlist' ? styles.activeMenu : ''}`}
                onClick={() => setActiveTab('wishlist')}
            >
                My Wishlist
            </li>
            {/* logout */}
            <li 
                className={`${styles.menuItem} ${styles.logout}`}
                onClick={handleLogout}
            >
                Sign out
            </li>
        </ul>
      </div>
        {/* content */}
      <div className={styles.content}>
        {/* --- profile --- */}
        {activeTab === 'profile' && (
            <div>
                <h3 className={styles.sectionTitle}>Profile Details</h3>
                {/* Username, Email */}
                <div className={styles.formGroup}>
                    <label className={styles.label}>Username</label>
                    <input 
                        type="text" 
                        value={user.username} 
                        className={`${styles.input} ${styles.inputDisabled}`} 
                        disabled 
                    />
                </div>
                <div className={styles.formGroup}>
                    <label className={styles.label}>Email Address</label>
                    <input 
                        type="text" 
                        value={user.email} 
                        className={`${styles.input} ${styles.inputDisabled}`} 
                        disabled 
                    />
                </div>

                {/* แก้ไขที่อยู่และเบอร์โทร */}
                <div style={{ marginTop: '40px', paddingTop: '30px', borderTop: '1px solid #eee' }}>
                    <h3 className={styles.sectionTitle}>Shipping Details</h3>
                    <form onSubmit={handleSaveProfile}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Phone Number</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                value={profileData.phone}
                                onChange={e => setProfileData({...profileData, phone: e.target.value})}
                                placeholder="0xx-xxx-xxxx"
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Address</label>
                            <textarea 
                                className={styles.input} 
                                rows="3"
                                value={profileData.address}
                                onChange={e => setProfileData({...profileData, address: e.target.value})}
                                placeholder="ที่อยู่สำหรับจัดส่ง..."
                            />
                        </div>
                        <button type="submit" className={styles.button}>Save Details</button>
                    </form>
                </div>
                
                {/* เปลี่ยนรหัสผ่าน */}
                <div className={styles.passwordSection}>
                    <h3 className={styles.sectionTitle}>Change Password</h3>
                    <form onSubmit={handleChangePassword}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Current Password</label>
                            <input 
                                type="password" 
                                className={styles.input} 
                                required 
                                value={passData.oldPassword} 
                                onChange={e => setPassData({...passData, oldPassword: e.target.value})} 
                            />
                        </div>
                        {/* ใส่รหัสใหม่ */}
                        <div className={styles.formGroup}>
                            <label className={styles.label}>New Password</label>
                            <input 
                                type="password" 
                                className={styles.input} 
                                required 
                                value={passData.newPassword} 
                                onChange={e => setPassData({...passData, newPassword: e.target.value})} 
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Confirm New Password</label>
                            <input 
                                type="password" 
                                className={styles.input} 
                                required 
                                value={passData.confirmPassword} 
                                onChange={e => setPassData({...passData, confirmPassword: e.target.value})} 
                            />
                        </div>
                        <button type="submit" className={styles.button}>Update Password</button>
                    </form>
                </div>
            </div>
        )}
        {/* --- wishlist --- */}
        {activeTab === 'wishlist' && (
            <div>
                <h3 className={styles.sectionTitle}>My Wishlist ({wishlistItems.length})</h3>
                {/* ไม่มี wishlist */}
                {wishlistItems.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>You haven't added any items to your wishlist yet.</p>
                        <button 
                            className={styles.button} 
                            style={{marginTop:'20px'}}
                            onClick={() => navigate('/')}
                        >
                            Browse Products
                        </button>
                    </div>
                ) : (
                    // วนลูปแสดงสินค้าใน Wishlist ด้วย ProductCard
                    <div className={styles.wishlistGrid}>
                        {wishlistItems.map(item => (
                            <ProductCard 
                                key={item.id}
                                id={item.id} // สำคัญ: ต้องส่ง ID
                                imageUrl={`/images/${item.image_url || item.image_file}`} 
                                brand={item.brand} 
                                model={item.model_name} 
                                price={item.price.toLocaleString()} 
                                condition={item.condition_status}
                                onGlobalCountChange={onGlobalCountChange}
                                isInitialFavorite={true} // ในหน้านี้สินค้าทุกชิ้นคือ Wishlist ดังนั้นหัวใจแดงเสมอ
                                onWishlistChange={handleWishlistChange} // 💥 ส่งฟังก์ชันลบไป
                            />
                        ))}
                    </div>
                )}
            </div>
        )}

      </div>
    </div>
  );
}

export default AccountPage;