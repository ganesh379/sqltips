// Entry for the Telugu YouTube episodes. The English series keeps its own Root.tsx and index.ts.
import React from "react";
import { Composition } from "remotion";
import { Episode, META } from "./studio-te/current";

export const RootTe: React.FC = () => <Composition id="Studio" component={Episode} durationInFrames={Math.round(META.end * 30)} fps={30} width={1080} height={1920} />;
