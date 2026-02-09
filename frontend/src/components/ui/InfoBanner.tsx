import styles from './InfoBanner.module.css';

interface InfoBannerProps {
  children: React.ReactNode;
}

export default function InfoBanner({ children }: InfoBannerProps) {
  return (
    <div className={styles.banner}>
      <span className={styles.icon}>⚠️</span>
      <p className={styles.text}>{children}</p>
    </div>
  );
}
