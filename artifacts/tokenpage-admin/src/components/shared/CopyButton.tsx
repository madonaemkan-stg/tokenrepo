import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "icon";
  hideIcon?: boolean;
}

export function CopyButton({ value, label, className, variant = "ghost", size = "icon", hideIcon = false }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy');
    }
  };

  const Content = (
    <Button 
      variant={variant} 
      size={size} 
      className={`h-6 w-6 text-muted-foreground hover:text-foreground ${className}`}
      onClick={handleCopy}
      type="button"
    >
      {!hideIcon && (copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />)}
      {label && <span className={hideIcon ? "" : "ml-2"}>{label}</span>}
      <span className="sr-only">Copy</span>
    </Button>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {Content}
      </TooltipTrigger>
      <TooltipContent>Copy {value}</TooltipContent>
    </Tooltip>
  );
}
