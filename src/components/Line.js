import { useEffect, useRef } from "react";
import "./Line.css";
import heartbeatHospital from "../assets/sfx/heartbeat-beep.wav";
import heartbeatEasy from "../assets/sfx/heartbeat-easy.wav";
import heartbeatMedium from "../assets/sfx/heartbeat-medium.mp3";
import heartbeatUndertale from "../assets/sfx/heartbeat-undertale.mp3";

function Line({ bpm = 0 }) {
  const canvasRef = useRef(null);
  const bpmRef = useRef(bpm);
  const audioEnabledRef = useRef(false);

  const stateRef = useRef({
    drawX: 0,
    lastTimestamp: null,
    phase: 0,
    lastBeatCycle: null,
  });

  // Update BPM without restarting the animation.
  useEffect(() => {
    bpmRef.current = Math.max(0, bpm);
  }, [bpm]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Persistent canvas that has the waveform
    const buffer = document.createElement("canvas");
    const bufferCtx = buffer.getContext("2d");

    let animationId;
    let width = 0;
    let height = 0;
    let centerY = 0;
    let amplitude = 0;
    let dpr = 1;

    const DRAW_SPEED = 220; // Pixels per second
    const GAP_WIDTH = 1; // Width of void

    const gaussian = (x, center, spread, strength) =>
      strength * Math.exp(-Math.pow(x - center, 2) / (2 * spread * spread));

    // Mathematical heartbeat
    const heartbeat = (phase) =>
      gaussian(phase, 0.2, 0.035, 0.12) +
      gaussian(phase, 0.39, 0.012, -0.15) +
      gaussian(phase, 0.42, 0.009, 1.0) +
      gaussian(phase, 0.45, 0.014, -0.3) +
      gaussian(phase, 0.68, 0.065, 0.3);

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();

      dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      buffer.width = canvas.width;
      buffer.height = canvas.height;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bufferCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      centerY = height / 2;
      amplitude = height * 0.42;

      // Clear the buffers without drawing a baseline
      ctx.clearRect(0, 0, width, height);
      bufferCtx.clearRect(0, 0, width, height);

      // Reset only when the canvas dimensions change.
      stateRef.current.drawX = 0;
      stateRef.current.lastTimestamp = null;
    };

    const draw = (timestamp) => {
      const state = stateRef.current;
      const currentBpm = bpmRef.current;

      if (state.lastTimestamp === null) {
        state.lastTimestamp = timestamp;
      }

      const delta = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);

      state.lastTimestamp = timestamp;

      if (width > 0 && height > 0 && currentBpm > 0) {
        const previousX = state.drawX;

        state.drawX += DRAW_SPEED * delta;

        // Preserve the old waveform when starting a new sweep.
        // The new sweep overwrites it as the head moves forward.
        if (state.drawX >= width) {
          state.drawX = 0;
          state.phase += (width / DRAW_SPEED) * (currentBpm / 60);
        }

        const startX = Math.floor(previousX);
        const endX = Math.min(width, Math.ceil(state.drawX));

        if (endX > startX) {
          // Remove the old waveform only in the segment
          // that is about to be redrawn.
          bufferCtx.clearRect(startX, 0, endX - startX + 1, height);

          bufferCtx.beginPath();
          bufferCtx.strokeStyle = "#ff3030";
          bufferCtx.lineWidth = 2;
          bufferCtx.lineJoin = "round";
          bufferCtx.lineCap = "round";
          bufferCtx.shadowColor = "#ff2020";
          bufferCtx.shadowBlur = 20;

          for (let x = startX; x <= endX; x++) {
            const phase =
              (state.phase + (x / DRAW_SPEED) * (currentBpm / 60)) % 1;

            const y = centerY - heartbeat((phase + 1) % 1) * amplitude;

            if (x === startX) {
              bufferCtx.moveTo(x, y);
            } else {
              bufferCtx.lineTo(x, y);
            }
          }

          bufferCtx.stroke();
          bufferCtx.shadowBlur = 0;
        }

        // Keep the gap in the persistent buffer.
        // It moves with the drawing head.
        bufferCtx.clearRect(
          Math.max(0, state.drawX - GAP_WIDTH / 2),
          0,
          GAP_WIDTH,
          height,
        );

        const absolutePhase =
          state.phase + (state.drawX / DRAW_SPEED) * (currentBpm / 60);

        const beatCycle = Math.floor(absolutePhase - 0.42);

        if (state.lastBeatCycle === null) {
          state.lastBeatCycle = beatCycle;
        } else if (beatCycle > state.lastBeatCycle) {
          state.lastBeatCycle = beatCycle;

          if (audioEnabledRef.current) {
            const audio = new Audio(heartbeatHospital);
            audio.volume = 0.5;
            audio.play().catch(() => {});
          }
        }
      }

      // Display the persistent waveform.
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(buffer, 0, 0, width, height);

      animationId = requestAnimationFrame(draw);
    };

    resizeCanvas();

    animationId = requestAnimationFrame(draw);
    window.addEventListener("resize", resizeCanvas);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  useEffect(() => {
    const handleAudioChange = (event) => {
      audioEnabledRef.current = event.detail.enabled;
    };

    window.addEventListener("heart-audio-change", handleAudioChange);

    return () => {
      window.removeEventListener("heart-audio-change", handleAudioChange);
    };
  }, []);

  return (
    <div className="Line">
      <div className="heartbeat-info">
        <span className="heartbeat-label">HEART RATE</span>

        <div className="heartbeat-value">
          {bpm < 0 ? 0 : Math.round(bpm)} <span>BPM</span>
        </div>
      </div>

      <canvas ref={canvasRef} className="heartbeat-canvas" />
    </div>
  );
}

export default Line;
