"use client";

import { trackEvent } from "../lib/tracking";

export default function TrackedLink({
  href,
  eventName,
  eventParams,
  className,
  children,
  external = false,
  ...rest
}) {
  return (
    <a
      href={href}
      className={className}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={() => {
        if (eventName) trackEvent(eventName, eventParams);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
