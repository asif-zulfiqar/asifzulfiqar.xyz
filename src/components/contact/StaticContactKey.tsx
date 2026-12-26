import { CONTACT_KEY } from "@/content/keys";

/**
 * One large still "Let's talk" key, in the place of the 3D one, for when it
 * cannot start or JavaScript is off. The section shows it with `--static-key`.
 * The room keeps its size either way, so nothing moves.
 */
export function StaticContactKey() {
  return (
    <div
      aria-hidden="true"
      data-testid="static-contact-key"
      className="absolute inset-0 grid [visibility:var(--static-key,hidden)] place-items-center [container-type:size]"
    >
      <span className="flex aspect-[1.75/0.97] w-[min(64cqw,100cqh)] rounded-[min(4cqw,22px)] bg-hot select-on-hot px-[0.9em] py-[0.75em] text-[length:min(5.4cqw,8.4cqh)] leading-none font-semibold text-on-hot shadow-[0_min(2.4cqw,14px)_0_var(--hot-edge)]">
        {CONTACT_KEY}
      </span>
    </div>
  );
}
