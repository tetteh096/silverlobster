"use client";

import React, { useState } from "react";
import Image from "next/image";

const WHATSAPP_NUMBER = "233594556984";
const DEFAULT_MESSAGE = "Hi! I'd like to order or ask about your menu.";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function WhatsAppChat() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  const sendToWhatsApp = () => {
    const text = message.trim() || DEFAULT_MESSAGE;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setMessage("");
    setOpen(false);
  };

  return (
    <>
      {/* Chat panel */}
      <div
        className={`fixed bottom-24 right-4 sm:right-6 z-[9999] w-[340px] max-w-[calc(100vw-2rem)] transition-all duration-300 ease-out ${
          open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
        role="dialog"
        aria-label="WhatsApp chat"
      >
        <div className="rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.18)] border border-white/20">

          {/* Header */}
          <div className="bg-[#16a34a] px-5 py-4 flex items-center gap-3.5 relative">
            {/* Online indicator */}
            <div className="relative flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-md p-0.5">
                <Image
                  src="/images/Logo-Silver-Lobster-150x150.png"
                  alt="Silver Lobster"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#D4AF37] border-2 border-[#16a34a] rounded-full"></span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-white text-sm tracking-wide">Silver Lobster</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse"></span>
                <p className="text-white/80 text-[11px] font-medium">Typically replies within minutes</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/25 text-white transition-colors flex-shrink-0"
              aria-label="Close chat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat background pattern */}
          <div className="bg-[#ECE5DD] px-4 pt-4 pb-3">
            {/* Greeting bubble */}
            <div className="flex items-end gap-2 mb-4">
              <div className="w-7 h-7 rounded-full bg-white overflow-hidden flex-shrink-0 shadow-sm">
                <Image src="/images/Logo-Silver-Lobster-150x150.png" alt="" width={28} height={28} className="object-contain w-full h-full" />
              </div>
              <div className="bg-white rounded-[18px] rounded-bl-[4px] px-4 py-3 shadow-sm max-w-[85%]">
                <p className="text-[#1C274C] text-sm leading-relaxed">
                  👋 Hello! Welcome to <strong>Silver Lobster</strong>. Send us a message — we'd love to help with orders or any questions!
                </p>
                <p className="text-gray-400 text-[10px] mt-1.5 text-right">Just now</p>
              </div>
            </div>

            {/* Input area */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendToWhatsApp(); } }}
                placeholder={DEFAULT_MESSAGE}
                rows={3}
                className="w-full px-4 pt-3 pb-2 text-sm text-[#1C274C] placeholder-gray-300 focus:outline-none resize-none"
                aria-label="Your message"
              />
              <div className="flex items-center justify-between px-3 pb-3 pt-1 border-t border-gray-50">
                <p className="text-[10px] text-gray-300 font-medium">Press Enter to send</p>
                <button
                  onClick={sendToWhatsApp}
                  className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_4px_14px_rgba(37,211,102,0.4)] active:scale-95"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Send
                </button>
              </div>
            </div>

            <p className="text-center text-[10px] text-gray-400 mt-3 mb-1">
              🔒 End-to-end encrypted by WhatsApp
            </p>
          </div>
        </div>

        {/* Triangle pointer */}
        <div className="absolute -bottom-2 right-8 w-4 h-4 bg-[#ECE5DD] rotate-45 shadow-sm"></div>
      </div>

      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-4 sm:right-6 z-[9998] w-14 h-14 rounded-full bg-[#25D366] text-white shadow-[0_8px_25px_rgba(37,211,102,0.5)] hover:shadow-[0_12px_35px_rgba(37,211,102,0.6)] hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center"
        aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
      >
        <div className={`transition-all duration-300 ${open ? 'rotate-0 scale-100' : 'rotate-0 scale-100'}`}>
          {open ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <WhatsAppIcon className="w-7 h-7" />
          )}
        </div>
      </button>

      {/* Pulse ring on button (only when closed) */}
      {!open && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-[9997] w-14 h-14 rounded-full bg-[#25D366]/30 animate-ping pointer-events-none"></div>
      )}
    </>
  );
}
