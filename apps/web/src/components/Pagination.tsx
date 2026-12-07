import Link from "next/link";
import styles from "./Pagination.module.css";

type PaginationProps = {
  /** 1'den başlayan geçerli sayfa. */
  page: number;
  pageCount: number;
  /** Sayfa adresini üretir, ör. (2) => "/records?page=2". */
  hrefFor: (page: number) => string;
};

// Önceki / sonraki sayfa bağlantıları (GNL-3.1-T3, AC4). Tek sayfa varsa hiç görünmez.
export default function Pagination({ page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav className={styles.pagination} aria-label="Sayfalar">
      {page > 1 ? <Link href={hrefFor(page - 1)}>← Önceki</Link> : <span aria-hidden="true">← Önceki</span>}
      <span aria-current="page">
        Sayfa {page} / {pageCount}
      </span>
      {page < pageCount ? (
        <Link href={hrefFor(page + 1)}>Sonraki →</Link>
      ) : (
        <span aria-hidden="true">Sonraki →</span>
      )}
    </nav>
  );
}
