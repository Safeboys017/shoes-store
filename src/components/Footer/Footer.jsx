import React from 'react';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footerContainer}>
      
      {/* Main Link Grid Section */}
      <div className={styles.footerLinksGrid}>
        
        {/* Column Shop */}
        <div className={styles.linkColumn}>
          <h3 className={styles.columnTitle}>Shop</h3>
          
          <a href="/" className={styles.footerLink}>Home</a>
          <a href="/sale" className={styles.footerLink}>Sale</a>
          <a href="/men" className={styles.footerLink}>Men</a>
          <a href="/women" className={styles.footerLink}>Women</a>
          <a href="/secondhand" className={styles.footerLink}>Used Collection</a>
        </div>
        
        {/* Column Get Help */}
        <div className={styles.linkColumn}>
          <h3 className={styles.columnTitle}>Get Help</h3>
          <a href="/cart" className={styles.footerLink}>Order</a>
          <a href="/account" className={styles.footerLink}>Profile Details</a>
          <a href="/account" className={styles.footerLink}>Change Password</a>
          <a href="/account" className={styles.footerLink}>Shipping Details</a>
          <a href="/account" className={styles.footerLink}>Wishlist</a>
        </div>
        
      </div>
      
      {/* Bottom Bar */}
      <div className={styles.footerBottomBar}>
        
        <div className={styles.bottomLeft}>
          <p className={styles.location}>Thailand</p>
          <p className={styles.copyrightText}>&copy; 2025 ARCHIVEFootwear, Inc. By Pevarit and Chachapong.</p>
        </div>
        
      </div>
    </footer>
  );
};

export default Footer;