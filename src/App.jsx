import React, { useState, useEffect, useCallback, useRef } from 'react'
import EmulatorGame from './components/EmulatorGame'
import './App.css'

const ArcadeCarousel = ({ items, activeIndex, onSelect }) => {
  const trackRef = useRef(null)

  useEffect(() => {
    if (trackRef.current) {
      const offset = (window.innerWidth / 2) - (activeIndex * 150) - 75
      trackRef.current.style.transform = `translateX(${offset}px)`
    }
  }, [activeIndex])

  return (
    <div className="carousel-container">
      <div className="carousel-track" ref={trackRef}>
        {items.map((item, index) => (
          <div 
            key={item.id} 
            className={`carousel-item ${index === activeIndex ? 'active' : ''}`}
            onClick={() => onSelect(index)}
          >
            <div className="carousel-item-icon">{item.icon}</div>
            <div className="carousel-item-label">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

import gamesDb from './gamesDb.json'

function App() {
  const [viewMode, setViewMode] = useState('EMULATOR_SELECT') // EMULATOR_SELECT, GAME_SELECT, PLAYING
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedEmulatorId, setSelectedEmulatorId] = useState(null)

  const emulators = [
    { id: 'gba', label: 'Game Boy Advance', icon: '🎮', core: 'gba' },
    { id: 'snes', label: 'Super Nintendo', icon: '🕹️', core: 'snes' },
    { id: 'nes', label: 'Nintendo NES', icon: '📺', core: 'nes' },
  ]

  const currentItems = viewMode === 'EMULATOR_SELECT' ? emulators : (selectedEmulatorId ? gamesDb[selectedEmulatorId] || [] : [])

  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowLeft':
        setActiveIndex(prev => {
          if (prev > 0) return prev - 1
          return currentItems.length > 0 ? currentItems.length - 1 : 0
        })
        break
      case 'ArrowRight':
        setActiveIndex(prev => {
          if (prev < currentItems.length - 1) return prev + 1
          return 0
        })
        break
      case 'Enter':
        if (viewMode === 'EMULATOR_SELECT') {
          if (currentItems.length > 0) {
            setSelectedEmulatorId(currentItems[activeIndex].core)
            setViewMode('GAME_SELECT')
            setActiveIndex(0)
          }
        } else if (viewMode === 'GAME_SELECT') {
          if (currentItems.length > 0) {
            setViewMode('PLAYING')
          }
        }
        break
      case 'Escape':
        if (viewMode === 'PLAYING') {
          setViewMode('GAME_SELECT')
        } else if (viewMode === 'GAME_SELECT') {
          setViewMode('EMULATOR_SELECT')
          setSelectedEmulatorId(null)
          setActiveIndex(0)
        }
        break
    }
  }, [viewMode, currentItems, activeIndex])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const selectedItem = currentItems.length > 0 ? currentItems[activeIndex] : null

  return (
    <div className="arcade-cabinet">
      {/* Top Banner */}
      <div className="arcade-header">
        <h1 className="arcade-title">
          {viewMode === 'EMULATOR_SELECT' ? 'SYSTEM SELECT' : 
           viewMode === 'GAME_SELECT' ? 'GAME SELECT' : 'NOW PLAYING'}
        </h1>
      </div>

      {/* Main Screen */}
      <div className="crt-container">
        <div className="game-viewport">
          {viewMode !== 'PLAYING' ? (
            <div style={{ textAlign: 'center', transition: 'all 0.5s', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              {selectedItem ? (
                <>
                  {selectedItem.cover ? (
                    <img 
                      src={selectedItem.cover} 
                      alt={selectedItem.label} 
                      style={{ 
                        maxHeight: '60%', 
                        maxWidth: '80%', 
                        border: '4px solid var(--arcade-yellow)',
                        boxShadow: '0 0 20px var(--arcade-yellow)',
                        marginBottom: '20px'
                      }} 
                    />
                  ) : (
                    <div style={{ fontSize: '5rem', marginBottom: '20px' }}>{selectedItem.icon}</div>
                  )}
                  <div className="game-title-overlay">{selectedItem.label}</div>
                  <div className="pixel-text" style={{ color: '#fff', fontSize: '1rem', animation: 'pulsate 1.5s infinite', marginTop: '20px' }}>
                    PRESS [ENTER] TO {viewMode === 'EMULATOR_SELECT' ? 'CHOOSE SYSTEM' : 'PLAY'}
                  </div>
                </>
              ) : (
                <div className="pixel-text" style={{ color: 'var(--arcade-pink)', fontSize: '1.5rem', marginTop: '20px' }}>
                  NO GAMES FOUND
                </div>
              )}
            </div>
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="pixel-text" style={{ alignSelf: 'flex-start', marginBottom: '10px', color: 'var(--arcade-pink)' }}>
                [ESC] TO EXIT
              </div>
              <div style={{ flex: 1, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                 {(selectedEmulatorId && selectedItem) && (
                   <EmulatorGame core={selectedEmulatorId} romUrl={selectedItem.file} />
                 )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selector Carousel */}
      {viewMode !== 'PLAYING' && (
        <ArcadeCarousel 
          items={currentItems} 
          activeIndex={activeIndex} 
          onSelect={(idx) => { setActiveIndex(idx); }} 
        />
      )}

      {/* Footer Instructions */}
      <div className="arcade-footer">
        <div>← / → NAVIGATE</div>
        <div>[ENTER] SELECT</div>
        {viewMode !== 'EMULATOR_SELECT' && <div>[ESC] BACK</div>}
      </div>

      <style>{`
        @keyframes pulsate {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

export default App
