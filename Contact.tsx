import { motion } from "framer-motion";
import { fadeUp } from "../utils/animations";

export default function Contact() {
  return (
    <motion.section
      id="contact"
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="py-20 px-6 bg-gray-50"
    >
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12">

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold text-gray-900 heading-font">
            Get In Touch
          </h2>

          <p className="mt-4 text-gray-700">
            Fill out the form below or find us at our Nairobi office.
          </p>

          <form className="mt-6 space-y-4">
            <input
              type="text"
              placeholder="Full Name"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d4af37]"
            />

            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d4af37]"
            />

            <textarea
              placeholder="Your Message"
              className="w-full p-3 border rounded-lg h-32 focus:outline-none focus:ring-2 focus:ring-[#d4af37]"
            />

            <button
              type="submit"
              className="bg-[#d4af37] text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition"
            >
              Send Message
            </button>
          </form>
        </motion.div>

        {/* Google Map */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="h-96 rounded-lg overflow-hidden shadow-md"
        >
          <iframe
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.648307927842!2d36.798957!3d-1.259637!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f172a4e1d9d23%3A0x6c3c0f3a376ce1b3!2sWestlands%2C%20Nairobi%2C%20Kenya!5e0!3m2!1sen!2sus!4v1695298212345!5m2!1sen!2sus"
          />
        </motion.div>

      </div>
    </motion.section>
  );
}