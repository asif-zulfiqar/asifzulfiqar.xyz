import { jumpToSection } from "@/components/motion/sectionJump";
import { CONTACT_KEY } from "@/content/keys";
import { chooseStage } from "@/lib/keyboardStage";
import { STACK_PINNED_QUERY } from "@/lib/stackLayout";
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

/**
 * Reports the space the stack section leaves for the keyboard. Its stage is
 * sticky at the top of the window, so offsets inside it are window positions.
 */
function watchRoom(page: ParentNode, handle: KeyboardHandle): () => void {
  const element = page.querySelector<HTMLElement>("[data-keyboard-room]");
  if (element === null) return () => {};
  const observer = new ResizeObserver(() => {
    const { offsetTop, offsetLeft, offsetWidth, offsetHeight } = element;
    handle.setRoom(
      offsetHeight === 0
        ? null
        : {
            top: offsetTop,
            right: offsetLeft + offsetWidth,
            bottom: offsetTop + offsetHeight,
          },
    );
  });
  observer.observe(element);
  return () => observer.disconnect();
}

/** Who hears of clicked keys. */
export type KeyReports = {
  /** A key clicked on the stack stage. */
  stackKey: (label: string) => void;
  /** The "Let's talk" key clicked on the contact stage. */
  contactKey: () => void;
};

/**
 * Drives a keyboard from the page: scroll and resize choose the stage, clicks
 * press keys, and the pointer becomes a hand over a key. Returns a function
 * that undoes everything and leaves the keyboard paused.
 */
export function controlKeyboard(
  host: HTMLElement,
  handle: KeyboardHandle,
  reports: KeyReports,
): () => void {
  const page = host.parentElement ?? document;
  const allSections = findSections(page);
  const contactRoom = page.querySelector<HTMLElement>("[data-contact-room]");
  // Not pinned, the stack is an opaque section like any other.
  const stackPinned = window.matchMedia(STACK_PINNED_QUERY);
  const sections = () =>
    allSections.filter(
      ({ stage: name }) => name !== "stack" || stackPinned.matches,
    );
  const stopWatchingRoom = watchRoom(page, handle);
  const listeners = new AbortController();
  const { signal } = listeners;
  let stage: KeyboardStage | null = null;
  let hoverFrame = 0;

  const setHand = (on: boolean) => {
    document.body.style.cursor = on ? "pointer" : "";
  };

  /** True when only a transparent section lies between pointer and canvas. */
  const reachesKeyboard = (target: EventTarget | null): boolean =>
    target instanceof Element &&
    target.closest(CONTROLS) === null &&
    sections().some(({ element }) => element.contains(target));

  const sync = () => {
    const choice = document.hidden
      ? null
      : chooseStage(
          sections().map(({ element, stage: name }) => {
            const { top, bottom } = element.getBoundingClientRect();
            return { stage: name, top, bottom };
          }),
          window.innerHeight,
          host.clientHeight,
        );
    stage = choice?.stage ?? null;
    // The stack keeps its own night ground until the canvas has it (Stack.tsx).
    if (stage === null) delete host.dataset.stage;
    else host.dataset.stage = stage;
    handle.setVisible(choice !== null);
    if (choice === null) {
      setHand(false);
      return;
    }
    if (choice.stage === "contact" && contactRoom !== null) {
      // The key's place moves with the page, so it is read on every scroll.
      const { top, left, right, bottom } = contactRoom.getBoundingClientRect();
      handle.setContactRoom(bottom > top ? { top, left, right, bottom } : null);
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
    if (label !== CONTACT_KEY) {
      if (stage === "stack") reports.stackKey(label);
    } else if (stage === "contact") {
      reports.contactKey();
    } else {
      jumpToSection("contact");
    }
  };

  window.addEventListener("scroll", sync, { passive: true, signal });
  window.addEventListener("resize", sync, { signal });
  stackPinned.addEventListener("change", sync, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  window.addEventListener("pointermove", onPointerMove, {
    passive: true,
    signal,
  });
  document.addEventListener("click", onClick, { signal });
  // An answer that opens or closes moves the sections without a scroll. Also runs now.
  const heightObserver = new ResizeObserver(sync);
  heightObserver.observe(document.body);
  sync();

  return () => {
    listeners.abort();
    heightObserver.disconnect();
    stopWatchingRoom();
    cancelAnimationFrame(hoverFrame);
    setHand(false);
    delete host.dataset.stage;
    handle.setVisible(false);
  };
}
