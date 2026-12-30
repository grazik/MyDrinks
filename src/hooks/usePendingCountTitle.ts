import { useEffect } from "react";

const COUNT_PREFIX = /^\(\d+\) /;

/** Shows how many orders wait in the browser tab, for when another tab is in front. */
export const usePendingCountTitle = (count: number) => {
  useEffect(() => {
    const baseTitle = document.title.replace(COUNT_PREFIX, "");
    document.title = count > 0 ? `(${count}) ${baseTitle}` : baseTitle;

    return () => {
      document.title = document.title.replace(COUNT_PREFIX, "");
    };
  }, [count]);
};
