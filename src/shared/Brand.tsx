import Link from "next/link";
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="AquaQuote">
      <svg
        width="35"
        height="35"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="currentColor" />
        <path
          d="M10 26V15a5 5 0 0 1 5-5h11M16 26V17a1 1 0 0 1 1-1h9M23 8v10M8 23h10"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
      <span>
        AquaQuote<small>PLUMBING PROPOSALS</small>
      </span>
    </Link>
  );
}
