import React from 'react';
import { Link } from 'wouter';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-8xl font-bold tracking-tighter text-muted">404</h1>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">Page Not Found</h2>
      <p className="mt-2 text-muted-foreground max-w-md">
        The system path you're looking for doesn't exist or you don't have permission to access it.
      </p>
      <Link href="/" className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
        Return to Dashboard
      </Link>
    </div>
  );
}
