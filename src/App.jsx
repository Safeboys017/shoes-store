import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom'; 
import Navbar from './components/Navbar/Navbar.jsx'; 
import Footer from './components/Footer/Footer.jsx';
import MemberBanner from './components/MemberBanner/MemberBanner.jsx';
import HomePageContent from './page/HomeContent/HomeContent.jsx'; 
import MenPage from './page/Men/Men.jsx';
import WomenPage from './page/Women/Women.jsx';
import SecondhandPage from './page/Secondhand/Secondhand.jsx';
import SalePage from './page/Sale/Sale.jsx'; 
import LoginPage from './page/Login/Login.jsx';
import RegisterPage from './page/Register/Register.jsx';
import ForgotPassword from './page/ForgotPassword/ForgotPassword.jsx';
import AccountPage from './page/Account/AccountPage.jsx';
import CartPage from './page/Cart/CartPage.jsx';
import SearchPage from './page/Search/SearchPage.jsx';
import CheckoutPage from './page/Checkout/CheckoutPage.jsx';
import ProductDetail from './page/ProductDetail/ProductDetail.jsx';

function App() {
    const [cartCount, setCartCount] = useState(0); 
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    
    // เปิด/ปิด Filter Sidebar
    const [isFilterOpen, setIsFilterOpen] = useState(true); // เริ่มต้นเปิดไว้

    const handleGlobalCartCount = (value, isSet = false) => {
        if (isSet) setCartCount(value);
        else setCartCount(prevCount => prevCount + value);
    };

    // สลับสถานะ Filter ส่งไปให้ Navbar
    const toggleFilter = () => {
        setIsFilterOpen(prev => !prev);
    };
    // นับจำนวนสินค้าในตะกร้า
    const countProps = {
        cartCount: cartCount,
        onGlobalCountChange: handleGlobalCartCount
    };

    // สำหรับหน้าสินค้า (ส่งสถานะ Filter ไปด้วย)
    const pageProps = {
        ...countProps,
        isFilterOpen: isFilterOpen 
    };
    // ตรวจสอบสถานะการล็อกอินและดึงข้อมูลตะกร้า
    useEffect(() => {
        const user = localStorage.getItem('currentUser');
        if (user) {
            setIsLoggedIn(true);
            const userData = JSON.parse(user);
            fetch(`http://localhost:3000/cart/${userData.id}`)
                .then(res => res.json())
                .then(data => {
                    const total = data.reduce((sum, item) => sum + item.quantity, 0);
                    setCartCount(total);
                })
                .catch(err => console.error(err));
        }
    }, []);

    const location = useLocation(); // ตรวจสอบ path ปัจจุบัน
    const hideBannerPaths = ['/login', '/register', '/forgot-password', '/account', '/cart'];
    const shouldShowBanner = !hideBannerPaths.includes(location.pathname) && !isLoggedIn;

    return (
        <>
            {/* ส่ง onFilterClick ไปให้ Navbar */}
            <Navbar 
                cartCount={countProps.cartCount} 
                onFilterClick={toggleFilter} 
            />
            {/* แสดงแบนเนอร์สมาชิกตามเงื่อนไข */}
            {shouldShowBanner && <MemberBanner />}
            
            <Routes>
                <Route path="/" element={<HomePageContent {...countProps} />} /> 
                <Route path="/home" element={<HomePageContent {...countProps} />} /> 
                
                <Route path="/men" element={<MenPage {...pageProps} />} />
                <Route path="/women" element={<WomenPage {...pageProps} />} />
                <Route path="/secondhand" element={<SecondhandPage {...pageProps} />} />
                <Route path="/sale" element={<SalePage {...pageProps} />} />

                <Route path="/product/:id" element={<ProductDetail {...countProps} />} /> 
                
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/account" element={<AccountPage {...countProps} />} />
                <Route path="/cart" element={<CartPage {...countProps} />} />
                <Route path="/search" element={<SearchPage {...countProps} />} />
                <Route path="/checkout" element={<CheckoutPage {...countProps} />} />
                
                <Route path="*" element={<h1>404 | Page Not Found</h1>} />
            </Routes>
            <Footer/>
        </>
    );
}
export default App;