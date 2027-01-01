"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { FormDialog } from "../../form-dialog";

export function ProfileDialog(props: ComponentProps<typeof FormDialog>) {
  const { dirty, pending, onClose } = props;
  const [trigger] = useState(() => document.activeElement);
  useEffect(() => {
    const url = window.location.href;
    const state = window.history.state;
    const navigation = (window as Window & { navigation?: { currentEntry?: { index: number } } }).navigation;
    const previousIndex = navigation?.currentEntry?.index;

    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty && !pending) return;
      event.preventDefault();
      event.returnValue = "";
    };
    const popState = (event: PopStateEvent) => {
      if (window.location.href === url) return;
      if (pending || (dirty && !window.confirm("Sair sem salvar as alterações?"))) {
        event.stopImmediatePropagation();
        const index = navigation?.currentEntry?.index;
        if (previousIndex !== undefined && index !== undefined && previousIndex !== index) {
          window.history.go(previousIndex - index);
        } else {
          window.history.pushState(state, "", url);
        }
        return;
      }
      onClose();
    };

    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("popstate", popState, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("popstate", popState, true);
    };
  }, [dirty, pending, onClose]);

  return (
    <FormDialog
      {...props}
      className="[&>button]:grid [&>button]:min-w-11 [&>button]:place-items-center [&_button]:min-h-11 [&_button[aria-label]]:min-w-11 [&_input:not([type=checkbox])]:min-h-11 [&_select]:min-h-11"
      onCloseAutoFocus={(event) => {
        if (trigger instanceof HTMLElement && trigger.isConnected) {
          event.preventDefault();
          trigger.focus();
        }
      }}
    >
      <fieldset disabled={pending} className="min-w-0 space-y-8">{props.children}</fieldset>
    </FormDialog>
  );
}
