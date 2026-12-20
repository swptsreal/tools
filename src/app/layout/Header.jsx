import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from 'antd'
import { Menu } from 'lucide-react'
import { BrandLogo } from '../../shared/components/BrandLogo.jsx'
import { tools } from '../../tools/registry.js'

export function AppHeader({ actions, onOpenNavigation }) {
    const { pathname } = useLocation()
    const normalizedPath = pathname.replace(/\/+$/, '') || '/'
    const activeTool = useMemo(
        () => tools.find((tool) => normalizedPath === `/tools/${tool.id}`),
        [normalizedPath]
    )

    return (
        <header className="app-header">
            <div className="mobile-header-row">
                <div className="mobile-header-brand">
                    <BrandLogo size={22} />
                    <strong>Useful Tools</strong>
                </div>
                <Button
                    aria-label="Open navigation"
                    icon={<Menu size={18} />}
                    onClick={onOpenNavigation}
                />
            </div>
            <div className="header-main">
                {activeTool ? (
                    <div className="header-tool">
                        <h1>{activeTool.name}</h1>
                        <p>{activeTool.description}</p>
                    </div>
                ) : null}
            </div>
            {actions ? <div className="header-actions">{actions}</div> : null}
        </header>
    )
}
