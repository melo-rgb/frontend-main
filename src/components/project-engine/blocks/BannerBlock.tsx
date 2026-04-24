interface BannerBlockProps {
    imageUrl: string;
    alt?: string;
    link?: string;
}

export function BannerBlock({ imageUrl, alt, link }: BannerBlockProps) {
    return (
        <div className="px-4 mb-6">
            <div className={`relative w-full aspect-[3/1] rounded-[var(--pj-radius-card)] overflow-hidden shadow-lg ${link ? 'cursor-pointer hover:opacity-90' : ''} transition-opacity`}>
                <img src={imageUrl} alt={alt || "Banner"} className="w-full h-full object-cover" />
            </div>
        </div>
    );
}
