import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";          // ← runtime value
import type { User } from "firebase/auth";  
import { auth } from "./firebase";  // ← adjust path if your file is named/located differently                 // ← type only (this fixes the error)

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Testimonials from "./components/Testimonials";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import WhyChooseUs from "./components/WhyChooseUs";
import Services from "./components/Services";

// Pages
import Login from "./pages/login";
import Signup from "./pages/Signup";

function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Services />
      <Testimonials />
      <WhyChooseUs />
      <Contact />
      <Footer />
    </>
  );
}

function ServiceDetail() {
  return (
    <>
      <Navbar />
      <div style={{ padding: "120px 20px", textAlign: "center" }}>
        <h1>Service Detail Page</h1>
        <p>Detailed information about this service will go here.</p>
      </div>
      <Footer />
    </>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("→ useEffect running - attaching onAuthStateChanged");

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("→ onAuthStateChanged FIRED! User:", currentUser ? currentUser.uid : "null / no user");
      setUser(currentUser);
      setLoading(false);
    });

    console.log("→ Listener attached, waiting for Firebase...");

    return () => {
      console.log("→ Cleaning up auth listener");
      unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div style={{ padding: "200px", textAlign: "center", fontSize: "2rem" }}>
        Loading... (check console for Firebase status)
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services/:name" element={<ServiceDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;