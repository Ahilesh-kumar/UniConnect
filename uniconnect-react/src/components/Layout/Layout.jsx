import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import './Layout.css'

function Layout({ children }) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

    return (
        <div className={`layout ${sidebarCollapsed ? 'collapsed' : ''}`}>
            <Sidebar
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            />
            <div className="main-content">
                <Header />
                <main className="page-content">
                    {children}
                </main>
            </div>
        </div>
    )
}

export default Layout
