
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, ShieldCheck, Flame, Medal } from 'lucide-react';
// import { useState } from 'react';
// import { motion } from 'framer-motion';

export interface Tag {
    label: string;
    icon?: 'certik' | 'binance' | 'fire' | 'medal';
    color?: string;
}

export interface ProjectHeaderBlockProps {
    title: string;
    description: string;
    logo?: string;
    tags: Tag[];
    links?: { label: string; url: string }[];
}

const IconMap = {
    certik: ShieldCheck,
    binance: Flame, // Placeholder
    fire: Flame,
    medal: Medal
};

export function ProjectHeaderBlock({ title, description, logo, tags }: ProjectHeaderBlockProps) {
    // const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="px-6 mb-6">
            {/* Logo & Title */}
            <div className="flex items-center gap-4 mb-4">
                {logo && (
                    <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center p-2 shrink-0 shadow-lg bg-white">
                        <img src={logo} alt={title} className="w-full h-full object-contain" />
                    </div>
                )}
                <div className="flex-1 min-w-0">
                    <h1 className="text-2xl font-black font-unbounded text-foreground leading-tight mb-2">
                        {title}
                    </h1>
                </div>
            </div>

            {/* Description - Full Text */}
            <div className="text-sm text-muted-foreground leading-relaxed mb-4">
                {description}
            </div>

            {/* Tags Row - Moved Below Description */}
            <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag, idx) => {
                    const Icon = tag.icon ? IconMap[tag.icon] : null;
                    return (
                        <Badge
                            key={idx}
                            className={`
                                border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider gap-1.5 shadow-sm backdrop-blur-md
                                ${tag.icon === 'certik' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : ''}
                                ${tag.icon === 'binance' ? 'bg-amber-500/10 text-amber-600 border-amber-500/30' : ''}
                                ${tag.icon === 'fire' ? 'bg-red-500/10 text-red-600 border-red-500/30' : ''}
                                ${!tag.icon ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/30' : ''}
                            `}
                        >
                            {Icon && <Icon className="w-3.5 h-3.5" />}
                            {tag.label}
                        </Badge>
                    );
                })}
            </div>

            {/* Links & Visit Button */}
            <div className="flex items-center gap-3">
                <Button className="flex-1 bg-foreground text-background font-bold font-unbounded hover:bg-foreground/90 transition-colors rounded-xl h-12 shadow-xl text-base">
                    Visit Website <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </div>
    );
}
