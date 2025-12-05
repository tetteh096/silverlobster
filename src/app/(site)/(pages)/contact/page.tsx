import Contact from "@/components/Contact";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Contact Us - smartsale Restaurant | Get in Touch",
  description: "Contact smartsale Restaurant for inquiries, reservations, or feedback. We're here to serve you with the best dining experience.",
  keywords: "contact, restaurant contact, customer service, inquiries, reservations",
  openGraph: {
    title: "Contact Us - smartsale Restaurant",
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
