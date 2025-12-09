import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './CheckoutPage.module.css';

const OMISE_PUBLIC_KEY = 'pkey_test_65v64naoe4qpt7je0vg'; 

// หน้าชำระเงิน
function CheckoutPage({ onGlobalCountChange }) {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // ข้อมูลผู้ใช้
    const [formData, setFormData] = useState({
        fullname: '',
        phone: '',
        address: '',
    });
    // ข้อมูลบัตรเครดิต
    const [cardData, setCardData] = useState({
        number: '',
        name: '',
        expiration_month: '',
        expiration_year: '',
        security_code: ''
    });

    useEffect(() => {
        if (window.Omise) {
            window.Omise.setPublicKey(OMISE_PUBLIC_KEY);
        }

        const fetchCartData = async () => {
            // check login
            const user = localStorage.getItem('currentUser');
            if (!user) { navigate('/login'); return; }
            
            const userData = JSON.parse(user);
            
            // ดึงข้อมูล Address และ Phone จาก User มาใส่ Auto-fill
            setFormData(prev => ({ 
                ...prev, 
                fullname: userData.username || '',
                phone: userData.phone || '',       
                address: userData.address || ''    
            }));
            // ดึงข้อมูลตะกร้าสินค้า
            try {
                const res = await fetch(`http://localhost:3000/cart/${userData.id}`);
                const data = await res.json();
                
                if (data.length === 0) {
                    alert("ไม่มีสินค้าในตะกร้า");
                    navigate('/');
                }
                setCartItems(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCartData();
    }, [navigate]);
    // จัดการช่องกรอกข้อมูล ที่อยู่, ชื่อ
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // จัดการช่องเลขบัตรเครดิต
    const handleCardNumberChange = (e) => {
        let value = e.target.value.replace(/\D/g, ''); // ลบตัวอักษรที่ไม่ใช่ตัวเลข
        if (value.length > 16) value = value.slice(0, 16); // จำกัด 16 หลัก
        
        // เติม space ทุก 4 ตัว
        const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 '); 
        setCardData(prev => ({ ...prev, number: formattedValue }));
    };

    // จัดการช่องอื่นๆ ของบัตร วันหมดอายุ, CVV, ชื่อบนบัตร
    const handleCardOtherChange = (e) => {
        const { name, value } = e.target;
        setCardData(prev => ({ ...prev, [name]: value }));
    };

    // คำนวณราคารวม
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 5000 ? 0 : 100; 
    const total = subtotal + shipping;
    
    const handleSubmit = async (e) => {
        e.preventDefault();

        // เตรียมข้อมูลบัตรเครดิต
        const cardObject = {
            name: cardData.name,
            number: cardData.number.replace(/\s/g, ''), // ลบ space ออก
            expiration_month: cardData.expiration_month,
            expiration_year: cardData.expiration_year,
            security_code: cardData.security_code
        };
        // สร้าง Token กับ Omise
        window.Omise.createToken('card', cardObject, async (statusCode, response) => {
            if (statusCode === 200) {
                await processOrder(response.id); // ส่ง Token ไปทำรายการสั่งซื้อ
            } else {
                alert(`ชำระเงินไม่สำเร็จ: ${response.message}`);
            }
        });
    };
    // ดำเนินการสั่งซื้อ
    const processOrder = async (omiseToken) => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        // ส่งข้อมูลการสั่งซื้อไปยัง Server
        try {
            const response = await fetch('http://localhost:3000/orders/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    fullname: formData.fullname,
                    phone: formData.phone,
                    address: formData.address,
                    total: total,
                    paymentMethod: 'Credit Card',
                    items: cartItems,
                    omiseToken: omiseToken
                })
            });

            const result = await response.json();

            if (response.ok) {
                alert(`🎉 สั่งซื้อสำเร็จ! เลขที่คำสั่งซื้อ #${result.orderId}`);
                onGlobalCountChange(0, true);// เคลียร์ตะกร้าสินค้า
                navigate('/');
            } else {
                alert("เกิดข้อผิดพลาด: " + result.message);
            }

        } catch (error) {
            console.error("Order Error:", error);
            alert("ไม่สามารถเชื่อมต่อ Server ได้");
        }
    };
    // โหลดข้อมูล
    if (isLoading) return <div style={{textAlign:'center', marginTop:'50px'}}>Loading...</div>;
    
    return (
        <div className={styles.container}>
            <h1 className={styles.pageTitle}>Checkout</h1>
            
            <form className={styles.layout} onSubmit={handleSubmit}>
                <div className={styles.leftColumn}>
                    {/* Shipping Section */}
                    <section className={styles.section}>
                        <h3 className={styles.sectionTitle}>Shipping Address</h3>
                        <div className={styles.formGroup}>
                            <label>Full Name</label>
                            <input type="text" name="fullname" required className={styles.input} value={formData.fullname} onChange={handleInputChange} />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Phone Number</label>
                            <input type="tel" name="phone" required className={styles.input} value={formData.phone} onChange={handleInputChange} />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Address</label>
                            <textarea name="address" required rows="3" className={styles.input} value={formData.address} onChange={handleInputChange}></textarea>
                        </div>
                    </section>

                    {/* Payment Section*/}
                    <section className={styles.section}>
                        <h3 className={styles.sectionTitle}>Payment Details (Credit / Debit Card)</h3>
                        
                        <div className={styles.creditCardBox}>
                            {/* Card Number (Auto Format) */}
                            <div className={styles.formGroup}>
                                <label>Card Number</label>
                                <div className={styles.iconInput}>
                                    <input 
                                        type="text" 
                                        name="number" 
                                        placeholder="0000 0000 0000 0000" 
                                        required 
                                        className={styles.input} 
                                        value={cardData.number}
                                        onChange={handleCardNumberChange} 
                                        maxLength="19" 
                                    />
                                    <span className={styles.cardIcon}>💳</span>
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label>Name on Card</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    placeholder="YOUR NAME" 
                                    required 
                                    className={styles.input} 
                                    onChange={handleCardOtherChange} 
                                    style={{textTransform: 'uppercase'}}
                                />
                            </div>

                            <div className={styles.rowInputs}>
                                <div className={styles.formGroup}>
                                    <label>Exp. Month</label>
                                    <input 
                                        type="text" 
                                        name="expiration_month" 
                                        placeholder="MM" 
                                        required 
                                        className={styles.input} 
                                        onChange={handleCardOtherChange} 
                                        maxLength="2" 
                                        style={{textAlign: 'center'}}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Exp. Year</label>
                                    <input 
                                        type="text" 
                                        name="expiration_year" 
                                        placeholder="YYYY" 
                                        required 
                                        className={styles.input} 
                                        onChange={handleCardOtherChange} 
                                        maxLength="4" 
                                        style={{textAlign: 'center'}}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>CVV</label>
                                    <input 
                                        type="password" 
                                        name="security_code" 
                                        placeholder="123" 
                                        required 
                                        className={styles.input} 
                                        onChange={handleCardOtherChange} 
                                        maxLength="3" 
                                        style={{textAlign: 'center'}}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
                {/* ส่วนขวา */}
                <div className={styles.rightColumn}>
                    <div className={styles.summaryBox}>
                        <h3 className={styles.sectionTitle}>Order Summary</h3>
                        <div className={styles.itemList}>
                            {cartItems.map((item, idx) => (
                                <div key={idx} className={styles.itemRow}>
                                    <div className={styles.itemInfo}>
                                        <span className={styles.itemName}>{item.model_name}</span>
                                        <span className={styles.itemQty}>x{item.quantity}</span>
                                    </div>
                                    <span className={styles.itemPrice}>{(item.price * item.quantity).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                        <div className={styles.divider}></div>
                        <div className={styles.priceRow}><span>Subtotal</span><span>{subtotal.toLocaleString()} ฿</span></div>
                        <div className={styles.priceRow}><span>Shipping</span><span>{shipping === 0 ? 'Free' : shipping + ' ฿'}</span></div>
                        <div className={`${styles.priceRow} ${styles.total}`}><span>Total</span><span>{total.toLocaleString()} ฿</span></div>
                        
                        <button type="submit" className={styles.placeOrderBtn}>
                            Pay {total.toLocaleString()} ฿
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default CheckoutPage;