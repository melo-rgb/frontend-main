import React from 'react';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
// Assuming ProjectThemeContext is exported from here or adjust path
// Since I just created it in /src/context/ProjectThemeContext.tsx
import { useProjectTheme } from '@/context/ProjectThemeContext';

interface TaskDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    children: React.ReactNode;
    backgroundColor?: string;
    className?: string;
}

export function TaskDrawer({
    open,
    onOpenChange,
    title,
    children,
    backgroundColor,
    className,
}: TaskDrawerProps) {
    const themeVars = useProjectTheme();

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="bottom"
                showCloseButton={false}
                className={cn(
                    "border-t border-white/10 rounded-t-3xl p-0 max-h-[85vh] min-h-[60vh] shadow-[0_-10px_40px_rgba(0,0,0,0.6)] flex flex-col",
                    !backgroundColor && "bg-[#1c1830]",
                    // If backgroundColor is provided via style, we might not need a class, but let's allow overrides
                    className
                )}
                style={{
                    backgroundColor: backgroundColor,
                    ...themeVars // Inject theme variables into the Portal content
                }}
            >
                {/* iOS-style drag handle */}
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                    <div className="w-10 h-1 rounded-full bg-white/20" />
                </div>

                {/* Header: title + close button */}
                <div className="flex items-center justify-between px-5 pb-4 shrink-0">
                    <h3 className="text-white font-bold text-base line-clamp-1">{title}</h3>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors shrink-0"
                    >
                        <X className="w-4 h-4 text-white/70" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-5 pb-6">
                    {children}
                </div>
            </SheetContent>
        </Sheet>
    );
}
