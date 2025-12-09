import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';
import styles from './SearchPage.module.css';

const WISHLIST_API_URL = 'http://localhost:3000/wishlist';
// หน้า SearchPage
function SearchPage({ onGlobalCountChange }) {
    const [shoesData, setShoesData] = useState([]);
    const [wishlistIds, setWishlistIds] = useState(new Set());
    const [isLoading, setIsLoading] = useState(true);
    
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const query = searchParams.get('q') || '';
// ดึง Wishlist ของผู้ใช้
    const fetchWishlist = async (userId) => {
        try {
            const response = await fetch(`${WISHLIST_API_URL}/${userId}`);
            const data = await response.json();
            return new Set(data.map(item => item.id));
        } catch (err) { return new Set(); }
    };
    // ดึงข้อมูลการค้นหาและ Wishlist
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                
                const user = localStorage.getItem('currentUser');
                if (user) {
                    const userData = JSON.parse(user);
                    const ids = await fetchWishlist(userData.id);
                    setWishlistIds(ids);
                }

                if (query) {
                    const res = await fetch(`http://localhost:3000/api/shoes/search?q=${encodeURIComponent(query)}`);
                    const data = await res.json();
                    setShoesData(data);
                } else {
                    setShoesData([]);
                }
            } catch (error) {
                console.error("Search Error:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [query]);

    if (isLoading) return <div style={{textAlign:'center', padding:'50px'}}>Searching...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.headerBar}>
                <h2 className={styles.pageTitle}>Search Results</h2>
                <p className={styles.resultText}>
                    Found {shoesData.length} items for "<span className={styles.highlight}>{query}</span>"
                </p>
            </div>
            
            {shoesData.length > 0 ? (
                <div className={styles.productGrid}>
                    {shoesData.map((shoe) => (
                        <ProductCard
                            key={shoe.id}
                            id={shoe.id}
                            imageUrl={`/images/${shoe.image_url || shoe.image_file}`} 
                            brand={shoe.brand}
                            model={shoe.model_name}
                            price={shoe.price.toLocaleString()} 
                            condition={shoe.condition_status}
                            onGlobalCountChange={onGlobalCountChange}
                            isInitialFavorite={wishlistIds.has(shoe.id)}
                        />
                    ))}
                </div>
            ) : (
                <div className={styles.noResults}>
                    <h3>No products found</h3>
                    <p>Try different keywords.</p>
                </div>
            )}
        </div>
    );
}

export default SearchPage;