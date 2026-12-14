import { Mail, MapPin } from "lucide-react";

const COPYRIGHT_YEAR = 2026;

const informationLinks = [
  "About us",
  "Careers",
  "FAQs",
  "Returns / Exchanges",
  "Contact us",
  "Privacy policy",
];

export default function StorefrontFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-white text-zinc-900">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-8 lg:px-8">
        <section aria-labelledby="footer-information">
          <h2 id="footer-information" className="sr-only">
            Information
          </h2>
          <ul className="space-y-4">
            {informationLinks.map((label) => (
              <li
                key={label}
                className="text-sm font-medium uppercase tracking-wide"
              >
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="footer-signup" className="space-y-5">
          <h2
            id="footer-signup"
            className="text-sm font-semibold uppercase tracking-[0.24em]"
          >
            Sign up and save
          </h2>
          <div className="flex items-center justify-between border-b border-zinc-900 pb-2 text-sm text-zinc-600">
            <span>Enter your email</span>
            <Mail size={20} aria-hidden="true" />
          </div>
          <p className="text-sm text-zinc-700">
            Instagram <span className="px-1">·</span> Facebook{" "}
            <span className="px-1">·</span> YouTube
          </p>
        </section>

        <section aria-labelledby="footer-service" className="space-y-4">
          <h2
            id="footer-service"
            className="text-sm font-semibold uppercase tracking-[0.24em]"
          >
            Customer service
          </h2>
          <p className="text-sm underline underline-offset-4">
            Email <span className="px-1">|</span> WhatsApp
          </p>
          <p className="text-sm text-zinc-700">
            Contact us at 0300-0000000
          </p>
          <p className="text-sm text-zinc-700 flex flex-col">
            09:00 AM to 09:00 PM (PST)
            <span>Monday - Saturday</span>
          </p>
        </section>

        <section aria-labelledby="footer-location" className="space-y-4">
          <h2
            id="footer-location"
            className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em]"
          >
            <MapPin size={17} aria-hidden="true" />
            Store location
          </h2>
          <p className="text-sm text-zinc-700">Pakistan</p>
          <p className="text-sm text-zinc-700">Currency: PKR</p>
        </section>
      </div>

      <div className="border-t border-zinc-100 px-4 py-5 text-center text-xs text-zinc-600">
        © {COPYRIGHT_YEAR} Raha. All rights reserved.
      </div>
    </footer>
  );
}
