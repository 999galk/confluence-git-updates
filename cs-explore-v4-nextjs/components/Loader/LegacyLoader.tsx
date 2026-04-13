'use client';
import styles from './LegacyLoader.module.css';

export default function LegacyLoader() {
  return (
    <div id="loading" className={`${styles.loading} hidden`}>
      <div className={styles['sk-folding-cube']}>
        <div className={`${styles['sk-cube1']} ${styles['sk-cube']}`}></div>
        <div className={`${styles['sk-cube2']} ${styles['sk-cube']}`}></div>
        <div className={`${styles['sk-cube4']} ${styles['sk-cube']}`}></div>
        <div className={`${styles['sk-cube3']} ${styles['sk-cube']}`}></div>
      </div>
    </div>
  );
}
