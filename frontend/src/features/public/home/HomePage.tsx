import HeroSection from "./components/HeroSection";
import FeaturedMachines from "./components/FeaturedMachines";
import HowItWorks from "./components/HowItWorks";
import CallToAction from "./components/CallToAction";

import { usePageTitle } from '../../../utils/usePageTitle';

function HomePage() {
  usePageTitle("Home");
  return (
    <>
      <HeroSection />
      <FeaturedMachines />
      <HowItWorks />
      <CallToAction />
    </>
  );
}

export default HomePage;