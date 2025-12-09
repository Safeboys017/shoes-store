import React, { useState, useEffect } from 'react';
import styles from './ProductCard.module.css';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ id, imageUrl, brand, model, price, condition, onGlobalCountChange, isInitialFavorite, onWishlistChange }) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(isInitialFavorite || false);
  const [itemCount, setItemCount] = useState(0); 
  
  useEffect(() => {
      setIsFavorite(isInitialFavorite);
  }, [isInitialFavorite]);

  // กดที่การ์ดแล้วไปหน้ารายละเอียด
  const handleCardClick = () => {
      // ส่ง id ไปที่ URL /product/ไอดีสินค้า
      navigate(`/product/${id}`);
      window.scrollTo(0, 0);
  };

  // เพิ่มลงตะกร้า 
  const handleAddToCart = async (e) => {
    e.preventDefault(); 
    e.stopPropagation(); // ป้องกันไม่ให้ ทะลุไปเรียก handleCardClick

    const user = localStorage.getItem('currentUser');
    
    // เช็ค Login
    if (!user) {
        alert("กรุณาเข้าสู่ระบบก่อนเลือกซื้อสินค้า");
        navigate('/login');
        return; 
    }

    // Fly to Cart Animation
    try {
        const cartIcon = document.getElementById('global-cart-icon'); 
        const button = e.currentTarget; 
        const card = button.closest(`.${styles.card}`); 
        const img = card ? card.querySelector(`.${styles.productImage}`) : null; 

        if (cartIcon && img) {
            const flyer = img.cloneNode(); 
            const start = img.getBoundingClientRect();
            const end = cartIcon.getBoundingClientRect();

            flyer.style.position = 'fixed';
            flyer.style.zIndex = '9999';
            flyer.style.left = `${start.left}px`;
            flyer.style.top = `${start.top}px`;
            flyer.style.width = `${start.width}px`;
            flyer.style.height = `${start.height}px`;
            flyer.style.borderRadius = '50%';
            flyer.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)'; 
            flyer.style.pointerEvents = 'none'; 

            document.body.appendChild(flyer);

            requestAnimationFrame(() => {
                flyer.style.left = `${end.left + 10}px`;
                flyer.style.top = `${end.top + 10}px`;
                flyer.style.width = '20px'; 
                flyer.style.height = '20px';
                flyer.style.opacity = '0'; 
            });

            setTimeout(() => {
                flyer.remove();
            }, 800);
        }
    } catch (err) {
        console.log("Animation failed", err);
    }

    // บันทึกลง Database
    const userData = JSON.parse(user);
    try {
        const response = await fetch('http://localhost:3000/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: userData.id, 
                productId: id,
                quantity: 1
            })
        });

        if (response.ok) {
            setTimeout(() => {
                setItemCount(prev => prev + 1);
                if (onGlobalCountChange) onGlobalCountChange(1);
            }, 800); 
        } else {
            const errorData = await response.json();
            alert("เกิดข้อผิดพลาด: " + errorData.message);
        }
    } catch (error) {
        console.error("Cart Error:", error);
    }
  };

  const handleToggleFavorite = async (e) => {
    if (e) {
        e.preventDefault();
        e.stopPropagation(); // ป้องกันไม่ให้กดหัวใจแล้วเด้งไปหน้าอื่น
    }
    // เช็ค Login
    const user = localStorage.getItem('currentUser'); 
    if (!user) {
        alert("กรุณาเข้าสู่ระบบก่อนเพิ่มรายการโปรด");
        navigate('/login');
        return; 
    }
    
    const userData = JSON.parse(user);
    // อัพเดทสถานะใน Database
    try {
        const previousState = isFavorite;
        setIsFavorite(!previousState); 

        const response = await fetch('http://localhost:3000/wishlist/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: userData.id, productId: id })
        });

        const data = await response.json();
        
        if (response.ok) {
            setIsFavorite(data.isFavorite);
            if (onWishlistChange) onWishlistChange(id, data.isFavorite);
        } else {
            setIsFavorite(previousState); 
        }
    } catch (error) {
        setIsFavorite(!isFavorite);
    }
  };
  // กำหนดแท็ก Condition
  const getConditionStyles = (conditionStatus) => {
      if (conditionStatus === 'New') return { text: 'New', className: styles.tagNew };
      if (conditionStatus === 'Used') return { text: 'Used', className: styles.tagUsed };
      return { text: '', className: '' };
  };
  const conditionTag = getConditionStyles(condition);

  return (
    <div className={styles.card}>
      {/* onClick ที่รูปภาพ */}
      <div 
        className={styles.imageContainer}
        onClick={handleCardClick}
        style={{ cursor: 'pointer' }}
      >
        
        {conditionTag.text && ( 
            <div className={`${styles.conditionTag} ${conditionTag.className}`}>
                {conditionTag.text}
            </div>
        )}
        <img 
            src={imageUrl} 
            alt={`${brand} ${model}`} 
            className={styles.productImage} 
            onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/280x200/cccccc/333333?text=Image+Missing"; }}
        />
        {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
      </div>

      <div className={styles.details}>
        {/* onClick ที่ชื่อแบรนด์และชื่อรุ่น */}
        <p 
            className={styles.brand} 
            onClick={handleCardClick}
            style={{ cursor: 'pointer' }}
        >
            {brand}
        </p>
        <p 
            className={styles.model} 
            onClick={handleCardClick}
            style={{ cursor: 'pointer' }}
        >
            {model}
        </p>

        <div className={styles.priceRow}>
          <div className={styles.priceInfo}>
            <span className={styles.priceLabel}>Price</span>
            <div className={styles.priceValue}>฿ {price}</div>
          </div>
          
          <div className={styles.actionIconsGroup}>
            {/* ปุ่มตะกร้า */}
            <button className={styles.actionButton} onClick={handleAddToCart} title="Add to Cart">
              <svg className={`${styles.actionIconCart} ${itemCount > 0 ? styles.actionIconCartActive : ''}`} viewBox="0 0 24 24" fill="none" width="20px" height="20px">
                <path fill="currentColor" d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 14H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v10z" />
              </svg>
            </button>
            
            {/* ปุ่มหัวใจ */}
            <button className={styles.actionButton} onClick={handleToggleFavorite} title="Add to Wishlist">
                <svg className={`${styles.actionIconFav} ${isFavorite ? styles.actionIconFavActive : ''}`} viewBox="0 0 24 24" fill="none" width="20px" height="20px">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor" />
                </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;