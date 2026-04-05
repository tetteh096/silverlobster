import React from "react";
import Image from "next/image";
import Link from "next/link";

const inputClass = "w-full py-4 px-5 rounded-2xl border-2 border-gray-100 bg-[#F9FAFB] placeholder:text-gray-400 text-[#1C274C] text-base sm:text-lg font-medium outline-none transition-all duration-200 focus:border-[#16a34a] focus:bg-white focus:shadow-[0_0_0_4px_rgba(22,163,74,0.08)]";
const labelClass = "block text-sm font-black uppercase tracking-[0.15em] text-[#16a34a] mb-2.5";

const Contact = () => {
  return (
    <>
      {/* Hero */}
      <div className="relative w-full h-[280px] sm:h-[360px] lg:h-[440px] overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Contact Us"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70"></div>
        </div>
        <div className="relative z-10 h-full flex flex-col items-center justify-center pt-20 text-center px-4">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37] mb-4">We'd Love to Hear From You</span>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white drop-shadow-2xl mb-4" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
            Get In Touch
          </h1>
          <p className="text-white/70 text-base sm:text-lg font-light max-w-xl">
            Questions, feedback or a special request — we're always here for you.
          </p>
          <div className="flex items-center gap-2 mt-6 text-sm">
            <Link href="/" className="text-white/60 hover:text-[#D4AF37] transition-colors">Home</Link>
            <span className="text-white/30">/</span>
            <span className="text-white/90 font-semibold">Contact</span>
          </div>
        </div>
      </div>

      <section className="py-16 sm:py-24 bg-[#F9FAFB]">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">

          {/* Section heading */}
          <div className="text-center mb-14">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37]">Silver Lobster Restaurant</span>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#16a34a] mt-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>Contact Us</h2>
            <div className="w-16 h-1 bg-[#D4AF37] rounded-full mx-auto mt-4"></div>
          </div>

          <div className="flex flex-col xl:flex-row gap-8">

            {/* Left info panel */}
            <div className="xl:w-[340px] flex-shrink-0 flex flex-col gap-6">

              {/* Info card */}
              <div className="bg-[#16a34a] rounded-[32px] p-8 text-white shadow-[0_20px_50px_rgba(22,163,74,0.25)]">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-6 block">Contact Information</span>
                <h3 className="text-3xl font-bold mb-8 leading-tight" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                  Reach Us<br />Anytime
                </h3>

                <div className="flex flex-col gap-6">
                  {/* Phone */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Phone</p>
                      <p className="text-sm font-semibold text-white leading-relaxed">0241175180<br />0241175835<br />0241175927</p>
                    </div>
                  </div>

                  {/* Hours */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Hours</p>
                      <p className="text-sm font-semibold text-white">Mon – Sun<br />8:00 AM – 10:00 PM</p>
                    </div>
                  </div>

                  {/* WhatsApp */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-[#D4AF37]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">WhatsApp</p>
                      <p className="text-sm font-semibold text-white">0241175180</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-5 h-5 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Email</p>
                      <p className="text-sm font-semibold text-white">info@silverlobster.com</p>
                    </div>
                  </div>
                </div>

                {/* Decorative dots */}
                <div className="flex gap-2 mt-10">
                  <div className="w-8 h-1.5 rounded-full bg-[#D4AF37]"></div>
                  <div className="w-2 h-1.5 rounded-full bg-white/20"></div>
                  <div className="w-2 h-1.5 rounded-full bg-white/20"></div>
                </div>
              </div>
            </div>

            {/* Right form panel */}
            <div className="flex-1 bg-white rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.06)] p-8 sm:p-10 xl:p-12 border border-gray-100">
              <h3 className="text-3xl sm:text-4xl font-bold text-[#1C274C] mb-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>Send us a Message</h3>
              <p className="text-sm text-gray-400 mb-10">Fill in the form below and we'll get back to you shortly.</p>

              <form className="flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="w-full">
                    <label htmlFor="firstName" className={labelClass}>First Name <span className="text-red-500">*</span></label>
                    <input type="text" name="firstName" id="firstName" placeholder="e.g. Kofi" className={inputClass} />
                  </div>
                  <div className="w-full">
                    <label htmlFor="lastName" className={labelClass}>Last Name <span className="text-red-500">*</span></label>
                    <input type="text" name="lastName" id="lastName" placeholder="e.g. Mensah" className={inputClass} />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="w-full">
                    <label htmlFor="subject" className={labelClass}>Subject</label>
                    <input type="text" name="subject" id="subject" placeholder="What's this about?" className={inputClass} />
                  </div>
                  <div className="w-full">
                    <label htmlFor="phone" className={labelClass}>Phone</label>
                    <input type="text" name="phone" id="phone" placeholder="0XX XXX XXXX" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>Message</label>
                  <textarea
                    name="message"
                    id="message"
                    rows={5}
                    placeholder="Write your message here..."
                    className={inputClass + " resize-none"}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 font-black text-sm uppercase tracking-widest text-white bg-[#16a34a] hover:bg-[#15803d] py-4 px-10 rounded-2xl transition-all duration-300 hover:shadow-[0_10px_30px_rgba(22,163,74,0.3)] hover:-translate-y-0.5 active:scale-95"
                >
                  Send Message
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
