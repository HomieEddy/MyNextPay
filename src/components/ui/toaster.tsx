"use client";

import { Toaster as Sonner } from "sonner";

/** Dark pill toasts at the top, as in the mockup. Success, warning and error toasts get their own icon colour; errors turn red. */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      offset={44}
      mobileOffset={{ top: 44, left: 0, right: 0 }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "np-toast",
          success: "np-toast-ok",
          warning: "np-toast-warn",
          error: "np-toast-err",
          actionButton: "np-toast-act",
        },
      }}
    />
  );
}
