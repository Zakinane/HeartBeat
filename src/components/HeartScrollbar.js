
import { useEffect, useRef, useState } from "react";
import "./HeartScrollbar.css";

const AUTOPLAY_BASE_SPEED = 1;
const AUTOPLAY_ACCELERATION = 1.002;
const AUTOPLAY_MAX_SPEED = 18;
const DRAG_THRESHOLD = 5;

function HeartScrollbar() {
  const [progress, setProgress] = useState(0);
  const [autoplay, setAutoplay] = useState(false);

  const trackRef = useRef(null);
  const heartRef = useRef(null);

  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startPointerYRef = useRef(0);

  const autoplayRef = useRef(false);
  const speedRef = useRef(AUTOPLAY_BASE_SPEED);
  const frameRef = useRef(null);
  const lastTimeRef = useRef(null);

  function getMaxScroll() {
    return Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }

  function updateScroll() {
    const maxScroll = getMaxScroll();

    setProgress(
      maxScroll > 0
        ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
        : 0
    );
  }

  function scrollToPosition(clientY) {
    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();

    const percentage = Math.max(
      0,
      Math.min(1, (clientY - rect.top) / rect.height)
    );

    window.scrollTo({
      top: percentage * getMaxScroll(),
      behavior: "instant",
    });

    setProgress(percentage);
  }

  function stopAutoplay() {
    autoplayRef.current = false;
    setAutoplay(false);

    speedRef.current = AUTOPLAY_BASE_SPEED;
    lastTimeRef.current = null;

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }

  function autoplayFrame(timestamp) {
    if (!autoplayRef.current) return;

    const previousTime = lastTimeRef.current ?? timestamp;
    const deltaTime = Math.min(timestamp - previousTime, 50);

    lastTimeRef.current = timestamp;

    const maxScroll = getMaxScroll();

    if (window.scrollY >= maxScroll - 1) {
      stopAutoplay();
      updateScroll();
      return;
    }

    const frameScale = deltaTime / (1000 / 60);

    window.scrollBy(0, speedRef.current * frameScale);

    speedRef.current = Math.min(
      AUTOPLAY_MAX_SPEED,
      speedRef.current *
        Math.pow(AUTOPLAY_ACCELERATION, frameScale)
    );

    updateScroll();

    frameRef.current = requestAnimationFrame(autoplayFrame);
  }

  function toggleAutoplay() {
    if (autoplayRef.current) {
      stopAutoplay();
      return;
    }

    if (window.scrollY >= getMaxScroll() - 1) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });

      updateScroll();
    }

    autoplayRef.current = true;
    setAutoplay(true);

    speedRef.current = AUTOPLAY_BASE_SPEED;
    lastTimeRef.current = null;

    frameRef.current = requestAnimationFrame(autoplayFrame);
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return;

    event.preventDefault();

    // Clicking the heart while autoplay is running stops it.
    if (autoplayRef.current) {
      stopAutoplay();
      draggingRef.current = false;
      movedRef.current = false;
      return;
    }

    draggingRef.current = true;
    movedRef.current = false;
    startPointerYRef.current = event.clientY;

    heartRef.current?.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!draggingRef.current) return;

    const distance = Math.abs(
      event.clientY - startPointerYRef.current
    );

    if (distance > DRAG_THRESHOLD) {
      movedRef.current = true;
    }

    if (movedRef.current) {
      scrollToPosition(event.clientY);
    }
  }

  function handlePointerUp() {
    if (!draggingRef.current) return;

    draggingRef.current = false;

    // Clicking the heart starts autoplay.
    // Dragging the heart only scrolls manually.
    if (!movedRef.current) {
      toggleAutoplay();
    }
  }

  function handlePointerCancel() {
    draggingRef.current = false;
    movedRef.current = false;
  }

  function handleTrackPointerDown(event) {
    // Ignore clicks on the heart and its tooltip.
    if (heartRef.current?.contains(event.target)) return;

    if (autoplayRef.current) {
      stopAutoplay();
    }

    scrollToPosition(event.clientY);
  }

  function handleTooltipClick(event) {
    event.preventDefault();
    event.stopPropagation();

    toggleAutoplay();
  }

  function handleTooltipPointerDown(event) {
    // Prevent the heart's drag handler from starting.
    event.stopPropagation();
  }

  useEffect(() => {
    function handleScroll() {
      if (!draggingRef.current) {
        updateScroll();
      }
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("resize", updateScroll);

    updateScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateScroll);

      autoplayRef.current = false;

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return (
    <div className="heart-scrollbar">
      <div
        ref={trackRef}
        className="heart-scrollbar-track"
        onPointerDown={handleTrackPointerDown}
      >
        <button
          ref={heartRef}
          type="button"
          className={`heart-scrollbar-thumb ${
            autoplay ? "is-playing" : ""
          }`}
          style={{ top: `${progress * 100}%` }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          aria-label={autoplay ? "Stop autoplay" : "Autoplay"}
          aria-pressed={autoplay}
        >
          ♥
          <button
            type="button"
            className="heart-scrollbar-tooltip"
            onPointerDown={handleTooltipPointerDown}
          >
            {autoplay ? "Stop autoplay" : "Autoplay"}
          </button>
        </button>
      </div>
    </div>
  );
}

export default HeartScrollbar;
