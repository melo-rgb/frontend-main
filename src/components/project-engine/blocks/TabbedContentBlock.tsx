
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockRenderer } from './Registry';
import type { ProjectBlock } from '@/types/project-engine';

export interface TabbedContentBlockProps {
    tabs: {
        id: string;
        label: string;
        content: ProjectBlock[]; // Blocks to render inside this tab
    }[];
}

export function TabbedContentBlock({ tabs }: TabbedContentBlockProps) {
    const [activeTab, setActiveTab] = useState(tabs[0].id);

    const activeContent = tabs.find(t => t.id === activeTab)?.content || [];

    return (
        <div className="min-h-screen">
            {/* Tab Headers */}
            <div className="sticky top-[64px] z-40 bg-[var(--pj-background)]/95 backdrop-blur-xl border-b border-white/5 px-6 pt-2 pb-0 mb-6">
                <div className="flex items-center gap-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "pb-3 text-sm font-bold font-unbounded relative transition-colors",
                                activeTab === tab.id ? "text-white" : "text-white/40 hover:text-white/70"
                            )}
                        >
                            {tab.label}
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--pj-primary)] shadow-[0_0_10px_var(--pj-primary)] rounded-full"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="min-h-[500px]"
                >
                    {activeContent.map((block, idx) => (
                        <BlockRenderer key={block.id || idx} block={block} />
                    ))}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
