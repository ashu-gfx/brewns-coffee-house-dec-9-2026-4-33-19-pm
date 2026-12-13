import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface ReceiptPrinterProps {
  tableImage: string;
  icedMatchaImage: string;
  receiptRef: React.RefObject<HTMLDivElement | null>;
  onOrderNow: () => void;
}

export const ReceiptPrinter: React.FC<ReceiptPrinterProps> = ({
  tableImage,
  icedMatchaImage,
  receiptRef,
  onOrderNow,
}) => {
  // Crisp SVG barcode bars matching thermal receipt aesthetic
  const bars = [
    3, 1, 2, 1, 4, 1, 2, 3, 1, 1, 3, 2, 1, 4, 1, 1, 2, 3, 1, 2, 1, 3, 1, 1, 4, 2,
    1, 2, 1, 3, 2, 1, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 4, 1, 1, 2, 3, 1, 2, 1, 3,
  ];

  return (
    <section
      id="order-ahead"
      className="relative min-h-[760px] md:min-h-[840px] bg-[#0B0A09] text-white overflow-hidden flex flex-col justify-between py-14 md:py-20 px-5 md:px-10"
    >
      {/* Overhead stainless steel café table & matcha tiramisu 3D studio scene */}
      <div className="absolute inset-0 z-0">
        {tableImage && (
          <img
            src={tableImage}
            alt="Overhead espresso and matcha tiramisu cafe table"
            className="w-full h-full object-cover object-center opacity-90"
            referrerPolicy="no-referrer"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,10,9,0.52) 0%, rgba(11,10,9,0.18) 45%, rgba(11,10,9,0.72) 100%)',
          }}
        />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto flex-1 flex flex-col justify-between gap-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Headline */}
          <div className="lg:col-span-4 pt-2 md:pt-8">
            <h2 className="font-display text-[clamp(2.8rem,5.2vw,4.75rem)] uppercase tracking-[-0.01em] leading-[0.92] text-white">
              COFFEE FOR
              <br />
              RIGHT NOW.
            </h2>
          </div>

          {/* Center Thermal Receipt Dispenser + Sliding Printed Receipt */}
          <div className="lg:col-span-4 flex flex-col items-center">
            {/* Metallic Dispenser Bracket Slot */}
            <div className="relative z-20 w-[264px] sm:w-[292px] h-[22px] rounded-t-sm bg-gradient-to-b from-[#D2D4D1] via-[#9EA09D] to-[#6D6F6C] shadow-[0_8px_18px_rgba(0,0,0,0.6)] border border-white/25 flex items-end justify-center px-3 pb-1">
              <div className="w-full h-[5px] bg-[#141312] rounded-full shadow-inner" />
            </div>

            {/* Overflow Clipping Mask for Receipt Extrusion */}
            <div className="relative w-[248px] sm:w-[274px] overflow-hidden -mt-1 pt-0.5 pb-4">
              <div
                ref={receiptRef}
                className="relative bg-[#F4F2EC] text-[#14110F] px-5 pt-5 pb-6 shadow-[0_24px_48px_rgba(0,0,0,0.65)] will-change-transform"
              >
                {/* Header */}
                <div className="text-center font-mono-tech text-[10px] tracking-[0.14em] uppercase font-semibold text-[#14110F] pb-3 border-b border-dashed border-[#C7C2B8]">
                  BREWNS COFFEE HOUSE
                </div>

                {/* Product Photo inside Receipt */}
                <div className="my-3.5 h-[132px] w-full flex items-center justify-center bg-[#ECE9E0]/60">
                  {icedMatchaImage && (
                    <img
                      src={icedMatchaImage}
                      alt="Iced Matcha on thermal receipt"
                      className="h-[120px] w-auto object-contain"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                {/* Order Line Details */}
                <div className="space-y-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.04em] border-b border-dashed border-[#C7C2B8] pb-3">
                  <div className="flex justify-between">
                    <span className="text-[#4E4943]">ICED MATCHA</span>
                    <span className="font-semibold">ORDER #0042</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4E4943]">MADE FOR YOU</span>
                    <span>READY IN 4 MIN</span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#78726B]">TOTAL</span>
                    <span className="font-semibold">$5.50</span>
                  </div>
                </div>

                {/* Thank You Copy */}
                <div className="py-3 font-mono-tech text-[8.5px] uppercase tracking-[0.05em] text-[#5C564F] leading-relaxed border-b border-dashed border-[#C7C2B8]">
                  <div>THANK YOU FOR CHOOSING BREWNS!</div>
                  <div>SEE YOU SOON</div>
                </div>

                {/* Skip the line + Inline CTA */}
                <div className="py-3.5 flex items-center justify-between gap-2">
                  <div className="font-display text-[17px] leading-[1.02] uppercase text-[#14110F]">
                    SKIP THE LINE.
                    <br />
                    ORDER AHEAD.
                  </div>
                  <button
                    type="button"
                    onClick={onOrderNow}
                    className="inline-flex items-center gap-1 bg-[#14110F] hover:bg-[#3A2416] text-white font-mono-tech text-[9.5px] uppercase tracking-[0.06em] px-2.5 py-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>ORDER NOW</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Crisp UPC Thermal Barcode */}
                <div className="pt-2 flex flex-col items-center">
                  <div className="flex items-stretch justify-center h-[32px] w-full gap-[1.5px]">
                    {bars.map((w, idx) => (
                      <span
                        key={idx}
                        className="bg-[#14110F] inline-block h-full"
                        style={{ width: `${w * 1.4}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono-tech text-[8px] tracking-[0.28em] text-[#6B645C] mt-1">
                    013903180056
                  </span>
                </div>

                {/* Serrated bottom edge */}
                <div className="absolute left-0 right-0 -bottom-[9px] h-[10px] receipt-serrated" />
              </div>
            </div>
          </div>

          {/* Right Spacer on Desktop */}
          <div className="hidden lg:block lg:col-span-4" />
        </div>

        {/* Bottom-Right Editorial Copy + CTA */}
        <div className="flex justify-end">
          <div className="max-w-[390px]">
            <p className="font-mono-tech text-[11px] leading-[1.65] uppercase tracking-[0.04em] text-[#EFECE6] mb-5">
              WE WORK TO ONE SCHEDULE: YOURS. ORDER AHEAD AND YOUR CUP IS POURED TO MEET YOU. NOT TO SIT WAITING, FAST BECAUSE IT&apos;S TIMED TO YOU, NOT BECAUSE IT&apos;S RUSHED.
            </p>
            <button
              type="button"
              onClick={onOrderNow}
              className="group inline-flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-white hover:text-[#DFB995] transition-colors cursor-pointer"
            >
              <span className="underline underline-offset-4">ORDER RIGHT NOW</span>
              <span className="w-5 h-5 bg-white text-[#14110F] group-hover:bg-[#DFB995] flex items-center justify-center transition-colors">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
