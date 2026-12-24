import { contact, email } from "@/content/contact";
import { mailtoHref, type BriefValues } from "@/lib/brief";
import { CopyBrief } from "./CopyBrief";
import { MAIN_KEY, PLAIN_LINK } from "./styles";

type Props = {
  canSend: boolean;
  pending: boolean;
  failed: boolean;
  /** Changes with every send, so a second failure is announced again. */
  attempt: number;
  values: BriefValues;
  onPress: () => void;
};

/**
 * "Send" when the server can send, otherwise the visitor's own email app. A
 * failure keeps the form and offers the two other ways to write.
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
    <a href={`mailto:${email.to}`} className="underline underline-offset-4">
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
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {canSend ? (
          <button
            type="submit"
            aria-disabled={pending || undefined}
            className={MAIN_KEY}
          >
            {pending ? contact.sending : contact.send}
          </button>
        ) : (
          <a href={mailto} onClick={onPress} className={MAIN_KEY}>
            {contact.openApp}
          </a>
        )}
        <CopyBrief values={values} onPress={onPress} />
        {canSend && (
          <a href={mailto} className={`${PLAIN_LINK} inline-flex`}>
            {contact.openApp}
          </a>
        )}
      </div>
      <p>
        {contact.writeTo} {writeTo}
      </p>
    </>
  );
}
