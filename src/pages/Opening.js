import { useRef, useState } from "react";
import "./Opening.css";

function Opening() {
  const audioContextRef = useRef(null);
  const [audioEnabled, setAudioEnabled] = useState(false);

  async function enableAudio() {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new window.AudioContext();
      }

      await audioContextRef.current.resume();
      setAudioEnabled(true);
    } catch (error) {
      console.error("Could not enable audio:", error);
    }
  }

  return (
    <div className="opening-screen">
      <div className="title-wrapper">
        <div className="title">Heart Beat</div>

        <div className="title-credit">
          by{" "}
          <a
            style={{ color: "green" }}
            href="https://github.com/Zakinane"
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Zak
          </a>
        </div>
      </div>

      <div className="audio-prompt" onClick={enableAudio}>
        {audioEnabled ? "Audio enabled" : "Click here to enable Audio"}
      </div>
    </div>
  );
}

export default Opening;
