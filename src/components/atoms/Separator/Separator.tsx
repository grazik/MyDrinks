// Some screen readers read the dot aloud. The spaces stay outside the hidden
// span so the two sides are still read as separate words.
export const Separator = () => (
  <>
    {" "}
    <span aria-hidden="true">&middot;</span>{" "}
  </>
);
