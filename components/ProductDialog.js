"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

export default function ProductDialog({ product, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (product && !dialogRef.current.open) dialogRef.current.showModal();
  }, [product]);

  function close() {
    dialogRef.current.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-label={product ? `Detail ${product.name}` : "Detail produk"}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      {product && (
        <>
          <button className="dialog-close" type="button" aria-label="Tutup detail produk" autoFocus onClick={close}>×</button>
          <div className="dialog-image">
            <Image src={product.image} alt={`Kacamata ${product.name}`} fill sizes="(max-width: 650px) 90vw, 425px" />
          </div>
          <div className="dialog-copy">
            <p className="eyebrow">{product.category}</p>
            <h2>{product.name}</h2>
            <p>{product.shape}</p>
            <p className="dialog-description">{product.description}</p>
            <p>Warna: {product.color}</p>
            <p className="dialog-disclaimer">Untuk memastikan ketersediaan model dan detail produk, silakan hubungi toko.</p>
            <a href="https://wa.me/6281380944094" className="text-link" onClick={close}>Tanyakan melalui WhatsApp</a>
          </div>
        </>
      )}
    </dialog>
  );
}