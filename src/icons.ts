const paths:Record<string,string>={
  sound:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 10 5 5m0-5-5 5"/>',
  help:'<path stroke-width="3" d="M7 8a5 4.5 0 1 1 8 3.6c-2 1.3-3 1-3 3.4m0 4.5v.1"/>',
  pause:'<path stroke-width="4.5" d="M8 6v12m8-12v12"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cup:'<path d="M3 9h14v4a7 6 0 0 1-14 0Zm14 1h2a3 3 0 0 1-3 6M2 21h17M6 5 5 3m6 2-1-3m6 3-1-2"/>',
  book:'<path d="M5 19V5q0-2 2-2h12v18H7a2 2 0 0 1 0-4h12M9 3v7l2-1.5 2 1.5V3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path stroke-width="3" d="m4 12 5 5L20 6"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  save:'<path d="M12 3v12l-5-5m5 5 5-5M4 16v5h16v-5"/>',
  home:'<path d="M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.4" transform="rotate(-28 4 10)"/><ellipse cx="20" cy="10" rx="2.4" ry="3.4" transform="rotate(28 20 10)"/><ellipse cx="9" cy="6" rx="2.5" ry="3.6"/><ellipse cx="15" cy="6" rx="2.5" ry="3.6"/><path d="M12 11C8 11 2 18 6 21c2 1.6 4 0 6 0s4 1.6 6 0c4-3-2-10-6-10"/></g>',
  bean:'<ellipse cx="12" cy="12" rx="7.5" ry="10.5" transform="rotate(39 12 12)"/><path d="M6 20c0-10 12-6 12-16"/>',
  drop:'<path d="M12 2c-2 4-7 9-7 13a7 7 0 0 0 14 0c0-4-5-9-7-13Z"/>'
}
export const icon=(name:string)=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
