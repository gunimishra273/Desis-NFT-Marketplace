import { Loader2 } from "lucide-react";

interface LoadingProps {
  fullPage?: boolean;
  message?: string;
}

export default function Loading({ fullPage = true, message = "Securing Session..." }: LoadingProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative">
        {/* Outer Glow Effect */}
        <div className="absolute inset-0 rounded-full bg-accent-blue/20 blur-xl animate-pulse" />
        
        {/* Rotating Spinner */}
        <Loader2 
          size={fullPage ? 48 : 24} 
          className="text-accent-blue animate-spin relative z-10" 
        />
      </div>
      
      {message && (
        <p className="text-text-dim text-sm font-medium tracking-widest uppercase animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-100 flex items-center justify-center bg-dark-bg/80 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}