import { useEffect, useState } from "react";
import Line from "../components/Line";
import Warning from "../components/Warning";
import Space from "../components/Space";

function Main() {
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const progress =
        scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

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

  if (scrollPercent > 1) {
    bpm = 0;
  }

  return (
    <div className="Main">
      <Warning />
      <Line bpm={bpm} />
      <Space heightSize={1000} />
    </div>
  );
}

export default Main;
