"use client";

import React, { useState } from "react";
import Image from "next/image";

// Agent configuration
const AGENTS = [
  {
    id: 1,
    name: "Bible",
    role: "Customer Happiness Navigator",
    number: "233543331145",
    image: "/whatsapp/bible-png-1751970960.webp",
    status: "Online",
    message: "Hi Bible, I need help with my order."
  },
  {
    id: 2,
    name: "Dr. Nana Esi",
    role: "MD, Silver Lobster Food Service",
    number: "233208205982",
    image: "/whatsapp/dr-nana-esi-png-1751970724.webp",
    status: "Online",
    message: "Hi Dr. Nana Esi, I have a question."
  },
  {
    id: 3,
    name: "Ewurama",
    role: "Customer Happiness Navigator",
    number: "233594556984",
    image: "/whatsapp/ewurama-profile-picture-png-1751881582.webp",
    status: "Online",
    message: "Hi Ewurama, I'd like to place an order."
  }
];

export default function WhatsAppChat() {
  const [open, setOpen] = useState(false);

  const startChat = (agent: typeof AGENTS[0]) => {
    const text = agent.message;
    const url = `https://wa.me/${agent.number}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  return (
    <>
      {/* Chat panel - opens when button is clicked */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-[9999] w-[320px] max-w-[calc(100vw-3rem)] rounded-2xl bg-white shadow-xl border border-gray-200 overflow-hidden animate-fadeInUp"
          role="dialog"
          aria-label="WhatsApp support agents"
        >
          {/* Header */}
          <div className="bg-[#25D366] px-6 py-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
            {/* Decorative background circle */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <circle cx="50" cy="50" r="40" fill="white" />
              </svg>
            </div>

            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center flex-shrink-0 overflow-hidden p-1 mb-3 shadow-md relative z-10">
              <Image
                src="/images/Logo-Silver-Lobster-150x150.png"
                alt="Silver Lobster"
                width={60}
                height={60}
                className="w-full h-full object-contain"
              />
            </div>

            <h3 className="font-bold text-white text-lg relative z-10 leading-tight">
              Need Help with Your Order? We're Online!
            </h3>

            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
              aria-label="Close chat"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Agents List */}
          <div className="bg-gray-50 max-h-[400px] overflow-y-auto">
            {AGENTS.map((agent) => (
              <div
                key={agent.id}
                onClick={() => startChat(agent)}
                className="group flex items-center gap-3 p-4 hover:bg-white border-b border-gray-100 last:border-0 cursor-pointer transition-colors duration-200"
              >
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                    <Image
                      src={agent.image}
                      alt={agent.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Online Indicator */}
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25D366] border-2 border-white rounded-full"></div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <p className="text-sm font-xs text-gray-500">{agent.role}</p>
                  </div>
                  <h4 className="font-bold text-gray-900 text-base flex items-center gap-1.5">
                    {agent.name}
                    <span className="text-lg">😊</span>
                  </h4>
                  <p className="text-xs font-medium text-[#25D366] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]"></span>
                    {agent.status}
                  </p>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[#25D366]">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gray-100 p-3 text-center text-xs text-gray-500">
            Powered by Silver Lobster Support
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-[9998] w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20BD5A] hover:scale-105 active:scale-95 transition-all flex items-center justify-center animate-bounce-slow"
        aria-label={open ? "Close WhatsApp chat" : "Open WhatsApp chat"}
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        )}
      </button>

      <style jsx global>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out forwards;
        }
        .animate-bounce-slow {
          animation: bounce 3s infinite;
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
}
