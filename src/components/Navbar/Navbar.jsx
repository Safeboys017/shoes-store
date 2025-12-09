import React, { useState, useEffect, useRef } from 'react';
import styles from './Navbar.module.css';
import { useLocation, Link, useNavigate } from 'react-router-dom';

function Navbar({ cartCount, onFilterClick }) { 
  const [isMenuOpen, setIsMenuOpen] = useState(false); //สถานะเปิด/ปิด hamburger menu
  const [user, setUser] = useState(null); 
  
  const [keyword, setKeyword] = useState(''); 
  const [suggestions, setSuggestions] = useState([]); 
  const [showSuggestions, setShowSuggestions] = useState(false); 

  const menuRef = useRef(null); 
  const hamburgerRef = useRef(null); 
  const searchRef = useRef(null); 
  const location = useLocation();
  const navigate = useNavigate(); 

  //ตรวจสอบการล็อกอิน
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // ออกจากระบบ
  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
    navigate('/login');
    window.location.reload();
  };

  // สลับเปิด/ปิด hamburger menu
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  // เช็คว่าลิงก์ไหน Active 
  const getLinkClassName = (path) => {
    let className = styles.link;
    // ถ้า URL ตรงกับ path ให้เพิ่ม class linkActive
    if (location.pathname === path || (path === '/home' && location.pathname === '/')) {
      className += ` ${styles.linkActive}`;
    }
    return className;
  };

  // ระบบค้นหา
  const handleInputChange = async (e) => {
      const value = e.target.value;
      setKeyword(value);
      if (value.length > 1) { // ถ้าพิมพ์มากกว่า 1 ตัวอักษร ค้นหา
          try {
              const response = await fetch(`http://localhost:3000/api/shoes/search?q=${encodeURIComponent(value)}`);
              const data = await response.json();
              setSuggestions(data); 
              setShowSuggestions(true);
          } catch (error) { console.error(error); }
      } else {
          setSuggestions([]);
          setShowSuggestions(false);
      }
  };
  // กดปุ่มค้นหา
  const handleSearchSubmit = () => {
      if (keyword.trim() !== '') {
          navigate(`/search?q=${encodeURIComponent(keyword)}`);// เปลี่ยนหน้าไปหน้า Search
          setShowSuggestions(false);
          setIsMenuOpen(false);
      }
  };

  const handleKeyDown = (e) => { 
      if (e.key === 'Enter') handleSearchSubmit(); // กด Enter เพื่อค้นหา
  };

  // คลิกที่รายการแนะนำ
  const handleSuggestionClick = (shoeModel) => {
      setKeyword(shoeModel);
      navigate(`/search?q=${encodeURIComponent(shoeModel)}`);
      setShowSuggestions(false);
      setIsMenuOpen(false);
  }; 

  
  useEffect(() => {
    const handleClickOutside = (event) => {
      // ถ้าเมนูเปิดอยู่ แล้วคลิกข้างนอก ปิดเมนู
      if (isMenuOpen && menuRef.current && !menuRef.current.contains(event.target) && !hamburgerRef.current.contains(event.target)) {
        setIsMenuOpen(false); 
      }
      // ถ้าคลิกข้างนอกกล่องค้นหา ปิดคำแนะนำ
      if (searchRef.current && !searchRef.current.contains(event.target)) {
          setShowSuggestions(false);
      }
    };
    const handleResize = () => { // ปิดเมนูถ้าเปลี่ยนขนาดหน้าจอมากกว่า 768px
      if (window.innerWidth > 768 && isMenuOpen) setIsMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMenuOpen]);
  
  const handleLinkClick = () => { if (isMenuOpen) toggleMenu(); }; // ปิดเมนูเมื่อคลิกลิง

  return (
    <header className={styles.header}>
      <nav className={styles.container}>

        {/* logo */}
        <div className={styles.logo}>
          <Link to="/home" className={styles.logolink}> <img src="/images/logo.jpg" alt="logo" className={styles.logoimg} /></Link>
        </div>

        {/* hamburger menu */}
        <button className={styles.hamburger} onClick={toggleMenu} ref={hamburgerRef}>
          <div className={isMenuOpen ? styles.lineOneActive : styles.lineOne}></div>
          <div className={isMenuOpen ? styles.lineTwoActive : styles.lineTwo}></div>
          <div className={isMenuOpen ? styles.lineThreeActive : styles.lineThree}></div>
        </button>

        {/* menu */}
        <ul className={`${styles.links} ${isMenuOpen ? styles.linksOpen : ''}`} ref={menuRef}>
          <li><Link to="/home" className={getLinkClassName('/home')} onClick={handleLinkClick}>Home</Link></li>
          <li><Link to="/sale" className={`${getLinkClassName('/sale')} ${styles.saleLink}`} onClick={handleLinkClick}>Sale</Link></li> 
          <li><Link to="/men" className={getLinkClassName('/men')} onClick={handleLinkClick}>Men</Link></li>
          <li><Link to="/women" className={getLinkClassName('/women')} onClick={handleLinkClick}>Women</Link></li>
          <li><Link to="/secondhand" className={getLinkClassName('/secondhand')} onClick={handleLinkClick}>Used Collection</Link></li>
        </ul>

        {/* ปุ่ม cart filter search profile */}
        <div className={styles.actions}>
          {/* search bar */}
          <div className={styles.searchWrapper} ref={searchRef}>
              <div className={styles.searchBar}>
                <svg className={styles.searchIcon} onClick={handleSearchSubmit} style={{cursor:'pointer'}} viewBox="0 0 24 24" fill="none" width="24px" height="24px">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 5L20.49 19l-5-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
                </svg>
                <input 
                    className={styles.searchtext} 
                    type="text" 
                    placeholder="Search" 
                    value={keyword}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if(keyword.length > 1) setShowSuggestions(true); }}
                />
              </div>
              {/* แนะนำ */}
              {showSuggestions && suggestions.length > 0 && (
                  <div className={styles.suggestionsDropdown}>
                      {suggestions.map((shoe) => (
                          <div key={shoe.id} className={styles.suggestionItem} onClick={() => handleSuggestionClick(shoe.model_name)}>
                              <img src={`/images/${shoe.image_url || shoe.image_file}`} alt={shoe.model_name} className={styles.suggestionImage} />
                              <div className={styles.suggestionInfo}>
                                  <span className={styles.suggestionModel}>{shoe.model_name}</span>
                                  <span className={styles.suggestionBrand}>{shoe.brand}</span>
                              </div>
                          </div>
                      ))}
                  </div>
              )}
          </div>

          {/* ปุ่ม Filter */}
          <button 
            className={styles.filterButton} 
            onClick={onFilterClick ? onFilterClick : () => alert("หน้านี้ไม่มีตัวกรองสินค้า")} 
            title="Filter Products"
            style={{ opacity: onFilterClick ? 1 : 0.5, cursor: onFilterClick ? 'pointer' : 'default' }}
          >

            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14"></line>
                <line x1="4" y1="10" x2="4" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12" y2="3"></line>
                <line x1="20" y1="21" x2="20" y2="16"></line>
                <line x1="20" y1="12" x2="20" y2="3"></line>
                <line x1="1" y1="14" x2="7" y2="14"></line>
                <line x1="9" y1="8" x2="15" y2="8"></line>
                <line x1="17" y1="16" x2="23" y2="16"></line>
            </svg>
          </button>
          {/* profile , login ,logout */}
          {user ? (
            <div className={styles.userProfile}>
                <Link to="/account" className={styles.username} title="Go to Account">
                    Hi, {user.username}
                </Link>
                <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className={styles.loginBtn}>Login</Link>
          )}

          {/* shopping bag icon */}
          <div className={styles.bagIconContainer}>
            <Link to="/cart" id="global-cart-icon" style={{ color: 'inherit', display: 'flex', alignItems: 'center' }}>
                <svg className={styles.actionIconBag} viewBox="0 0 24 24" fill="none" width="24px" height="24px">
                    <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 14H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v10z" fill="currentColor"/>
                </svg>
            </Link>
            {/* ตัวเลขจำนวนสินค้า*/}
            {cartCount > 0 && <div className={styles.globalCartBadge}>{cartCount}</div>}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar;