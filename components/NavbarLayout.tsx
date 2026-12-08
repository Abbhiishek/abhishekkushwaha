"use client";

import { actions } from "@/lib/actions";
import { KBarProvider } from "kbar";
import { usePathname } from "next/navigation";
import Palette from "./CMD";
import NavigationDock from "./NavigationDock";

function NavbarLayout({ children }: { children: React.ReactNode }) {

    const currentRoute = usePathname()
    return (
        <KBarProvider actions={actions}>
            <main className="flex flex-col overflow-x-hidden min-h-screen items-center max-h-auto relative">
                <Palette />
                <NavigationDock path={currentRoute} />
                <div className="flex w-full h-full max-w-6xl mx-auto justify-center text-center px-3 pb-28 sm:px-4 lg:px-24 lg:pb-16">
                    {children}
                </div>
            </main>
        </KBarProvider>
    )
}

export default NavbarLayout
