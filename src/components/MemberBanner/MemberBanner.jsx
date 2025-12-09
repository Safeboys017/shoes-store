import React from 'react';
import styles from './MemberBanner.module.css';
import { Link } from 'react-router-dom'; 

function MemberBanner() {
  return (
    <div className={styles.memberBanner}>
        <p className={styles.description}>
          Sign up today to enjoy exclusive benefits, early access to sales, and special member-only offers.
        </p>
        
        <Link to="/login">
            <button className={styles.joinButton}>Join Now</button>
        </Link>
    </div>
  )
}

export default MemberBanner;