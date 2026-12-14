"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RESTAURANT_INFO } from "@/data/ramadanData";
import ProductDetailsModal, { ProductDetailsItem } from "@/components/home/ProductDetailsModal";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";

interface ProductItem {
  id: string;
  title: string;
  desc: string;
  img: string;
  price?: string;
}

const FEATURED_PRODUCTS: ProductItem[] = [
  {
    id: "iftar-kit",
    title: "Ramadan Iftar Kit",
    desc: "Break your fast with a feast of delicious flavours and traditional favourites.",
    img: "/coco-n-curry/images/iftar-kit.png",
    price: "AED 165",
  },
  {
    id: "sehri-kit",
    title: "Ramadan Sehri Kit",
    desc: "Start your fast right with a wholesome and satisfying Sehri.",
    img: "/coco-n-curry/images/sehri-kit.png",
    price: "AED 135",
  },
  {
    id: "pistachio-kunafa",
    title: "Pistachio Kunafa",
    desc: "Crispy golden layers filled with rich, creamy pistachio goodness.",
    img: "/coco-n-curry/images/pistachio-kunafa.png",
    price: "AED 42",
  },
  {
    id: "chicken-biryani",
    title: "Chicken Dum Biryani",
    desc: "Aromatic basmati rice layered with tender chicken and rich spices.",
    img: "/coco-n-curry/images/chicken-biryani.png",
    price: "AED 52",
  },
];

export const SpecialOffersSection: React.FC = () => {
  const router = useRouter();
  const [selectedProduct, setSelectedProduct] = useState<ProductDetailsItem | null>(null);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState<boolean>(false);
  const [deliveryProduct, setDeliveryProduct] = useState<ProductDetailsItem | null>(null);

  const handleOpenProduct = (product: ProductItem) => {
    setSelectedProduct({
      id: product.id,
      title: product.title,
      desc: product.desc,
      price: product.price || "10 AED",
      serves: "2 People",
      image: product.img,
    });
  };

  const handleOrder = (productTitle: string) => {
    const text = encodeURIComponent(
      `Assalam Alaikum, I would like to order: *${productTitle}* from COCO N CURRY.`
    );
    window.open(
      `https://wa.me/${RESTAURANT_INFO.whatsapp.replace(/[^0-9]/g, "")}?text=${text}`,
      "_blank"
    );
  };

  const handleViewCompleteMenu = () => {
    router.push("/menu");
  };

  return (
    <section className="mt-[16px] px-[15.5px] pb-[24px] flex flex-col gap-[15px] select-none">
      {/* 1. Promotional Banner Image Card (w-full h-[188px] rounded-[25px]) */}
      <a
        href={RESTAURANT_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Ramadan Special Offers"
        className="w-full h-[188px] rounded-[25px] overflow-hidden relative block shadow-sm cursor-pointer group active:scale-[0.99] transition-transform"
      >
        {/* Exported Figma banner PNG */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/coco-n-curry/images/special-offers-banner.png"
          alt="Ramadan Special Offers"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLElement).style.display = "none";
          }}
        />

        {/* Rich emerald fallback layout */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#062A1F] via-[#0B3B2B] to-[#124E3B] p-5 flex flex-col justify-between text-white -z-10">
          <div>
            <p className="text-[10px] tracking-[0.2em] font-semibold text-[#E5C16C] uppercase">
              COCO N CURRY
            </p>
            <h3 className="text-xl font-bold font-serif text-white mt-1">
              Ramadan Special Offers
            </h3>
            <p className="text-[11.5px] text-white/80 max-w-[240px] mt-1 leading-snug">
              Curated Iftar & Sehri Kits, signature dishes and indulgent desserts.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#165F52] text-white text-[11px] font-medium border border-white/20">
              Order Now on WhatsApp →
            </span>
          </div>
        </div>
      </a>

      {/* 2. 2x2 Featured Products Grid (grid-cols-2 gap-[19px]) */}
      <div className="grid grid-cols-2 gap-[19px] w-full">
        {FEATURED_PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="h-[340px] p-[10px] rounded-[25px] flex flex-col justify-between"
            style={{
              background:
                "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 29.33%, rgba(255, 255, 255, 0.72) 100%)",
              border: "0.5px solid rgba(255, 255, 255, 0.2)",
              boxShadow:
                "0px 5px 5px rgba(0, 0, 0, 0.12), inset 0px 1px 2px #FFFFFF",
              backdropFilter: "blur(9.35px)",
              WebkitBackdropFilter: "blur(9.35px)",
              borderRadius: "25px",
            }}
          >
            {/* 1. Square Dish Image (169px x 169px rounded-[20px]) */}
            <div className="w-full h-[169px] rounded-[20px] overflow-hidden bg-black/10 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.img}
                alt={product.title}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  // High-res food fallback
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop";
                }}
              />
            </div>

            {/* 2. Text & Action Stack */}
            <div className="flex-1 flex flex-col justify-between gap-[7px] w-full pt-[2px]">
              <div>
                {/* Title (15px, font-medium, leading-[18px], #021B17) */}
                <h3 className="text-[15px] font-medium leading-[18px] text-[#021B17]">
                  {product.title}
                </h3>

                {/* Italic Description (12px, italic, leading-[15px], h-[45px]) */}
                <p className="text-[12px] italic font-normal leading-[15px] text-[rgba(0,0,0,0.63)] h-[45px] overflow-hidden mt-[2px]">
                  {product.desc}
                </p>
              </div>

              {/* Action Buttons Stack */}
              <div className="flex flex-col gap-[7px] w-full">
                {/* Primary Button: Order Now */}
                <button
                  onClick={() => handleOpenProduct(product)}
                  className="w-full h-[31px] rounded-[89px] flex items-center justify-center bg-[#32433B] hover:bg-[#25322c] active:scale-[0.98] transition-all cursor-pointer"
                  style={{
                    border: "1px solid rgba(103, 103, 103, 0.34)",
                    boxShadow: "inset 0px 1px 2.1px rgba(255, 255, 255, 0.49)",
                  }}
                >
                  <span className="text-[16px] font-normal text-white leading-none">
                    Order Now
                  </span>
                </button>

                {/* Secondary Button: View */}
                <button
                  onClick={() => handleOpenProduct(product)}
                  className="w-full h-[25px] rounded-[49px] flex items-center justify-center bg-[#E7D9AA] hover:bg-[#dfcf9d] active:scale-[0.98] transition-all cursor-pointer"
                  style={{
                    border: "0.5px solid #B4A36A",
                  }}
                >
                  <span className="text-[12px] font-medium tracking-[-0.43px] text-[#32433B] leading-none">
                    View
                  </span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Full-Width Bottom CTA Button: "View Our Complete Menu" */}
      <button
        onClick={handleViewCompleteMenu}
        className="w-full h-[39px] rounded-[20px] p-[10px] flex items-center justify-center bg-[#32433B] hover:bg-[#25322c] active:scale-[0.99] transition-all cursor-pointer shadow-md"
        style={{
          boxShadow: "inset 0px 4px 4px rgba(255, 255, 255, 0.24)",
          borderRadius: "20px",
        }}
      >
        <span className="text-[16px] font-medium leading-[19px] text-white">
          View Our Complete Menu
        </span>
      </button>

      {/* Liquid Glass Product Details Modal */}
      <ProductDetailsModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        onOrderNow={(product) => {
          setDeliveryProduct(product);
          setSelectedProduct(null);
          setIsDeliveryOpen(true);
        }}
      />

      {/* Liquid Glass Delivery Details Modal */}
      <DeliveryDetailsModal
        isOpen={isDeliveryOpen}
        onClose={() => {
          setIsDeliveryOpen(false);
          setDeliveryProduct(null);
        }}
        onBack={() => {
          setIsDeliveryOpen(false);
          setSelectedProduct(deliveryProduct);
        }}
        product={deliveryProduct}
      />
    </section>
  );
};

export default SpecialOffersSection;
