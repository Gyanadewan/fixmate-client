
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn,
  FaArrowRight,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaTools,
} from "react-icons/fa";

const Footer = () => {
  const quickLinks = [
    { name: "Home", href: "/" },
    { name: "Services", href: "/services" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const serviceLinks = [
    "Plumbing",
    "Electrical Repair",
    "Home Cleaning",
    "AC Repair",
    "Painting",
  ];

  const socialLinks = [
    { icon: FaFacebookF, href: "https://facebook.com", label: "Facebook" },
    { icon: FaInstagram, href: "https://instagram.com", label: "Instagram" },
    { icon: FaTwitter, href: "https://twitter.com", label: "Twitter" },
    { icon: FaLinkedinIn, href: "https://linkedin.com", label: "LinkedIn" },
  ];

  return (
    <footer className="relative mt-20 overflow-hidden bg-[#0B1120] text-gray-300">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-indigo-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 pt-16 lg:px-8">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-xl text-white shadow-lg shadow-indigo-500/20">
                <FaTools />
              </div>

              <span className="text-2xl font-extrabold text-white">
                Fix<span className="text-indigo-400">Mate</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-gray-400">
              Your trusted partner for all home service needs.
              We connect you with skilled professionals to make
              your everyday life easier.
            </p>

            {/* Social Icons */}
            <div className="mt-7 flex gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-gray-300 transition duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-7 text-lg font-bold text-white">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm transition duration-300 hover:pl-2 hover:text-indigo-400"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-7 text-lg font-bold text-white">
              Our Services
            </h3>

            <ul className="space-y-4">
              {serviceLinks.map((service) => (
                <li key={service}>
                  <Link
                    href={`/services?search=${encodeURIComponent(service)}`}
                    className="text-sm transition duration-300 hover:pl-2 hover:text-indigo-400"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-7 text-lg font-bold text-white">
              Contact Us
            </h3>

            <ul className="space-y-5">
              <li className="flex items-start gap-4">
                <FaMapMarkerAlt className="mt-1 shrink-0 text-indigo-400" />
                <span className="text-sm leading-6">
                  Bangladesh
                </span>
              </li>

              <li className="flex items-center gap-4">
                <FaPhoneAlt className="shrink-0 text-indigo-400" />
                <a
                  href="tel:+8801000000000"
                  className="text-sm transition hover:text-indigo-400"
                >
                  +880 1000-000000
                </a>
              </li>

              <li className="flex items-center gap-4">
                <FaEnvelope className="shrink-0 text-indigo-400" />
                <a
                  href="mailto:support@fixmate.com"
                  className="break-all text-sm transition hover:text-indigo-400"
                >
                  support@fixmate.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-white/10 py-7 text-center sm:flex-row sm:text-left">

          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} FixMate. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <Link
              href="/privacy-policy"
              className="transition hover:text-indigo-400"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition hover:text-indigo-400"
            >
              Terms & Conditions
            </Link>
          </div>

          <p className="text-sm text-gray-500">
            Made with ❤️ for your home.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
