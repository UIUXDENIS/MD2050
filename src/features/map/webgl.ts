export function hasWebGL(): boolean { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
