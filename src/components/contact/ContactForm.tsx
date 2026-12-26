"use client";

import { useActionState, useEffect, useRef } from "react";
import { listenForContactKey } from "@/components/keyboard/keyboardControl";
import { contact, kindOptions, nowOptions } from "@/content/contact";
import { initialBriefState } from "@/lib/brief";
import { BotField } from "./BotField";
import { BriefActions } from "./BriefActions";
import { BriefChoices } from "./BriefChoices";
import { BriefField } from "./BriefField";
import { BriefPreview } from "./BriefPreview";
import { BriefSent } from "./BriefSent";
import { sendBriefAction } from "./sendBriefAction";
import { CARD } from "./styles";
import { useBrief } from "./useBrief";

/**
 * The brief. `canSend` is decided at build time: with it the server sends the
 * email, without it the visitor's own email app does. Without JavaScript the
 * form still posts, and the result comes back in the page.
 */
export function ContactForm({ canSend }: { canSend: boolean }) {
  const [state, formAction, pending] = useActionState(
    sendBriefAction,
    initialBriefState,
  );
  const form = useRef<HTMLFormElement>(null);
  const sentNote = useRef<HTMLDivElement>(null);
  const shownSent = useRef(state.status === "sent");
  const { values, errors, attempt, setField, press, submit } = useBrief(
    state,
    form,
  );
  const sent = state.status === "sent";

  // Our own messages replace the browser's, once JavaScript runs.
  useEffect(() => {
    if (form.current !== null) form.current.noValidate = true;
  }, [sent]);

  // The note replaces the form, so it takes focus. Not again on a page shown again.
  useEffect(() => {
    if (!sent || shownSent.current) return;
    shownSent.current = true;
    sentNote.current?.focus();
  }, [sent]);

  // A click on the 3D "Let's talk" key starts the form.
  useEffect(
    () =>
      listenForContactKey(() => {
        const first = form.current?.querySelector<HTMLElement>(
          'input[name="kind"]:checked',
        );
        (first ?? sentNote.current)?.focus();
      }),
    [],
  );

  if (sent) return <BriefSent ref={sentNote} />;

  return (
    <form
      ref={form}
      aria-label={contact.formLabel}
      action={canSend ? formAction : undefined}
      onSubmit={(event) => {
        if (canSend) submit(event, pending, formAction);
        else event.preventDefault();
      }}
      onInput={press}
      className={`${CARD} relative`}
    >
      <BriefChoices
        field="kind"
        legend={contact.kindQuestion}
        options={kindOptions}
        value={values.kind}
        onChange={(value) => setField("kind", value)}
      />
      <BriefChoices
        field="now"
        legend={contact.nowQuestion}
        options={nowOptions}
        value={values.now}
        onChange={(value) => setField("now", value)}
      />
      <div className="grid gap-x-4 gap-y-[22px] max-[820px]:min-[560px]:grid-cols-2 min-[1100px]:grid-cols-2 [&>:only-child]:col-span-full">
        <BriefField
          field="name"
          label={contact.nameLabel}
          placeholder={contact.placeholders.name}
          value={values.name}
          error={errors.name}
          onChange={(value) => setField("name", value)}
          input={{ autoComplete: "name", required: true }}
        />
        {canSend && (
          <BriefField
            field="email"
            label={contact.emailLabel}
            placeholder={contact.placeholders.email}
            value={values.email}
            error={errors.email}
            onChange={(value) => setField("email", value)}
            input={{ type: "email", autoComplete: "email", required: true }}
          />
        )}
      </div>
      <BriefField
        field="link"
        label={contact.linkLabel}
        placeholder={contact.placeholders.link}
        optional
        value={values.link}
        error={errors.link}
        onChange={(value) => setField("link", value)}
        input={{ inputMode: "url", autoComplete: "url" }}
      />
      <BriefField
        field="message"
        label={contact.messageLabel}
        placeholder={contact.placeholders.message}
        optional
        value={values.message}
        error={errors.message}
        onChange={(value) => setField("message", value)}
        multiline
      />
      <BriefPreview values={values} />
      <BriefActions
        canSend={canSend}
        pending={pending}
        failed={state.status === "failed"}
        attempt={attempt}
        values={values}
        onPress={press}
      />
      <BotField />
    </form>
  );
}
