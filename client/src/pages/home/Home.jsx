import { Featured } from "./Featured.jsx";
import { Hero } from "./Hero.jsx";
import { HowItWorks } from "./HowItWorks.jsx";
import { ListYours } from "./ListYours.jsx";
import { ToScale } from "./ToScale.jsx";

export function Home() {
  return (
    <>
      <title>SportNest | Book sports facilities in Dhaka by the hour</title>
      <Hero />
      <Featured />
      <ToScale />
      <HowItWorks />
      <ListYours />
    </>
  );
}
