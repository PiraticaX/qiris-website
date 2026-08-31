import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import QuantumAdvantage from "./components/QuantumAdvantage";
import ComparisonSection from "./components/ComparisonSection";
import Technology from "./components/Technology";
import Applications from "./components/Applications";
import VisualStatement from "./components/VisualStatement";
import Research from "./components/Research";
import AionIA from "./components/AionIA";
import Future from "./components/Future";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen bg-ink">
      <Navbar />
      <main>
        <Hero />
        <Intro />
        <QuantumAdvantage />
        <ComparisonSection />
        <Technology />
        <Applications />
        <VisualStatement />
        <Research />
        <AionIA />
        <Future />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
