import Image from "next/image";
import { colorHex, type Color, type Product } from "@/data/products";
import { Garment } from "./Garment";

type Props = { product: Product; color?: string; index?: number; sizes?: string; priority?: boolean };

export function ProductMedia({ product, color, index = 0, sizes = "(max-width: 700px) 50vw, 320px", priority }: Props) {
  const src = product.images[index];
  if (src) return <Image src={src} alt={product.name} fill sizes={sizes} preload={priority} draggable={false} />;
  const chosen = (color ?? product.colors[0]) as Color;
  return <Garment kind={product.garment ?? "tee"} color={colorHex[chosen]} label={`${product.name}, ${chosen}`} />;
}
