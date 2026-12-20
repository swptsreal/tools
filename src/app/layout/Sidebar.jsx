import { useMemo, useState } from 'react'
import { Input } from 'antd'
import { NavLink } from 'react-router-dom'
import { Search } from 'lucide-react'
import { BrandLogo } from '../../shared/components/BrandLogo.jsx'
import { tools } from '../../tools/registry.js'

function groupTools(toolList) {
    return toolList.reduce((result, tool) => {
        const group = tool.group || 'Tools'
        result[group] = result[group] || []
        result[group].push(tool)
        return result
    }, {})
}

export function Sidebar({ className = '', onNavigate }) {
    const [query, setQuery] = useState('')

    const groups = useMemo(() => {
        const term = query.trim().toLowerCase()
        const visibleTools = term
            ? tools.filter((tool) =>
                  [tool.name, tool.group, tool.description, tool.id]
                      .filter(Boolean)
                      .join(' ')
                      .toLowerCase()
                      .includes(term)
              )
            : tools

        return groupTools(visibleTools)
    }, [query])

    const groupEntries = Object.entries(groups)

    return (
        <aside className={`app-sidebar ${className}`.trim()}>
            <div className="brand sidebar-brand">
                <BrandLogo size={24} />
                <strong>Useful Tools</strong>
            </div>
            <div className="sidebar-search">
                <Input
                    prefix={<Search size={15} />}
                    placeholder="Search tools..."
                    aria-label="Search tools"
                    allowClear
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </div>
            {groupEntries.length ? (
                groupEntries.map(([group, groupTools]) => (
                    <section className="tool-group" key={group}>
                        <h2>{group}</h2>
                        <nav>
                            {groupTools.map((tool) => {
                                const Icon = tool.icon
                                return (
                                    <NavLink
                                        key={tool.id}
                                        to={`/tools/${tool.id}`}
                                        onClick={onNavigate}
                                    >
                                        <Icon size={16} />
                                        <span>{tool.name}</span>
                                    </NavLink>
                                )
                            })}
                        </nav>
                    </section>
                ))
            ) : (
                <p className="sidebar-empty">No tools found.</p>
            )}
        </aside>
    )
}
