import { cn } from "@/lib/utils";

// Simple geometric country flags (3:2 ratio, viewBox 30x20).
// Only plain rectangles: no coats of arms or emblems.
const FLAGS = {
  // Spain: red / yellow (double height) / red
  es: {
    label: "Spain",
    shapes: (
      <>
        <rect width="30" height="20" fill="#AA151B" />
        <rect y="5" width="30" height="10" fill="#F1BF00" />
      </>
    ),
  },
  // Finland: white with blue Nordic cross
  fi: {
    label: "Finland",
    shapes: (
      <>
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect x="8" width="5" height="20" fill="#002F6C" />
        <rect y="7.5" width="30" height="5" fill="#002F6C" />
      </>
    ),
  },
  // Serbia: red / blue / white
  rs: {
    label: "Serbia",
    shapes: (
      <>
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect width="30" height="6.67" fill="#C6363C" />
        <rect y="6.67" width="30" height="6.67" fill="#0C4076" />
        {/* simplified coat of arms, shifted towards the hoist like the real one */}
        {/* crown */}
        <path
          d="M8.7 5.4 V3.6 L9.7 4.4 L10.7 3.2 L11.7 4.4 L12.7 3.6 V5.4 Z"
          fill="#EDB92E"
        />
        {/* red shield with a gold edge */}
        <path
          d="M7.7 5.9 H13.7 V11.5 Q13.7 15 10.7 16.2 Q7.7 15 7.7 11.5 Z"
          fill="#C6363C"
          stroke="#EDB92E"
          strokeWidth="0.5"
        />
        {/* white double-headed eagle: two heads, spread wings, tail */}
        <circle cx="9.8" cy="7.7" r="0.6" fill="#FFFFFF" />
        <circle cx="11.6" cy="7.7" r="0.6" fill="#FFFFFF" />
        <path
          d="M8.5 8 L10.7 9.6 L12.9 8 L12.4 11.2 L10.7 12.4 L9 11.2 Z"
          fill="#FFFFFF"
        />
        <path d="M10.1 12 H11.3 L11.6 14 H9.8 Z" fill="#FFFFFF" />
      </>
    ),
  },
};

export default function Flag({ country, className }) {
  const flag = FLAGS[country];
  if (!flag) return null;
  return (
    <svg
      viewBox="0 0 30 20"
      role="img"
      aria-label={flag.label}
      className={cn("h-6 w-9 shrink-0 ring-1 ring-grey700", className)}
    >
      <title>{flag.label}</title>
      {flag.shapes}
    </svg>
  );
}
