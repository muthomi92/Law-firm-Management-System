import { motion } from "framer-motion";
import { fadeUp } from "../utils/animations";

const WhyChooseUs = () => {
  return (
    <section className="py-28 bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <h2 className="text-4xl font-serif font-bold mb-6">
            Why Choose Our Firm
          </h2>

          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            We combine deep legal expertise with strategic thinking
            and client-centered service. Every case is handled with
            precision, confidentiality, and integrity.
          </p>

          <ul className="space-y-4">
            <li>✔ Strategic Case Planning</li>
            <li>✔ Transparent Communication</li>
            <li>✔ Proven Track Record</li>
          </ul>
        </motion.div>

        <motion.img
          src="/law-office.jpg"
          className="rounded-2xl shadow-2xl hover:scale-105 transition duration-500"
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        />
      </div>
    </section>
  );
};

export default WhyChooseUs;