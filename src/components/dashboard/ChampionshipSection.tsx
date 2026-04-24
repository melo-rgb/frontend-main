
import { Card } from "@/components/ui/card"
import { Trophy } from "lucide-react"
export function ChampionshipSection() {
    return (
        <div className="px-6 mb-10">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold font-unbounded uppercase tracking-tight">Championship</h3>
            </div>

            <Card className="p-0 overflow-hidden border-none text-white bg-neutral-900 shadow-xl group cursor-pointer">
                {/* Background Image Placeholder */}
                <div className="h-32 bg-gradient-to-r from-blue-900 to-indigo-900 relative">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2671&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay"></div>
                    <div className="absolute inset-0 flex items-center justify-between px-6">
                        <div className="space-y-1">
                            <div className="text-[10px] uppercase tracking-widest font-bold bg-white/20 backdrop-blur-sm self-start inline-block px-2 py-1 rounded text-white mb-2">
                                Season 2
                            </div>
                            <h4 className="text-xl font-black font-unbounded uppercase italic">
                                Monthly<br />Race
                            </h4>
                        </div>
                        <Trophy className="w-16 h-16 text-yellow-500/80 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)] rotate-12 group-hover:scale-110 transition-transform duration-500" />
                    </div>
                </div>

                <div className="p-4 flex items-center justify-between bg-white/5 backdrop-blur-md">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Your Rank</span>
                        <span className="text-lg font-bold font-unbounded text-white">#42</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Ends In</span>
                        <span className="text-sm font-bold font-mono text-white">12d 04h</span>
                    </div>
                </div>
            </Card>
        </div>
    )
}
