import styles from "./Company.module.css";

export const company = "湘潭市文野科技有限责任公司";
export const email = "sake99love@gmail.com";
export const phones = ["13165566223", "19044322817"];

export function Company() {
  return (
    <address className={styles.directory}>
      <span className={styles.logo} role="img" aria-label={company}>
        <span />
      </span>
      <div>
        <strong>{company}</strong>
        <a href={"mailto:" + email}>{email}</a>
        {phones.map((phone) => (
          <a key={phone} href={"tel:" + phone}>
            {phone}
          </a>
        ))}
      </div>
    </address>
  );
}
