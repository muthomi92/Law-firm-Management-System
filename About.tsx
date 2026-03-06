import AboutImage from "../assets/image.jpg"; // ← make sure extension is correct (.png / .jpg etc.)

export default function About() {
  return (
    <section id="about" className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto relative flex flex-col md:flex-row items-center gap-10 lg:gap-16">
        
        {/* Left: Text content */}
        <div className="md:w-1/2 bg-white/90 backdrop-blur-sm p-8 rounded-xl shadow-lg z-10 md:relative">
          <h3 className="text-[#d4af37] uppercase text-sm tracking-wider font-semibold mb-3">
            About Our Firm
          </h3>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-5 leading-tight">
            Excellence. Integrity. Results.
          </h2>
          <p className="text-gray-700 leading-relaxed mb-5">
            Established to serve with distinction, our law firm has grown into a trusted legal partner for
            individuals, corporations, and institutions across Kenya. From our offices in Westlands, Nairobi,
            we provide strategic, ethical, and results-driven legal representation.
          </p>
          <p className="text-gray-700 leading-relaxed mb-8">
            Our approach combines deep legal expertise with a practical understanding of our clients’ needs.
            We pride ourselves on clear communication, confidentiality, and unwavering commitment to protecting
            our clients’ interests.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-6 sm:gap-10">
            <div>
              <p className="text-[#d4af37] font-bold text-2xl">15+</p>
              <p className="text-gray-600 text-sm">Years Experience</p>
            </div>
            <div>
              <p className="text-[#d4af37] font-bold text-2xl">500+</p>
              <p className="text-gray-600 text-sm">Cases Handled</p>
            </div>
            <div>
              <p className="text-[#d4af37] font-bold text-2xl">98%</p>
              <p className="text-gray-600 text-sm">Client Satisfaction</p>
            </div>
            <div>
              <p className="text-[#d4af37] font-bold text-2xl">24/7</p>
              <p className="text-gray-600 text-sm">Client Support</p>
            </div>
          </div>
        </div>

        {/* Right: Image */}
        <div className="md:w-1/2 relative order-first md:order-last">
          <img
            src={AboutImage}
            alt="Our law firm team / Managing Partner"
            className="w-full h-auto rounded-xl shadow-2xl object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
        </div>
      </div>
    </section>
  );
}