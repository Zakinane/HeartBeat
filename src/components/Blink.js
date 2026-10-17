
import { useEffect, useRef } from "react";
import "./Blink.css";

const DEFAULT_RATE = 1;
const DEFAULT_SPEED = 1;

const BLINK_DURATION = 800;
const AVERAGE_DELAY = 30000;

const CLOSE_END = 0.4;
const OPEN_START = 0.6;

// Calculate the opening size throughout the blink.
function getOpeningProgress(progress) {
  if (progress < CLOSE_END) {
    return 1 - progress / CLOSE_END;
  }

  if (progress < OPEN_START) {
    return 0;
  }

  return (progress - OPEN_START) / (1 - OPEN_START);
}

function createMask(opening) {
  const height = Math.max(opening * 100, 0.01);

  return `radial-gradient(
    ellipse 150vw ${height}vh at center,
    transparent 0%,
    transparent 40%,
    rgba(0, 0, 0, 0.03) 50%,
    rgba(0, 0, 0, 0.12) 60%,
    rgba(0, 0, 0, 0.35) 72%,
    rgba(0, 0, 0, 0.7) 85%,
    black 100%
  )`;
}

function updateOverlay(overlay, opening) {
  if (!overlay) return;

  overlay.style.opacity = "1";

  if (opening <= 0) {
    overlay.style.maskImage = "none";
    overlay.style.webkitMaskImage = "none";
    return;
  }

  const mask = createMask(opening);

  overlay.style.maskImage = mask;
  overlay.style.webkitMaskImage = mask;
}

function resetOverlay(overlay) {
  if (!overlay) return;

  overlay.style.opacity = "0";
  overlay.style.maskImage = "none";
  overlay.style.webkitMaskImage = "none";
}

export default function Blink({
  rate = DEFAULT_RATE,
  speed = DEFAULT_SPEED,
}) {
  const overlayRef = useRef(null);

  useEffect(() => {
    if (rate <= 0 || speed <= 0) return;

    let timeoutId;
    let animationFrame;
    let active = true;

    function getRandomDelay() {
      return (AVERAGE_DELAY / rate) * (0.5 + Math.random());
    }

    function animateBlink() {
      const startTime = performance.now();
      const duration = BLINK_DURATION / speed;

      function animateFrame(now) {
        if (!active) return;

        const progress = Math.min(
          (now - startTime) / duration,
          1
        );

        const opening = getOpeningProgress(progress);

        updateOverlay(overlayRef.current, opening);

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animateFrame);
        } else {
          resetOverlay(overlayRef.current);
        }
      }

      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(animateFrame);
    }

    function scheduleNextBlink() {
      timeoutId = setTimeout(() => {
        if (!active) return;

        animateBlink();
        scheduleNextBlink();
      }, getRandomDelay());
    }

    function startBlinking() {
      timeoutId = setTimeout(() => {
        if (!active) return;

        animateBlink();
        scheduleNextBlink();
      }, getRandomDelay());
    }

    startBlinking();

    return function cleanupBlink() {
      active = false;
      clearTimeout(timeoutId);
      cancelAnimationFrame(animationFrame);
      resetOverlay(overlayRef.current);
    };
  }, [rate, speed]);

  return (
    <div
      ref={overlayRef}
      className="blink-overlay"
      aria-hidden="true"
    />
  );
}
