interface SpacerBlockProps {
    height: number;
}

export function SpacerBlock({ height = 20 }: SpacerBlockProps) {
    return <div style={{ height: `${height}px` }} />;
}
