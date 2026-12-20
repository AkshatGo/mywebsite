"use client";

import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";

/**
 * The camera's look: ambient occlusion where things meet, a soft bloom on the
 * windows, AgX tone mapping, a light vignette and fine film grain. The low
 * quality tier keeps only tone mapping and the vignette.
 */
export function Effects({ quality }: { quality: "high" | "low" }) {
  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <ToneMapping mode={ToneMappingMode.AGX} />
        <Vignette offset={0.3} darkness={0.45} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={0.55} distanceFalloff={0.6} intensity={2.6} halfRes quality="medium" color="black" />
      <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.55} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.28} darkness={0.5} />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.06} />
    </EffectComposer>
  );
}
