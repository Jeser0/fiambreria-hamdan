import { Minus, Plus, Trash2 } from "lucide-react";
import type { OrderLine } from "@/lib/order";
import { formatARS, isPackagedProduct } from "@/lib/order";
import { adjustCartQuantity } from "@/lib/cart-drawer";
import ProductMedia from "../ProductMedia";
import styles from "./cart.module.css";

export default function CartDrawerItem({ line, label, category, rawQuantity, onQuantity, onRemove }: {
  line: OrderLine;
  label: string;
  category: string;
  rawQuantity: string;
  onQuantity: (value: string) => void;
  onRemove: () => void;
}) {
  const { product } = line;
  const id = `drawer-${line.mode}-${product.id}`;
  const less = adjustCartQuantity(rawQuantity, product, -1);
  const more = adjustCartQuantity(rawQuantity, product, 1);

  return (
    <li className={styles.item} data-cart-product={product.id}>
      <div className="flex items-start gap-3">
        <ProductMedia name={product.name} category={product.category} image={product.image} imageAlt={product.imageAlt} compact />
        <div className="min-w-0 flex-1">
          <h3 className={styles.productName}>{product.name}</h3>
          <p className={styles.productCategory}>{category}</p>
          <p className={styles.unitPrice}>Precio unitario: <strong>{formatARS(line.unitPrice)}</strong></p>
        </div>
        <button type="button" className={styles.iconButton} aria-label={`Eliminar ${label}`} onClick={onRemove}><Trash2 size={17} aria-hidden="true" /></button>
      </div>
      <div className={styles.quantityRow}>
        <div>
          <label htmlFor={id} className={styles.quantityLabel}>Cantidad</label>
          <div className={styles.quantityControl}>
            <button type="button" disabled={less === rawQuantity} onClick={() => onQuantity(less)} aria-label={`Disminuir cantidad de ${label}`}><Minus size={16} aria-hidden="true" /></button>
            <input
              id={id}
              type="text"
              inputMode={isPackagedProduct(product) ? "numeric" : "decimal"}
              value={rawQuantity}
              onChange={(event) => onQuantity(event.target.value)}
              aria-label={`Cantidad para ${label}`}
              aria-invalid={Boolean(line.quantityError)}
              aria-describedby={line.quantityError ? `${id}-error` : undefined}
              maxLength={12}
            />
            <button type="button" disabled={more === rawQuantity} onClick={() => onQuantity(more)} aria-label={`Aumentar cantidad de ${label}`}><Plus size={16} aria-hidden="true" /></button>
          </div>
        </div>
        <p className={styles.subtotal}>Subtotal<strong>{formatARS(line.subtotal)}</strong></p>
      </div>
      {line.quantityError && <p id={`${id}-error`} className={styles.error}>{line.quantityError}</p>}
    </li>
  );
}
