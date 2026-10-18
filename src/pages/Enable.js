import { useEffect, useRef, useState } from "react";
import "./Enable.css";

const DEFAULT_VOLUME = 0.5;

function Enable() {
  const audioContextRef = useRef(null);
  const mediaStatesRef = useRef(new WeakMap());

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);

  function updateMediaAudio(enabled, nextVolume = volume) {
    const mediaElements = document.querySelectorAll("audio, video");

    mediaElements.forEach((media) => {
      if (!mediaStatesRef.current.has(media)) {
        mediaStatesRef.current.set(media, {
          muted: media.muted,
          volume: media.volume,
        });
      }

      const original = mediaStatesRef.current.get(media);

      if (enabled) {
        media.muted = original.muted;
        media.volume = nextVolume;
      } else {
        media.muted = true;
      }
    });
  }

  async function toggleAudio() {
    const nextEnabled = !audioEnabled;

    try {
      if (nextEnabled) {
        const AudioContextClass =
          window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) {
          console.error("Web Audio API is not supported.");
          return;
        }

        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContextClass();

          // Make the context available to other components.
          window.__heartAudioContext = audioContextRef.current;
        }

        await audioContextRef.current.resume();

        updateMediaAudio(true);
      } else {
        updateMediaAudio(false);

        if (audioContextRef.current) {
          await audioContextRef.current.suspend();
        }
      }

      setAudioEnabled(nextEnabled);

      document.documentElement.classList.toggle("audio-enabled", nextEnabled);

      window.dispatchEvent(
        new CustomEvent("heart-audio-change", {
          detail: { enabled: nextEnabled },
        }),
      );
    } catch (error) {
      console.error("Could not toggle audio:", error);
    }
  }

  function handleVolumeChange(event) {
    const nextVolume = Number(event.target.value);

    setVolume(nextVolume);

    if (audioEnabled) {
      updateMediaAudio(true, nextVolume);
    }

    window.dispatchEvent(
      new CustomEvent("heart-volume-change", {
        detail: { volume: nextVolume },
      }),
    );
  }

  function toggleReducedMotion() {
    const nextValue = !reducedMotion;

    setReducedMotion(nextValue);

    document.documentElement.classList.toggle("reduce-motion", nextValue);

    window.dispatchEvent(
      new CustomEvent("heart-motion-change", {
        detail: { reducedMotion: nextValue },
      }),
    );
  }

  useEffect(() => {
    // Catch audio and video elements added after page load.
    const observer = new MutationObserver(() => {
      updateMediaAudio(audioEnabled);
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();

      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
        delete window.__heartAudioContext;
      }

      document.documentElement.classList.remove(
        "audio-enabled",
        "reduce-motion",
      );
    };
  }, []);

  return (
    <div className="Enable">
      <div className="enable-intro smaller-text">
        Click the ❤ on the top right to control autoplay.
      </div>

      <div className="enable-settings">
        {/* AUDIO */}
        <section className="enable-setting-group">
          <div className="enable-section-title">AUDIO</div>

          <button
            type="button"
            className={`enable-setting audio-prompt ${
              audioEnabled ? "enabled" : ""
            }`}
            onClick={toggleAudio}
            aria-pressed={audioEnabled}
          >
            <span className="enable-setting-icon">
              {audioEnabled ? "♫" : "♪"}
            </span>

            <span className="enable-setting-copy">
              <span className="enable-setting-name">
                {audioEnabled ? "Audio enabled (recommended)" : "Audio disabled (not recommended)"}
              </span>

              <span className="enable-setting-description">
                {audioEnabled
                  ? "Click to mute the page"
                  : "Click to enable page audio"}
              </span>
            </span>

            <span className="enable-switch">
              <span />
            </span>
          </button>

          <div className={`enable-volume ${audioEnabled ? "enabled" : ""}`}>
            <label htmlFor="page-volume">
              <span>Volume</span>
              <span>{Math.round(volume * 100)}%</span>
            </label>

            <input
              id="page-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              disabled={!audioEnabled}
            />
          </div>
        </section>


        {/* ACCESSIBILITY */}
        <section className="enable-setting-group">
          <div className="enable-section-title">ACCESSIBILITY</div>

          <button
            type="button"
            className={`enable-setting ${reducedMotion ? "enabled" : ""}`}
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
          >
            <span className="enable-setting-icon">◌</span>

            <span className="enable-setting-copy">
              <span className="enable-setting-name">Reduce motion</span>

              <span className="enable-setting-description">
                {reducedMotion
                  ? "Reduced animations requested"
                  : "Keep animations enabled"}
              </span>
            </span>

            <span className="enable-switch">
              <span />
            </span>
          </button>
        </section>
      </div>
    </div>
  );
}

export default Enable;
