'use client';

import { Agentation } from 'agentation';

// Visual feedback toolbar for AI coding agents. Development only: the
// NODE_ENV check is a build-time constant, so production bundles drop it.
export function DevAgentation() {
  if (process.env.NODE_ENV !== 'development') return null;
  // Below lg the mobile nav dock sits at the bottom; lift the toolbar above it.
  return (
    <Agentation
      appName="abhishekkushwaha.me"
      className="max-lg:!bottom-[5.5rem]"
    />
  );
}
