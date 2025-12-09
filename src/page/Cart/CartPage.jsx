import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './CartPage.module.css';

function CartPage({ onGlobalCountChange }) {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // ดึงข้อมูลตะกร้า
    const fetchCart = async () => {
        const user = localStorage.getItem('currentUser');
        if (!user) {
            navigate('/login');
            return;
        }
        const userData = JSON.parse(user);

        try {
            const res = await fetch(`http://localhost:3000/cart/${userData.id}`);
            const data = await res.json();
            setCartItems(data);
            
            // นับจำนวนสินค้าทั้งหมดเพื่ออัปเดต Navbar
            const totalCount = data.reduce((sum, item) => sum + item.quantity, 0);
            onGlobalCountChange(totalCount, true); // ส่ง true เพื่อบอกว่าเป็นการ set ค่าใหม่ ไม่ใช่การบวกเพิ่ม
        } catch (err) {
            console.error("Error fetching cart:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // อัปเดตจำนวนสินค้า
    const updateQuantity = async (cartId, newQuantity) => {
        if (newQuantity < 1) return;
        try {
            await fetch('http://localhost:3000/cart/update', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cartId, quantity: newQuantity })
            });
            fetchCart(); 
        } catch (err) { console.error(err); }
    };

    // ลบสินค้า
    const removeItem = async (cartId) => {
        if (!confirm("ต้องการลบสินค้านี้ออกจากตะกร้า?")) return;
        try {
            await fetch(`http://localhost:3000/cart/remove/${cartId}`, { method: 'DELETE' });
            fetchCart();
        } catch (err) { console.error(err); }
    };

    // คำนวณราคารวม
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 5000 ? 0 : 100; // ส่งฟรีถ้าเกิน 5000
    const total = subtotal + shipping;

    if (isLoading) return <div style={{textAlign:'center', marginTop:'50px'}}>Loading...</div>;

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Shopping Cart</h1>

            {cartItems.length === 0 ? (
                <div className={styles.emptyCart}>
                    <p>ไม่มีสินค้าในตะกร้า</p>
                    <button className={styles.checkoutBtn} style={{width:'auto', padding:'10px 30px'}} onClick={() => navigate('/')}>
                        ไปเลือกซื้อสินค้า
                    </button>
                </div>
            ) : (
                <div className={styles.cartLayout}>
                    {/* รายการสินค้า */}
                    <div className={styles.cartItems}>
                        {cartItems.map(item => (
                            <div key={item.cart_id} className={styles.itemCard}>
                                <div className={styles.imageContainer}>
                                    <img src={`/images/${item.image_url || item.image_file}`} alt={item.model_name} className={styles.productImage} />
                                </div>
                                <div className={styles.itemDetails}>
                                    <div className={styles.brand}>{item.brand}</div>
                                    <div className={styles.model}>{item.model_name}</div>
                                    
                                    {/* แสดงไซส์ */}
                                    {item.size && (
                                        <div style={{fontSize: '13px', color: '#666', marginBottom: '5px'}}>
                                            Size: <span style={{fontWeight: 'bold', color: 'black'}}>{item.size}</span>
                                        </div>
                                    )}

                                    <div className={styles.price}>{item.price.toLocaleString()} THB</div>
                                </div>
                                
                                <div className={styles.quantityControl}>
                                    <button className={styles.qtyBtn} onClick={() => updateQuantity(item.cart_id, item.quantity - 1)}>-</button>
                                    <div className={styles.qtyValue}>{item.quantity}</div>
                                    <button className={styles.qtyBtn} onClick={() => updateQuantity(item.cart_id, item.quantity + 1)}>+</button>
                                </div>

                                <div className={styles.totalItemPrice}>
                                    {(item.price * item.quantity).toLocaleString()}
                                </div>

                                <button className={styles.removeBtn} onClick={() => removeItem(item.cart_id)}>
                                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="3 6 5 6 21 6"></polyline>
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* สรุปยอดเงิน */}
                    <div className={styles.summary}>
                        <h3 className={styles.summaryTitle}>สรุปรายการสั่งซื้อ</h3>
                        <div className={styles.summaryRow}>
                            <span>ยอดรวมสินค้า</span>
                            <span>{subtotal.toLocaleString()} THB</span>
                        </div>
                        <div className={styles.summaryRow}>
                            <span>ค่าจัดส่ง</span>
                            <span>{shipping === 0 ? 'Free' : `${shipping} THB`}</span>
                        </div>
                        <div className={styles.totalRow}>
                            <span>ยอดรวมสุทธิ</span>
                            <span>{total.toLocaleString()} THB</span>
                        </div>
                        <button className={styles.checkoutBtn} onClick={() => navigate('/checkout')}>ดำเนินการชำระเงิน</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CartPage;