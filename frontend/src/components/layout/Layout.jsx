import React from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import '../../styles/layout/layout.css'

function Layout({ children }) {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-wrapper">
        <Navbar />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout
