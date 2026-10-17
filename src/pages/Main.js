import { useEffect, useState } from "react";
import Line from "../components/Line";
import Warning from "../components/Warning";
import Space from "../components/Space";
import Blink from "../components/Blink";

function Main() {
  const [scrollPercent, setScrollPercent] = useState(0);

  // Scroll to BPM
  useEffect(() => {
    const updateScroll = () => {
      const offset = window.innerHeight * 2; // 200vh

      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight - offset;

      const scrollPosition = window.scrollY - offset;

      const progress =
        scrollableHeight > 0 ? scrollPosition / scrollableHeight : 0;

      setScrollPercent(Math.min(1, Math.max(0, progress)));
    };

    updateScroll();

    window.addEventListener("scroll", updateScroll, {
      passive: true,
    });

    window.addEventListener("resize", updateScroll);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  let bpm = scrollPercent * 600;

  if (scrollPercent > 0.999) {
    bpm = -1;
  }

  return (
    <div className="Main">
      <Warning />
      <Line bpm={bpm} />
      <Space heightSize={5000} />
      <Blink speed={1} rate={5} /> 
      {/* LINK TO BPM ^ */}
    </div>
  );
}

export default Main;
