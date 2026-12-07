import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/store-queries";
import { StoreShell } from "@/components/store/StoreShell";
import { ContactForm } from "@/components/store/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Private Concierge",
  description:
    "Connect with the ZEXORA PERFUME flagship boutique and private fragrance concierge.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <StoreShell>
      <section className="bg-[#101010] text-[#F8F5EF] py-16 lg:py-22 px-6 border-b border-[#C8A96B]/25">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <span className="text-[11px] uppercase tracking-[0.32em] text-[#C8A96B]">
            Client Concierge
          </span>
          <h1 className="font-luxury text-4xl sm:text-5xl text-white">
            Private Consultation & Inquiries
          </h1>
          <p className="text-sm sm:text-base text-[#E8DFD2]/80 max-w-xl mx-auto">
            Whether seeking bespoke scent pairing, wedding coffrets, or parcel assistance, our fragrance specialists are at your service.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#101010] text-[#F8F5EF] p-8 sm:p-10 border border-[#C8A96B]/30 space-y-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.28em] text-[#C8A96B]">
                Flagship Salon
              </span>
              <h2 className="font-luxury text-2xl text-white mt-1">
                {settings.brandName}
              </h2>
            </div>

            <div className="space-y-5 text-sm text-[#E8DFD2]/85">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C8A96B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#C8A96B] mb-0.5">
                    Boutique Address
                  </p>
                  <p>{settings.contactAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C8A96B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#C8A96B] mb-0.5">
                    Telephone
                  </p>
                  <p>{settings.contactPhone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#C8A96B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#C8A96B] mb-0.5">
                    Concierge Email
                  </p>
                  <p>{settings.contactEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C8A96B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#C8A96B] mb-0.5">
                    Salon Hours
                  </p>
                  <p>{settings.boutiqueHours}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </section>
    </StoreShell>
  );
}
