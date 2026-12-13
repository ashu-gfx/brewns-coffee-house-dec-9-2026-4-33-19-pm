import React from 'react';
import { ArrowUpRight, X } from 'lucide-react';

export interface InfoModalContent {
  kicker: string;
  title: string;
  body: string[];
  specs?: { label: string; value: string }[];
  ctaLabel?: string;
  onCta?: () => void;
}

interface InfoModalProps {
  content: InfoModalContent | null;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ content, onClose }) => {
  if (!content) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-[560px] bg-[#140B06] text-[#F5F2ED] border border-white/15 p-6 md:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#9A8E85] mb-2">
              {content.kicker}
            </p>
            <h3 className="font-display text-3xl md:text-4xl uppercase leading-[0.94]">
              {content.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 border border-white/15 flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 font-mono-tech text-[11px] leading-[1.7] uppercase text-[#DCD6CE]">
          {content.body.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {content.specs && content.specs.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {content.specs.map((s) => (
              <div key={s.label}>
                <div className="font-mono-tech text-[9.5px] uppercase text-[#8C827A]">
                  {s.label}
                </div>
                <div className="font-mono-tech text-[11px] uppercase text-white mt-0.5">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {content.ctaLabel && content.onCta && (
          <div className="mt-7 pt-5 border-t border-white/10 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                content.onCta?.();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#14110F] hover:bg-[#DFB995] font-mono-tech text-[11px] uppercase tracking-[0.06em] transition-colors cursor-pointer"
            >
              <span>{content.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
