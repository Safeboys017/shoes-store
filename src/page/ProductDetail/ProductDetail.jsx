import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './ProductDetail.module.css';

function ProductDetail({ onGlobalCountChange }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    // เก็บไซส์ที่เลือก
    const [selectedSize, setSelectedSize] = useState(null);
    // ดึงข้อมูลสินค้า
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`http://localhost:3000/api/shoes/${id}`);
                if (!response.ok) throw new Error("Product not found");
                const data = await response.json();
                setProduct(data);
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProduct();
    }, [id]);
// เพิ่มสินค้าลงตะกร้า
    const handleAddToCart = async () => {
        const user = localStorage.getItem('currentUser');
        if (!user) {
            alert("กรุณาเข้าสู่ระบบก่อนเลือกซื้อสินค้า");
            navigate('/login');
            return;
        }

        // เช็คว่าเลือกไซส์หรือยัง
        if (!selectedSize) {
            alert("กรุณาเลือกไซส์ก่อนหยิบใส่ตะกร้า");
            return;
        }

        const userData = JSON.parse(user);
        try {
            const response = await fetch('http://localhost:3000/cart/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: userData.id, 
                    productId: product.id,
                    quantity: 1,
                    size: selectedSize 
                })
            });
            // แจ้งการเพิ่มสินค้าลงตะกร้า
            if (response.ok) {
                alert(`เพิ่ม ${product.model_name} (Size: ${selectedSize}) ลงตะกร้าแล้ว`);
                if (onGlobalCountChange) onGlobalCountChange(1);
            } else {
                alert("เกิดข้อผิดพลาดในการเพิ่มสินค้า");
            }
        } catch (error) {
            console.error("Cart Error:", error);
        }
    };

    if (isLoading) return <div style={{textAlign:'center', marginTop:'100px'}}>Loading...</div>;
    if (!product) return <div style={{textAlign:'center', marginTop:'100px'}}>ไม่พบสินค้านี้</div>;

    // แปลง string ไซส์ให้เป็น array 
    const availableSizes = product.available_sizes 
        ? product.available_sizes.split(',').map(s => s.trim()) 
        : [];
    
    return (
        <div className={styles.container}>
            <div className={styles.layout}>
                <div className={styles.imageSection}>
                    <img 
                        src={`/images/${product.image_url || product.image_file}`} 
                        alt={product.model_name} 
                        className={styles.productImage} 
                    />
                </div>
                
                <div className={styles.infoSection}>
                    <div className={styles.brand}>{product.brand}</div>
                    <h1 className={styles.model}>{product.model_name}</h1>
                    <div className={styles.price}>{product.price.toLocaleString()} THB</div>
                    
                    {/* ปุ่มเลือกไซส์ */}
                    <div className={styles.sizeSection}>
                        <span className={styles.sizeTitle}>Select Size:</span>
                        <div className={styles.sizeGrid}>
                            {availableSizes.length > 0 ? availableSizes.map((size) => (
                                <button
                                    key={size}
                                    className={`${styles.sizeBtn} ${selectedSize === size ? styles.sizeBtnActive : ''}`}
                                    onClick={() => setSelectedSize(size)}
                                >
                                    {size}
                                </button>
                            )) : <p>Out of Stock</p>}
                        </div>
                    </div>
                    
                    <div className={styles.metaInfo}>
                        <div className={styles.metaItem}>
                            <span className={styles.metaLabel}>Condition:</span>
                            <span>{product.condition_status}</span>
                        </div>
                        <div className={styles.metaItem}>
                            <span className={styles.metaLabel}>Gender:</span>
                            <span>{product.gender}</span>
                        </div>
                    </div>
                    
                    <div className={styles.actionButtons}>
                        <button className={styles.addToCartBtn} onClick={handleAddToCart}>
                            Add to Cart
                        </button>
                        <button className={styles.wishlistBtn}>Add to Wishlist</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;