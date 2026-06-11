import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Braces } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function JsonViewer({ data, initiallyExpanded = false }: { data: Record<string, unknown> | null, initiallyExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(initiallyExpanded);

  if (!data || Object.keys(data).length === 0) {
    return <span className="text-muted-foreground text-xs italic">{"{}"}</span>;
  }

  if (!expanded) {
    return (
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
        onClick={() => setExpanded(true)}
      >
        <Braces className="h-3 w-3 mr-1" />
        View Metadata
      </Button>
    );
  }

  return (
    <div className="rounded-md border border-border bg-muted/30 overflow-hidden text-xs font-mono">
      <div className="flex items-center justify-between px-2 py-1 bg-muted/50 border-b border-border">
        <span className="text-muted-foreground">JSON Metadata</span>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-5 w-5"
          onClick={() => setExpanded(false)}
        >
          <ChevronUp className="h-3 w-3" />
        </Button>
      </div>
      <div className="p-2 overflow-x-auto">
        <pre className="text-foreground/80 leading-relaxed">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}

// Quick inline chevron up to fix import
function ChevronUp(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m18 15-6-6-6 6"/></svg>;
}
