"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RESTAURANT_INFO } from "@/data/ramadanData";
import ProductDetailsModal, { ProductDetailsItem } from "@/components/home/ProductDetailsModal";
import DeliveryDetailsModal from "@/components/home/DeliveryDetailsModal";

export const RamadanSpecialShowcase: React.FC = () => {
  const router = useRouter();
  const [selectedProduct, setSelectedProduct] = useState<ProductDetailsItem | null>(null);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState<boolean>(false);
  const [deliveryProduct, setDeliveryProduct] = useState<ProductDetailsItem | null>(null);

  const tandooriProduct: ProductDetailsItem = {
    id: "tandoori-chicken",
    title: "Tandoori Chicken",
    desc: "Smoky, tender & freshly roasted to perfection over live charcoal with authentic spices.",
    price: "45 AED",
    serves: "2 People",
    image: "/coco-n-curry/images/tandoori-chicken.png",
  };

  const mixedGrillProduct: ProductDetailsItem = {
    id: "mixed-grill",
    title: "Mixed Grill Platter",
    desc: "An irresistible mix of smoky grilled delights including lamb seekh, chicken tikka, and charcoal chops.",
    price: "85 AED",
    serves: "3-4 People",
    image: "/coco-n-curry/images/mixed-grill.png",
  };

  return (
    <section className="mt-[16px] w-full min-h-[401px] p-[15px] flex flex-col gap-[16px] relative overflow-hidden bg-[#0B3529] select-none">
      {/* Background Graphic Slot: Exported Figma ramadan-special-bg.png with overlay */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/coco-n-curry/images/ramadan-special-bg.png"
        alt="Ramadan Special Background"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none opacity-40 mix-blend-screen"
        onError={(e) => {
          (e.target as HTMLElement).style.display = "none";
        }}
      />

      {/* Subtle Islamic Arch & Corner Gold Tracery Accent */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 50% -10%, rgba(212, 175, 55, 0.45) 0%, transparent 60%),
            radial-gradient(circle at 0% 0%, rgba(212, 175, 55, 0.25) 0%, transparent 35%),
            radial-gradient(circle at 100% 0%, rgba(212, 175, 55, 0.25) 0%, transparent 35%)
          `,
        }}
        aria-hidden="true"
      />

      {/* Header Row (height: 32px) */}
      <div className="relative z-10 h-[32px] flex items-center justify-between">
        <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.43px] text-white">
          Ramadan Special
        </h2>

        <button
          onClick={() => router.push("/menu")}
          aria-label="View All Menu Items"
          className="w-[84px] h-[32px] rounded-[49px] flex items-center justify-center bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.55)] active:scale-95 transition-all cursor-pointer"
        >
          <span className="text-[15px] font-medium leading-none text-white">
            View All
          </span>
        </button>
      </div>

      {/* 2-Column Product Cards Row (gap: 20px) */}
      <div className="relative z-10 flex gap-[20px] w-full">
        {/* Card 1: Tandoori Chicken */}
        <div
          className="flex-1 h-[323px] p-[10px] rounded-[25px] flex flex-col justify-between"
          style={{
            background: "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
            border: "0.5px solid rgba(255, 255, 255, 0.48)",
            boxShadow:
              "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
            backdropFilter: "blur(5.85px)",
            WebkitBackdropFilter: "blur(5.85px)",
          }}
        >
          {/* Square Dish Image */}
          <div className="w-full h-[169px] rounded-[20px] overflow-hidden bg-black/20 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/coco-n-curry/images/tandoori-chicken.png"
              alt="Tandoori Chicken"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                // Fallback high-res image
                (e.target as HTMLImageElement).src =
                  "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?q=80&w=600&auto=format&fit=crop";
              }}
            />
          </div>

          {/* Text & Actions Stack */}
          <div className="flex flex-col gap-[7px] w-full pt-[2px]">
            <div>
              <h3 className="text-[15px] font-medium leading-[18px] text-white">
                Tandoori Chicken
              </h3>
              <p className="text-[12px] italic font-normal leading-[15px] text-white mt-[1px]">
                Smoky, tender & freshly roasted to perfection.
              </p>
            </div>

            {/* Order Primary CTA */}
            <button
              onClick={() => setSelectedProduct(tandooriProduct)}
              className="w-full h-[29px] rounded-[89px] flex items-center justify-center bg-[#F0DAA6] hover:bg-[#fae7ba] active:scale-[0.98] transition-all cursor-pointer"
              style={{
                boxShadow: "inset 0px 3px 5.5px #FDF4DD",
              }}
            >
              <span className="text-[16px] font-medium text-[#094339] leading-none">
                Order
              </span>
            </button>

            {/* View Secondary CTA */}
            <button
              onClick={() => setSelectedProduct(tandooriProduct)}
              className="w-full h-[25px] rounded-[49px] flex items-center justify-center bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.5)] active:scale-[0.98] transition-all cursor-pointer"
              style={{
                border: "0.5px solid rgba(255, 255, 255, 0.31)",
              }}
            >
              <span className="text-[12px] font-medium text-white leading-none">
                View
              </span>
            </button>
          </div>
        </div>

        {/* Card 2: Mixed Grill Platter */}
        <div
          className="flex-1 h-[323px] p-[10px] rounded-[25px] flex flex-col justify-between"
          style={{
            background: "linear-gradient(180deg, #1D4C3D 0%, #205B4A 100%)",
            border: "0.5px solid rgba(255, 255, 255, 0.48)",
            boxShadow:
              "0px 5px 8.3px rgba(0, 0, 0, 0.17), inset 0px 3px 5.5px rgba(255, 255, 255, 0.35), inset 0px -4px 5.5px rgba(255, 255, 255, 0.22)",
            backdropFilter: "blur(5.85px)",
            WebkitBackdropFilter: "blur(5.85px)",
          }}
        >
          {/* Square Dish Image */}
          <div className="w-full h-[169px] rounded-[20px] overflow-hidden bg-black/20 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/coco-n-curry/images/mixed-grill.png"
              alt="Mixed Grill Platter"
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                // Fallback high-res image
                (e.target as HTMLImageElement).src =
                  "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600&auto=format&fit=crop";
              }}
            />
          </div>

          {/* Text & Actions Stack */}
          <div className="flex flex-col gap-[7px] w-full pt-[2px]">
            <div>
              <h3 className="text-[15px] font-medium leading-[18px] text-white">
                Mixed Grill Platter
              </h3>
              <p className="text-[12px] font-normal leading-[15px] text-white mt-[1px]">
                An irresistible mix of smoky grilled delights.
              </p>
            </div>

            {/* Order Primary CTA */}
            <button
              onClick={() => setSelectedProduct(mixedGrillProduct)}
              className="w-full h-[29px] rounded-[89px] flex items-center justify-center bg-[#F0DAA6] hover:bg-[#fae7ba] active:scale-[0.98] transition-all cursor-pointer"
              style={{
                boxShadow: "inset 0px 3px 5.5px #FDF4DD",
              }}
            >
              <span className="text-[16px] font-medium text-[#094339] leading-none">
                Order
              </span>
            </button>

            {/* View Secondary CTA */}
            <button
              onClick={() => setSelectedProduct(mixedGrillProduct)}
              className="w-full h-[25px] rounded-[49px] flex items-center justify-center bg-[rgba(9,67,57,0.34)] hover:bg-[rgba(9,67,57,0.5)] active:scale-[0.98] transition-all cursor-pointer"
              style={{
                border: "0.5px solid rgba(255, 255, 255, 0.31)",
              }}
            >
              <span className="text-[12px] font-medium text-white leading-none">
                View
              </span>
            </button>
          </div>
        </div>
      </div>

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

export default RamadanSpecialShowcase;
