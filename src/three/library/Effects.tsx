"use client";

import { Bloom, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";

/**
 * The camera's look: ambient occlusion where things meet, a soft bloom on the
 * windows, AgX tone mapping, a light vignette and fine film grain. The low
 * quality tier keeps only tone mapping and the vignette.
 */
export function Effects({
  quality,
  vignette = 0.5,
  bright = false,
}: {
  quality: "high" | "low";
  vignette?: number;
  /** A sunlit room: neutral tone mapping keeps whites white, bloom only on the windows. */
  bright?: boolean;
}) {
  const mode = bright ? ToneMappingMode.NEUTRAL : ToneMappingMode.AGX;
  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <ToneMapping mode={mode} />
        <Vignette offset={0.3} darkness={vignette * 0.9} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={bright ? 0.4 : 0.55} distanceFalloff={0.6} intensity={bright ? 1.8 : 2.6} halfRes quality="medium" color="black" />
      <Bloom mipmapBlur luminanceThreshold={bright ? 1.5 : 1} luminanceSmoothing={0.2} intensity={bright ? 0.3 : 0.55} />
      <ToneMapping mode={mode} />
      <Vignette offset={0.28} darkness={vignette} />
      <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={bright ? 0.03 : 0.06} />
    </EffectComposer>
  );
}
