import React, { useState, useEffect } from 'react';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';
import styles from './Men.module.css';

const API_URL = 'http://localhost:3000/api/shoes'; 
const WISHLIST_API_URL = 'http://localhost:3000/wishlist';

// หน้า Men
function Men({ onGlobalCountChange, isFilterOpen }) {
  const [allData, setAllData] = useState([]); 
  const [filteredData, setFilteredData] = useState([]); 
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  const fetchWishlist = async (userId) => { // ดึง Wishlist ของผู้ใช้
      try {
          const response = await fetch(`${WISHLIST_API_URL}/${userId}`);
          const data = await response.json();
          return new Set(data.map(item => item.id));
      } catch (err) { return new Set(); }
  };

  // ดึงข้อมูลรองเท้าและ Wishlist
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

        const response = await fetch(API_URL);
        const data = await response.json();
        
        // กรองเฉพาะ Men หรือ Unisex
        const menShoes = data.filter(shoe => 
            shoe.gender === 'Men' || shoe.gender === 'Unisex'
        );
        
        setAllData(menShoes);       
        setFilteredData(menShoes);  
      } catch (err) {
        setError("Error loading data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter Logic
  useEffect(() => {
      let result = allData;
      if (selectedBrands.length > 0) {
          result = result.filter(item => selectedBrands.includes(item.brand));
      }
      if (priceRange.min !== '') {
          result = result.filter(item => item.price >= Number(priceRange.min));
      }
      if (priceRange.max !== '') {
          result = result.filter(item => item.price <= Number(priceRange.max));
      }
      setFilteredData(result);
  }, [selectedBrands, priceRange, allData]);

  const handleBrandChange = (brand) => {
      setSelectedBrands(prev => 
          prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
      );
  };
 // เตรียมรายชื่อแบรนด์ที่มีในข้อมูล
  const availableBrands = [...new Set(allData.map(item => item.brand))];

  if (isLoading) return <div style={{textAlign:'center', padding:'50px'}}>Loading...</div>;
  if (error) return <div style={{textAlign:'center', color:'red', padding:'50px'}}>{error}</div>;

  return (
    <div className={styles.container}>
      <div className={styles.headerBar}>
        <h2 className={styles.pageTitle}>Men's Collection</h2>
        <p className={styles.resultCount}>({filteredData.length} items)</p>
      </div>

      <div className={styles.mainLayout}>
          {/* Sidebar Filter */}
          {isFilterOpen && (
              <aside className={styles.filterSidebar}>
                  <div className={styles.filterGroup}>
                      <h4 className={styles.filterTitle}>Brand</h4>
                      {availableBrands.map(brand => (
                          <label key={brand} className={styles.filterLabel}>
                              <input 
                                  type="checkbox" 
                                  value={brand}
                                  checked={selectedBrands.includes(brand)}
                                  onChange={() => handleBrandChange(brand)}
                              />
                              {brand}
                          </label>
                      ))}
                  </div>

                  <div className={styles.filterGroup}>
                      <h4 className={styles.filterTitle}>Price Range</h4>
                      <div className={styles.priceInputs}>
                          <input 
                              type="number" placeholder="Min" className={styles.priceInput}
                              value={priceRange.min}
                              onChange={(e) => setPriceRange({...priceRange, min: e.target.value})}
                          />
                          <span>-</span>
                          <input 
                              type="number" placeholder="Max" className={styles.priceInput}
                              value={priceRange.max}
                              onChange={(e) => setPriceRange({...priceRange, max: e.target.value})}
                          />
                      </div>
                  </div>
              </aside>
          )}

          {/* Products Area */}
          <section className={styles.productSection}>
              {filteredData.length > 0 ? (
                <div className={styles.productGrid}>
                    {filteredData.map((shoe) => (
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
                <p className={styles.noResults}>ไม่พบสินค้าที่ตรงกับเงื่อนไข</p>
              )}
          </section>
      </div>
    </div>
  );
}

export default Men;