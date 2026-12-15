import { profile } from "../data/portfolio";

/** Starts the CV download (same file as the visible CV button). */
export function downloadCv() {
  const a = document.createElement("a");
  a.href = profile.cv;
  a.download = profile.cv.split("/").pop() ?? "cv.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
