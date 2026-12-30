import { Component, createRef } from "react";
import { DURATION, EASE_OUT, prefersReducedMotion } from "./motion";

/**
 * Moves one persistent element (the dock) between two layouts, FLIP style:
 * the new layout applies at once and only a transform animates, so nothing
 * reflows along the way.
 *
 * Elements marked `data-leaving` inside `stageRef` are gone from the new
 * layout; a static copy of each fades out where it stood.
 *
 * A class component because getSnapshotBeforeUpdate is React's only hook for
 * measuring the DOM right before a commit changes it.
 */
class StageTransition extends Component {
  dock = createRef();
  running = null;

  getSnapshotBeforeUpdate(prev) {
    if (prev.layout === this.props.layout || prefersReducedMotion()) return null;

    const leaving = [
      ...(this.props.stageRef.current?.querySelectorAll("[data-leaving]") ?? []),
    ].map((el) => {
      const rect = el.getBoundingClientRect();
      const copy = el.cloneNode(true);
      copy.removeAttribute("data-leaving");
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      copy.classList.add("motion-ghost");
      Object.assign(copy.style, {
        top: `${rect.top}px`,
        left: `${rect.left}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      });
      return copy;
    });

    // Includes any transform still in flight, so interruptions stay smooth
    return { top: this.dock.current.getBoundingClientRect().top, leaving };
  }

  componentDidUpdate(_props, _state, snapshot) {
    if (!snapshot) return;

    this.running?.cancel();
    const dock = this.dock.current;
    const delta = snapshot.top - dock.getBoundingClientRect().top;
    if (Math.abs(delta) > 1) {
      this.running = dock.animate(
        [{ transform: `translateY(${delta}px)` }, { transform: "none" }],
        { duration: DURATION.slow, easing: EASE_OUT },
      );
    }

    const host = this.props.stageRef.current?.parentElement;
    snapshot.leaving.forEach((copy) => {
      host?.appendChild(copy);
      const fade = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: DURATION.fast,
        easing: "ease-out",
        fill: "forwards",
      });
      fade.onfinish = fade.oncancel = () => copy.remove();
    });
  }

  render() {
    return (
      <div ref={this.dock} className={this.props.className}>
        {this.props.children}
      </div>
    );
  }
}

export default StageTransition;
