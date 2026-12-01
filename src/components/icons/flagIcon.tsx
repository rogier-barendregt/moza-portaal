/**
 * Flag for marked messages. Outlined when not marked; filled and in the
 * colour of a marked message (rhc-mox-flag--marked) when marked.
 */
export const FlagIcon = ({
  filled = false,
  className,
  ...props
}: React.SVGProps<SVGSVGElement> & { filled?: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className={
      [filled && "rhc-mox-flag--marked", className].filter(Boolean).join(" ") ||
      undefined
    }
    {...props}
  >
    <path
      d="M5 14h14l-4.5 -4.5l4.5 -4.5h-14v16"
      fill={filled ? "currentColor" : "none"}
    />
  </svg>
);
