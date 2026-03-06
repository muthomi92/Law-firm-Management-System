import { motion, AnimatePresence } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar"; // your navbar component

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

const pageTransition = {
  duration: 0.5,
  ease: "easeInOut",
};

export default function RootLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}           // key changes → triggers exit/enter
          initial="initial"
          animate="animate"
          exit="exit"
          variants={pageVariants}
          transition={pageTransition}
          className="pt-20"                 // offset for fixed navbar
        >
          <Outlet />                        // renders child routes (About, Services, etc.)
        </motion.main>
      </AnimatePresence>
    </div>
  );
}