export { };

declare global {
    interface Window {
        devLogin: (token?: string) => void;
        devLogout: () => void;
        gtag: (...args: unknown[]) => void;
    }
}
