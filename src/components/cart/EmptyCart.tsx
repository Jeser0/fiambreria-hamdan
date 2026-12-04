import { ShoppingBasket } from "lucide-react";
import styles from "./cart.module.css";

export default function EmptyCart({ onExplore }: { onExplore: () => void }) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}><ShoppingBasket size={54} strokeWidth={1.4} aria-hidden="true" /></div>
      <h3 className="font-display text-3xl font-black">Tu carrito está vacío</h3>
      <p>Agregá tus productos favoritos y empezá a armar tu pedido</p>
      <button type="button" className={styles.primary} onClick={onExplore}>Explorar tienda</button>
    </div>
  );
}
