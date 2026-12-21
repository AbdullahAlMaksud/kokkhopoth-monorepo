import type { ReactNode } from "react";
import styles from "./landing.module.css";
export function BannerLabel({ children }: { children: ReactNode }) {
  return (
    <div className={styles.kicker}>
      <span />
      {children}
    </div>
  );
}
export function BannerActions({ children }: { children: ReactNode }) {
  return <div className={styles.ctas}>{children}</div>;
}
