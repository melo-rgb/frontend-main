import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 uppercase tracking-wider font-black",
    {
        variants: {
            variant: {
                default: "text-primary-foreground hover:brightness-110",
                primary: "text-white shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] hover:brightness-110 hover:-translate-y-0.5 transition-all text-shadow-sm",
                secondary: "text-white hover:bg-white/10",
                destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                ghost: "hover:bg-accent hover:text-accent-foreground",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-11 px-6 py-2",
                sm: "h-9 rounded-md px-3",
                lg: "h-12 rounded-md px-8",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "primary",
            size: "default",
        },
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

const ProjectButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, style, ...props }, ref) => {
        const Comp = "button"

        // Helper to generate dynamic styles based on variant
        const getDynamicStyles = () => {
            const baseStyle: React.CSSProperties = {
                borderRadius: 'var(--pj-btn-radius, 9999px)',
                fontFamily: 'var(--pj-font-heading, inherit)',
                ...style,
            };

            if (variant === 'primary' || variant === 'default') {
                return {
                    ...baseStyle,
                    backgroundColor: 'var(--pj-btn-primary-bg, var(--pj-primary))',
                    color: 'var(--pj-btn-primary-text, #ffffff)',
                };
            }
            if (variant === 'secondary') {
                return {
                    ...baseStyle,
                    backgroundColor: 'var(--pj-btn-secondary-bg, var(--pj-secondary))',
                    color: 'var(--pj-btn-secondary-text, #ffffff)',
                };
            }
            if (variant === 'outline') {
                return {
                    ...baseStyle,
                    backgroundColor: 'var(--pj-btn-outline-bg, transparent)',
                    color: 'var(--pj-btn-outline-text, #ffffff)',
                    borderColor: 'var(--pj-btn-outline-border, rgba(255,255,255,0.1))',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                };
            }
            if (variant === 'ghost') {
                return {
                    ...baseStyle,
                    backgroundColor: 'var(--pj-btn-ghost-bg, transparent)',
                    color: 'var(--pj-btn-ghost-text, currentColor)',
                };
            }
            if (variant === 'destructive') {
                return {
                    ...baseStyle,
                    backgroundColor: 'var(--pj-btn-destructive-bg, #ef4444)',
                    color: 'var(--pj-btn-destructive-text, #ffffff)',
                };
            }

            return baseStyle;
        };


        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                style={getDynamicStyles()}
                {...props}
            />
        )
    }
)
ProjectButton.displayName = "ProjectButton"

export { ProjectButton, buttonVariants }
