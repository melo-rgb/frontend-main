import React, { createContext, useContext } from 'react';

const ProjectThemeContext = createContext<React.CSSProperties | undefined>(undefined);

export function ProjectThemeProvider({ children, variables }: { children: React.ReactNode, variables: React.CSSProperties }) {
    return (
        <ProjectThemeContext.Provider value={variables}>
            {children}
        </ProjectThemeContext.Provider>
    );
}

export function useProjectTheme() {
    return useContext(ProjectThemeContext);
}
