"use client";

import { motion, type Variants } from "framer-motion";
import SectionHeading from "./SectionHeading";
import SoundCloudPlayer from "./SoundCloudPlayer";
import YouTubePlayer from "./YouTubePlayer";

type SetEntry = { id: string; title: string } & (
  | { scUrl: string }
  | { ytId: string; poster: string } // poster: 16:9 still in public/images/sets
);

const SETS: SetEntry[] = [
  {
    id: "rosstream-2026",
    title: "ROSSTREAM at Ross Records, Bogotá 2026",
    ytId: "txh7iw3z7xg",
    poster: "/images/sets/rosstream-2026.webp",
  },
  {
    id: "moony-2026",
    title: "Softdrive at Moony, Mexico City 2026",
    ytId: "FnBtx2Xo9kU",
    poster: "/images/sets/moony-2026.webp",
  },
  {
    id: "sachsentrance-2026",
    title: "Sachsentrance at Südpol 2026",
    scUrl: "https://soundcloud.com/softdrive/softdrive-sachsentrance-at",
  },
  {
    id: "ver-x-teletech",
    title: "VER X TELETECH",
    scUrl: "https://soundcloud.com/softdrive/ver-x-teletech-2",
  },
  {
    id: "osterrave-2026",
    title: "Osterrave at Edelfettwerk 2026",
    scUrl: "https://soundcloud.com/softdrive/oster-version-2",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

export default function SetsSection() {
  return (
    <section
      id="sets"
      className="relative"
      style={{ paddingTop: "3rem", paddingBottom: "6rem" }}
    >
      <div className="px-6 md:px-8" style={{ maxWidth: "1000px", marginLeft: "auto", marginRight: "auto" }}>
        <SectionHeading>Sets</SectionHeading>

        <motion.div
          className="flex flex-col"
          style={{ gap: "16px", maxWidth: "640px", marginLeft: "auto", marginRight: "auto" }}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {SETS.map((set) => (
            <motion.div key={set.id} variants={itemVariants}>
              <div className="release-card-outer">
                <div className="release-card-inner">
                  {"ytId" in set ? (
                    <YouTubePlayer videoId={set.ytId} title={set.title} poster={set.poster} />
                  ) : (
                    <SoundCloudPlayer url={set.scUrl} title={set.title} />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
