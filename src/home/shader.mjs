import { createElement as e } from "react";
import { GrainGradient } from "@paper-design/shaders-react";

export default function Shader() {
  return e(GrainGradient, {
    colorBack: "hsl(0, 0%, 0%)",
    colors: ["hsl(357, 84%, 49%)", "hsl(0, 88%, 40%)", "hsl(43, 100%, 53%)", "hsl(48, 100%, 73%)"],
    softness: 0.76,
    intensity: 0.45,
    noise: 0,
    shape: "corners",
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotation: 0,
    speed: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.68,
    style: { width: "100%", height: "100%" },
  });
}
