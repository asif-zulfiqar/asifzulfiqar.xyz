import { jumpToSection } from "@/components/motion/sectionJump";
import { CONTACT_KEY } from "@/content/keys";
import { chooseStage } from "@/lib/keyboardStage";
import type { KeyboardStage } from "./keyboardPose";
import type { KeyboardHandle } from "./keyboardScene";

const STAGES: readonly KeyboardStage[] = ["hero", "stack", "contact"];
/** Things with their own click, which must not press the key behind them. */
const CONTROLS = "a, button, form, input, textarea, select, label";

type StageElement = { element: HTMLElement; stage: KeyboardStage };

function findSections(page: ParentNode): StageElement[] {
  return [...page.querySelectorAll<HTMLElement>("[data-keyboard]")].flatMap(
    (element) => {
      const stage = STAGES.find((name) => name === element.dataset.keyboard);
      return stage === undefined ? [] : [{ element, stage }];
    },
  );
}

/** True when nothing but a transparent section lies between pointer and canvas. */
function reachesKeyboard(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest("[data-keyboard]") !== null &&
    target.closest(CONTROLS) === null
  );
}

/**
 * Drives a keyboard from the page: scroll and resize choose the stage, clicks
 * press keys, and the pointer becomes a hand over a key. Returns a function
 * that undoes everything and leaves the keyboard paused.
 */
export function controlKeyboard(
  host: HTMLElement,
  handle: KeyboardHandle,
): () => void {
  const sections = findSections(host.parentElement ?? document);
  const listeners = new AbortController();
  const { signal } = listeners;
  let stage: KeyboardStage | null = null;
  let hoverFrame = 0;

  const setHand = (on: boolean) => {
    document.body.style.cursor = on ? "pointer" : "";
  };

  const sync = () => {
    const choice = document.hidden
      ? null
      : chooseStage(
          sections.map(({ element, stage: name }) => {
            const { top, bottom } = element.getBoundingClientRect();
            return { stage: name, top, bottom };
          }),
          window.innerHeight,
          host.clientHeight,
        );
    stage = choice?.stage ?? null;
    handle.setVisible(choice !== null);
    if (choice === null) {
      setHand(false);
      return;
    }
    handle.setStage(choice.stage);
    if (choice.stage === "hero") handle.setHeroProgress(choice.progress);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    cancelAnimationFrame(hoverFrame);
    hoverFrame = requestAnimationFrame(() => {
      setHand(
        stage !== null &&
          reachesKeyboard(event.target) &&
          handle.keyAt(event.clientX, event.clientY) !== null,
      );
    });
  };

  const onClick = (event: MouseEvent) => {
    if (stage === null || !reachesKeyboard(event.target)) return;
    const label = handle.keyAt(event.clientX, event.clientY);
    if (label === null) return;
    handle.press([label]);
    if (label === CONTACT_KEY && stage === "hero") jumpToSection("contact");
  };

  window.addEventListener("scroll", sync, { passive: true, signal });
  window.addEventListener("resize", sync, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener("pointermove", onPointerMove, {
    passive: true,
    signal,
  });
  document.addEventListener("click", onClick, { signal });
  sync();

  return () => {
    listeners.abort();
    cancelAnimationFrame(hoverFrame);
    setHand(false);
    handle.setVisible(false);
  };
}
