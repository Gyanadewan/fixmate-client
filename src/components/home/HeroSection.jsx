
"use client";

import { motion } from "framer-motion";
import {
  FaSearch,
  FaArrowRight,
  FaStar,
  FaBolt,
  FaTools,
  FaBroom,
  FaCheckCircle,
} from "react-icons/fa";

const services = [
  { name: "Mobile Repair", icon: FaTools, color: "text-blue-400" },
  { name: "Laptop Repair", icon: FaTools, color: "text-purple-400" },
  { name: "AC Repair", icon: FaBolt, color: "text-cyan-400" },
  { name: "Electrical", icon: FaBolt, color: "text-yellow-400" },
  { name: "Plumbing", icon: FaTools, color: "text-green-400" },
  { name: "Appliance Repair", icon: FaTools, color: "text-pink-400" },
];

const HeroBanner = () => {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-8">
      <div className="relative mx-auto min-h-[620px] max-w-7xl overflow-hidden rounded-[32px] bg-[#101827]">

        {/* Background Image */}
        <motion.div
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=1920&q=85')",
          }}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101827]/95 via-[#101827]/85 to-[#101827]/40" />

        {/* Gradient Decoration */}
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-purple-600/20 blur-[120px]" />

        <div className="relative z-10 grid min-h-[620px] items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:px-16">

          {/* Left Content */}
          <div className="max-w-2xl text-white">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-xl"
            >
              <FaCheckCircle className="text-green-400" />
              Your Trusted Home Service Partner
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Your Home
              <br />
              Deserves The
              <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Best Care.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 max-w-xl text-base leading-8 text-gray-300 sm:text-lg"
            >
              From quick repairs to complete home maintenance,
              find skilled professionals you can trust.
              Quality service is just one search away.
            </motion.p>

            {/* Search Bar */}
            <motion.form
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              action="/services"
              method="GET"
              className="mt-9 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-black/20 sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-4">
                <FaSearch className="shrink-0 text-xl text-indigo-600" />
                <input
                  type="search"
                  name="search"
                  placeholder="What service do you need?"
                  className="w-full py-4 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
                  aria-label="Search services"
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 font-bold text-white transition duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
              >
                Find Services
                <FaArrowRight />
              </button>
            </motion.form>

            {/* Popular Searches */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-7"
            >
              <p className="mb-3 text-sm text-gray-300">
                Popular searches:
              </p>

              <div className="flex flex-wrap gap-3">
                {services.map((service) => (
                  <a
                    key={service.name}
                    href={`/services?search=${encodeURIComponent(service.name)}`}
                    className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-md transition hover:border-indigo-400 hover:bg-indigo-600/40"
                  >
                    <service.icon className={service.color} />
                    {service.name}
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Floating Cards */}
          <div className="relative hidden h-[430px] items-center justify-center lg:flex">

            {/* Main Image Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="relative h-[360px] w-[300px] overflow-hidden rounded-[28px] border border-white/20 shadow-2xl shadow-black/40"
            >
              <img
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=700&q=85"
                alt="Professional home service"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-5 text-white">
                <p className="text-sm text-gray-300">Professional Services</p>
                <h3 className="mt-1 text-2xl font-bold">
                  Expert Home Care
                </h3>
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <FaStar className="text-yellow-400" />
                  4.9/5 Customer Rating
                </div>
              </div>
            </motion.div>

            {/* Floating Card 1 */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-8 top-12 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 text-white shadow-xl backdrop-blur-xl"
            >
              <div className="rounded-xl bg-yellow-400/20 p-3 text-yellow-400">
                <FaBolt size={22} />
              </div>
              <div>
                <p className="font-bold">Electrical</p>
                <p className="text-xs text-gray-300">Expert Technicians</p>
              </div>
            </motion.div>

            {/* Floating Card 2 */}
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-5 bottom-16 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 text-white shadow-xl backdrop-blur-xl"
            >
              <div className="rounded-xl bg-green-400/20 p-3 text-green-400">
                <FaCheckCircle size={22} />
              </div>
              <div>
                <p className="font-bold">Trusted Experts</p>
                <p className="text-xs text-gray-300">Quality Guaranteed</p>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
