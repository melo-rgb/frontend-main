import { setAuthToken, setUserAvatar, setUserNickname, removeAuthToken } from '@/api/client';

export function initDevTools() {
    if (typeof window === 'undefined') return;

    window.devLogin = (token?: string) => {
        const dummyToken = token || 'dev-dummy-jwt-token';


        setAuthToken(dummyToken);
        setUserNickname('DevUser');
        setUserAvatar('https://api.dicebear.com/7.x/avataaars/svg?seed=DevUser');

        window.location.reload();
    };

    window.devLogout = () => {

        removeAuthToken();
        localStorage.removeItem('nickname');
        localStorage.removeItem('avatarUrl');

        window.location.reload();
    };

}
