import Contact from "@/components/Contact";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Contact Us - silverlobster Restaurant | Get in Touch",
  description: "Contact silverlobster Restaurant for inquiries, reservations, or feedback. We're here to serve you with the best dining experience.",
  keywords: "contact, restaurant contact, customer service, inquiries, reservations",
  openGraph: {
    title: "Contact Us - silverlobster Restaurant",
    description: "Get in touch with us for inquiries, reservations, or feedback.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const ContactPage = () => {
  return (
    <main>
      <Contact />
    </main>
  );
};

export default ContactPage;
