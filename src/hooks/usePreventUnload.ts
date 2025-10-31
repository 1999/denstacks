import { useEffect } from "react";

export const usePreventUnload = (shouldPrevent: boolean) => {
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    if (shouldPrevent) {
      window.addEventListener("beforeunload", onBeforeUnload);

      return () => {
        window.removeEventListener("beforeunload", onBeforeUnload);
      };
    }
  }, [shouldPrevent]);
};
