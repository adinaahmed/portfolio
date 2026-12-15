import { AnimatePresence, motion } from "motion/react";
import { ui } from "../data/portfolio";
import InfoCard from "./InfoCard";
import ProjectCard from "./ProjectCard";
import { useFirstVisitTips } from "./tips";
import Toast from "./Toast";

/** 2D elements drawn over the pond (fixed, not part of the scrolling page). */
export default function Overlay() {
  const showTips = useFirstVisitTips();
  return (
    <div className="overlay">
      <AnimatePresence>
        {showTips && (
          <motion.p
            key="hint"
            className="hint ui-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 2 } }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
          >
            {ui.hint}
          </motion.p>
        )}
      </AnimatePresence>
      <ProjectCard />
      <InfoCard />
      <Toast />
    </div>
  );
}
