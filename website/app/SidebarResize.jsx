import {useEffect, useRef, useState} from 'react'

const key = 'hire4u.sidebarWidth'
const min = 232, standard = 288, max = 440
const limit = () => Math.min(max, Math.floor(window.innerWidth * 0.34))

export default function SidebarResize() {
  const handle = useRef(null)
  const drag = useRef(null)
  const [width, setWidth] = useState(standard)
  const [maximum, setMaximum] = useState(max)

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(key))
      if (saved >= min && saved <= max) setWidth(saved)
    } catch {}
    const resize = () => setMaximum(limit())
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  const current = Math.min(width, maximum)
  useEffect(() => {
    handle.current.closest('.app').style.setProperty('--sidebar-width', current + 'px')
  }, [current])

  function change(value, save = true) {
    const next = Math.max(min, Math.min(limit(), Math.round(value)))
    setWidth(next)
    if (save) {
      try { localStorage.setItem(key, String(next)) } catch {}
    }
  }

  return <div ref={handle} className="sidebarResize" role="separator" tabIndex={0}
    aria-label="Resize sidebar" aria-orientation="vertical"
    aria-valuemin={min} aria-valuemax={maximum} aria-valuenow={current}
    title="Drag or use arrow keys to resize. Double-click to reset."
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = {id:e.pointerId, offset:e.clientX-current, start:width}
    }}
    onPointerMove={e => {
      if (drag.current?.id === e.pointerId) change(e.clientX-drag.current.offset, false)
    }}
    onPointerUp={e => {
      if (drag.current?.id !== e.pointerId) return
      change(e.clientX-drag.current.offset)
      drag.current = null
    }}
    onLostPointerCapture={e => {
      if (drag.current?.id !== e.pointerId) return
      setWidth(drag.current.start)
      drag.current = null
    }}
    onDoubleClick={() => change(standard)}
    onKeyDown={e => {
      const values = {ArrowLeft:current-8, ArrowRight:current+8, Home:min, End:maximum, Enter:standard}
      if (!Object.hasOwn(values, e.key)) return
      e.preventDefault()
      change(values[e.key])
    }}
  />
}
