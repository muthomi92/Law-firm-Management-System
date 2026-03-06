import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import {
  FaBalanceScale,
  FaGavel,
  FaHome,
  FaBuilding,
  FaUserTie,
  FaFileContract,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Services() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(true);

  const services = [
    { title: "Criminal Defense", icon: <FaGavel /> },
    { title: "Family Law", icon: <FaUserTie /> },
    { title: "Corporate Law", icon: <FaBuilding /> },
    { title: "Real Estate Law", icon: <FaHome /> },
    { title: "Immigration Law", icon: <FaFileContract /> },
    { title: "Personal Injury", icon: <FaBalanceScale /> },
  ];

  return (
    <div style={{ background: darkMode ? "#0f172a" : "#f8fafc" }}>
      <Navbar />

      {/* Dark Mode Toggle */}
      <div style={styles.toggleContainer}>
        <button
          onClick={() => setDarkMode(!darkMode)}
          style={styles.toggleButton}
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      {/* HERO */}
      <section
        style={{
          ...styles.hero,
          color: darkMode ? "#fff" : "#0f172a",
        }}
      >
        <h1 style={styles.heroTitle}>Our Practice Areas</h1>
        <div style={styles.divider}></div>
        <p style={styles.heroSubtitle}>
          Excellence. Integrity. Results. We provide tailored legal solutions
          for individuals and corporations.
        </p>
      </section>

      {/* SERVICES */}
      <section style={styles.container}>
        <div style={styles.grid}>
          {services.map((service, index) => (
            <motion.div
              key={index}
              style={{
                ...styles.card,
                background: darkMode
                  ? "rgba(255,255,255,0.05)"
                  : "#ffffff",
                color: darkMode ? "#fff" : "#0f172a",
              }}
              whileHover={{ scale: 1.05 }}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <div style={styles.icon}>{service.icon}</div>
              <h3>{service.title}</h3>
              <p style={styles.description}>
                Strategic legal representation backed by years of experience.
              </p>

              <button
                style={styles.button}
                onClick={() => navigate(`/services/${service.title}`)}
              >
                Book Consultation
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

const styles = {
  toggleContainer: {
    textAlign: "right" as const,
    padding: "20px 40px",
  },

  toggleButton: {
    padding: "8px 18px",
    borderRadius: "20px",
    border: "none",
    background: "#d4af37",
    cursor: "pointer",
    fontWeight: "bold",
  },

  hero: {
    minHeight: "60vh",
    background:
      "linear-gradient(to right, #0f2027, #203a43, #2c5364)",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center" as const,
    padding: "80px 20px",
  },

  heroTitle: {
    fontSize: "3rem",
    fontWeight: "bold",
  },

  divider: {
    width: "80px",
    height: "4px",
    background: "#d4af37",
    margin: "20px 0",
  },

  heroSubtitle: {
    maxWidth: "600px",
    fontSize: "1.1rem",
  },

  container: {
    padding: "80px 40px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "30px",
  },

  card: {
    padding: "40px",
    borderRadius: "20px",
    backdropFilter: "blur(15px)",
    boxShadow: "0 15px 35px rgba(0,0,0,0.2)",
    textAlign: "center" as const,
  },

  icon: {
    fontSize: "40px",
    marginBottom: "15px",
    color: "#d4af37",
  },

  description: {
    margin: "10px 0 20px 0",
    fontSize: "0.95rem",
  },

  button: {
    padding: "10px 20px",
    borderRadius: "25px",
    border: "none",
    background: "#d4af37",
    cursor: "pointer",
    fontWeight: "bold",
  },
};