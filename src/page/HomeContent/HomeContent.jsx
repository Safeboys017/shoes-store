import React, { useState, useEffect } from 'react';
import Carousel from '../../components/Carousel/Carousel.jsx'; 
import ProductCard from '../../components/ProductCard/ProductCard.jsx';


const API_URL = 'http://localhost:3000/api/shoes'; 
const WISHLIST_API_URL = 'http://localhost:3000/wishlist'; // Endpoint สำหรับดึง Wishlist
const MAX_DISPLAY_ITEMS = 10; // จำนวนสินค้าสูงสุดที่แสดง

// สุ่มลำดับ Array
const shuffleArray = (array) => {
    const shuffled = [...array]; 
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        // สลับตำแหน่ง
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};
// หน้า HomeContent
function HomeContent({ onGlobalCountChange }) {
    const [shoesData, setShoesData] = useState([]); // ข้อมูลรองเท้า
    const [wishlistIds, setWishlistIds] = useState(new Set()); // ID สินค้าที่ถูกใจ
    const [isLoading, setIsLoading] = useState(true); 
    const [error, setError] = useState(null);

    // ดึงข้อมูล Wishlist ของผู้ใช้
    const fetchWishlist = async (userId) => {
        try {
            const response = await fetch(`${WISHLIST_API_URL}/${userId}`);
            
            if (!response.ok) {
                // หากไม่มี Wishlist หรือเกิด Error ก็จะ return ออกไป
                console.error("Failed to fetch wishlist", response.status);
                return new Set();
            }
            
            const data = await response.json();
            // ตรวจสอบว่า data.productIds เป็น Array หรือไม่
            if (Array.isArray(data.productIds)) {
                return new Set(data.productIds);
            }
            return new Set();

        } catch (err) {
            console.error("Wishlist API Error:", err);
            return new Set();
        }
    };
    
    useEffect(() => { 
        const fetchAllData = async () => {
            setIsLoading(true);
            const user = localStorage.getItem('currentUser');
            let currentUserId = null;
            let currentWishlistIds = new Set();
            
            // ตรวจสอบผู้ใช้และดึง Wishlist ก่อน
            if (user) {
                try {
                    const userData = JSON.parse(user);
                    currentUserId = userData.id;
                    currentWishlistIds = await fetchWishlist(currentUserId);
                } catch (e) {
                    console.error("Error parsing user data:", e);
                }
            }
            setWishlistIds(currentWishlistIds); //ตั้งค่า Wishlist ID

            // ดึงข้อมูลสินค้า 
            try {
                const response = await fetch(API_URL);
                
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                
                const data = await response.json();
                
                // สุ่ม, กรอง Unique Model, และจำกัดจำนวน
                const shuffledData = shuffleArray(data);
                const uniqueModels = new Map();
                shuffledData.forEach(shoe => {
                    if (!uniqueModels.has(shoe.model_name)) {
                        uniqueModels.set(shoe.model_name, shoe);
                    }
                });
                // แปลง Map กลับเป็น Array
                const uniqueShoesArray = Array.from(uniqueModels.values());
                const finalDisplayList = uniqueShoesArray.slice(0, MAX_DISPLAY_ITEMS);

                setShoesData(finalDisplayList); 
                
            } catch (err) {
                console.error("Failed to fetch shoes:", err);
                setError("ไม่สามารถดึงข้อมูลสินค้าได้: " + err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllData();
    }, []); 

    // --- ส่วนแสดงผลตามสถานะ ---
    if (isLoading) {
        return <h2 style={{textAlign: 'center', margin: '50px'}}>... กำลังโหลดสินค้าจากฐานข้อมูล ...</h2>;
    }

    if (error) {
        return <h2 style={{textAlign: 'center', color: 'red', margin: '50px'}}>{error}</h2>;
    }
    
    if (shoesData.length === 0) {
        return <h2 style={{textAlign: 'center', margin: '50px'}}>ไม่พบสินค้าในฐานข้อมูล</h2>;
    }

    return (
        <div className="home-page-content">
            
            <Carousel />
            
            <h2 style={{ textAlign: 'center', margin: '40px 0 20px', fontSize: '2em' }}>
                
            Featured products
            </h2>
            
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', padding: '0 20px 40px', margin: '0 auto', justifyContent: 'center', maxWidth: '1400px' }}>
                
                {/* วนซ้ำข้อมูลที่ถูกสุ่มและกรองแล้ว */}
                {shoesData.map((shoe) => (
                    <ProductCard
                        key={shoe.id}
                        id={shoe.id} // ส่ง ID ของสินค้าไปให้ ProductCard เพื่อใช้ใน Wishlist API
                        imageUrl={`/images/${shoe.image_url}`}   
                        brand={shoe.brand}
                        model={shoe.model_name}      
                        price={shoe.price ? shoe.price.toLocaleString('th-TH') : 'N/A'} 
                        condition={shoe.condition_status}
                        onGlobalCountChange={onGlobalCountChange} 
                        // ส่งสถานะ isFavorite ไปให้ ProductCard
                        isInitialFavorite={wishlistIds.has(shoe.id)} 
                    />
                ))}
            </div>
        </div>
    );
}

export default HomeContent;