import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
// import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageSquare, Share2, Sparkles, Send } from 'lucide-react';
import { useState } from 'react';

export interface FeedBlockProps {
    projectTitle: string;
}

export function FeedBlock({ projectTitle }: FeedBlockProps) {
    const [isApplied, setIsApplied] = useState(false);

    // Mock Feed Data
    const posts = [
        {
            id: 1,
            author: "CryptoKing",
            avatar: "https://github.com/shadcn.png",
            role: "KOL",
            time: "2h ago",
            content: "Just checked out the new ANOME season! The gameplay is insane. 🔥 Check out my guide on how to maximize your APY.",
            image: "/placeholder-banner.jpg", // Need a real asset fallback?
            likes: 124,
            comments: 45
        },
        {
            id: 2,
            author: "NFT_DeGen",
            avatar: "https://github.com/shadcn.png",
            role: "Ambassador",
            time: "5h ago",
            content: "Anyone else grinding the 'Reach Level 10' task? I'm stuck at level 8! 😭 Need help!",
            likes: 56,
            comments: 12
        }
    ];

    return (
        <div className="space-y-8 pb-24">

            {/* Content To Earn Promo Card Removed (Moved inside Feed) */}

            {/* Feed Stream */}
            <div className="space-y-8 pl-4 border-l-2 border-dashed border-border/50 ml-3">
                <div className="pl-6 relative">
                    <span className="absolute -left-[25px] top-0 w-3 h-3 rounded-full bg-primary ring-4 ring-background" />
                    <h3 className="text-lg font-bold font-unbounded text-foreground mb-6">Community Feed</h3>
                </div>

                {posts.map((post, index) => (
                    <div key={post.id}>
                        {/* Insert Content To Earn Promo Card after the first post */}
                        {index === 1 && (
                            <div className="relative pl-6 mb-8">
                                <span className="absolute -left-[25px] top-8 w-3 h-3 rounded-full bg-cyan-400 ring-4 ring-background animate-pulse shadow-[0_0_10px_theme(colors.cyan.400)]" />

                                {/* Diamond Glass Card with Blinking Border */}
                                <div className="relative overflow-hidden rounded-2xl p-6 group transition-all duration-500 hover:scale-[1.02] border-2 border-cyan-400/30 animate-border-pulse shadow-[0_0_15px_rgba(34,211,238,0.2)]">

                                    {/* Glass Background Layer */}
                                    <div className="absolute inset-0 bg-white/60 dark:bg-white/5 backdrop-blur-2xl border border-white/40 dark:border-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] dark:shadow-none" />

                                    {/* Diamond Prismatic Gradient (Iridescence) */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-cyan-100/30 dark:from-transparent dark:via-white/5 dark:to-cyan-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />

                                    {/* Animated Sheen/Reflection */}
                                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />

                                    <div className="relative z-10">
                                        {/* Header */}
                                        <div className="flex items-center gap-2.5 mb-3">
                                            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 backdrop-blur-sm">
                                                <Sparkles className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 fill-cyan-400/20" />
                                            </div>
                                            <span className="text-[10px] font-black font-unbounded text-cyan-700 dark:text-cyan-300 uppercase tracking-widest">
                                                Diamond Creator
                                            </span>
                                        </div>

                                        <h3 className="text-2xl font-black font-unbounded text-foreground mb-3 leading-tight drop-shadow-sm">
                                            Content To Earn
                                        </h3>

                                        <p className="text-sm font-medium text-muted-foreground mb-8 leading-relaxed max-w-[90%]">
                                            Create content for <span className="text-foreground font-bold">{projectTitle}</span>. <br />
                                            Unlock exclusive <span className="text-cyan-600 dark:text-cyan-400 font-bold">Diamond Rewards</span> & USDT.
                                        </p>

                                        <Dialog>
                                            <DialogTrigger
                                                className="w-full h-12 rounded-xl font-black text-sm tracking-wider font-unbounded shadow-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white border border-white/20 hover:scale-[1.02] active:scale-95 transition-all duration-200"
                                            >
                                                <span className="flex items-center gap-2 justify-center">
                                                    <Sparkles className="w-4 h-4" /> Apply Now
                                                </span>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-md bg-[#1a1626] border-white/10 text-white">
                                                <DialogHeader>
                                                    <DialogTitle className="font-unbounded">Apply for Creator Program</DialogTitle>
                                                    <DialogDescription className="text-white/60">
                                                        Submit your profile to join the ANOME Content Network.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                {!isApplied ? (
                                                    <div className="space-y-4 py-4">
                                                        <div className="space-y-2">
                                                            <Label>Social Handle (X/Twitter)</Label>
                                                            <Input placeholder="@username" className="bg-black/20 border-white/10" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Profile Link</Label>
                                                            <Input placeholder="https://x.com/..." className="bg-black/20 border-white/10" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Why you?</Label>
                                                            <Textarea placeholder="Tell us about your community..." className="bg-black/20 border-white/10 resize-none min-h-[100px]" />
                                                        </div>
                                                        <Button
                                                            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                                                            onClick={() => setIsApplied(true)}
                                                        >
                                                            Submit Application
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div className="py-10 flex flex-col items-center text-center">
                                                        <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mb-4">
                                                            <Send className="w-8 h-8" />
                                                        </div>
                                                        <h3 className="text-xl font-bold text-white mb-2">Application Sent!</h3>
                                                        <p className="text-white/60 text-sm">We'll review your profile and get back to you within 24 hours.</p>
                                                    </div>
                                                )}
                                            </DialogContent>
                                        </Dialog>
                                    </div>

                                    {/* Diamond Refraction Art (Background) */}
                                    <div className="absolute -top-10 -right-10 w-48 h-48 bg-cyan-400/20 blur-[50px] rounded-full mix-blend-screen pointer-events-none" />
                                    <div className="absolute top-1/2 left-0 w-32 h-32 bg-blue-400/10 blur-[40px] rounded-full mix-blend-screen pointer-events-none" />

                                    {/* "Diamond" geometric overlay lines for structure */}
                                    <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/diamond-upholstery.png')] mix-blend-overlay" />
                                </div>
                            </div>
                        )}

                        <div className="relative pl-6">
                            {/* Timeline Node */}
                            <div className="absolute -left-[25px] top-4 w-3 h-3 rounded-full bg-border ring-4 ring-background group-hover:bg-primary transition-colors" />

                            <div className="bg-background/80 dark:bg-[#1a1a1a]/40 border border-border/60 hover:border-primary/30 rounded-2xl p-5 backdrop-blur-md transition-all shadow-sm hover:shadow-md">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-10 h-10 border border-border">
                                            <AvatarImage src={post.avatar} />
                                            <AvatarFallback>U</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-foreground">{post.author}</span>
                                                {post.role === 'KOL' && (
                                                    <Badge className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20 px-1.5 py-0 text-[10px]">KOL</Badge>
                                                )}
                                            </div>
                                            <span className="text-xs text-muted-foreground">{post.time}</span>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-sm text-foreground/90 mb-4 leading-relaxed">
                                    {post.content}
                                </p>

                                <div className="flex items-center gap-6 pt-3 border-t border-border/40">
                                    <button className="flex items-center gap-2 text-xs text-muted-foreground hover:text-red-500 transition-colors group">
                                        <Heart className="w-4 h-4 group-hover:fill-current transition-all" /> {post.likes}
                                    </button>
                                    <button className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors">
                                        <MessageSquare className="w-4 h-4" /> {post.comments}
                                    </button>
                                    <button className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors ml-auto">
                                        <Share2 className="w-4 h-4" /> Share
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}
