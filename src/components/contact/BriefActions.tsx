import { contact, email } from "@/content/contact";
import { mailtoHref, type BriefValues } from "@/lib/brief";
import { MAIN_KEY } from "./styles";

type Props = {
  canSend: boolean;
  pending: boolean;
  failed: boolean;
  /** Changes with every send, so a second failure is announced again. */
  attempt: number;
  values: BriefValues;
  onPress: () => void;
};

/** The arrow of an Enter key. */
function EnterArrow() {
  return (
    <svg
      viewBox="0 0 34 28"
      aria-hidden="true"
      className="w-[34px] shrink-0 fill-none stroke-current stroke-[3.4] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      <path d="M31 3v11H5M13 5l-9 9 9 9" />
    </svg>
  );
}

/**
 * One wide key: "Send" when the server can send, otherwise the visitor's own
 * email app. A failure keeps the form and offers the two other ways to write.
 */
export function BriefActions({
  canSend,
  pending,
  failed,
  attempt,
  values,
  onPress,
}: Props) {
  const mailto = mailtoHref(values);
  const writeTo = (
    <a
      href={`mailto:${email.to}`}
      className="wrap-anywhere text-ink underline underline-offset-4"
    >
      {email.to}
    </a>
  );
  return (
    <>
      <div role="alert" className="empty:hidden">
        {failed && (
          <p key={attempt} className="font-semibold">
            {contact.failed.before}{" "}
            <a href={mailto} className="underline underline-offset-4">
              {contact.failed.openApp}
            </a>
            {contact.failed.middle}
            {writeTo}
            {contact.failed.after}
          </p>
        )}
      </div>
      {canSend ? (
        <button
          type="submit"
          aria-disabled={pending || undefined}
          className={MAIN_KEY}
        >
          {pending ? contact.sending : contact.send}
          <EnterArrow />
        </button>
      ) : (
        <a href={mailto} onClick={onPress} className={MAIN_KEY}>
          {contact.openApp}
          <EnterArrow />
        </a>
      )}
      <p className="text-muted">
        {contact.writeTo} {writeTo}
      </p>
    </>
  );
}
