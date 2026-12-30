// Viscosity, elasticity, density, branches, reflections, drift, attraction.
const [vis,elastic,density,branch,shine,drift,adhesion]=[62,72,54,46,64,58,70].map((v,i)=>clamp((Number.isFinite(bloom[i])?bloom[i]:v)/100))
// Draw contours with a changing cross section instead of constant-width strokes.
// Highlights follow the normals of the strand and break up around each bend.
function ribbon(c, points, color, offset, thickness, closed = false) {
  const count = points.length
  const path = new Path2D()
  for (const side of [1, -1]) {
    for (let j = 0; j <= count; j++) {
      const n = closed ? j % count : min(j, count - 1)
      const p = points[side === 1 ? n : count - 1 - n]
      const half = typeof thickness === 'number' ? thickness : thickness(p)
      const d = p.r * (offset + side * half)
      path.lineTo(p.x + p.nx * d, p.y + p.ny * d)
    }
  }
  c.fillStyle = color
  c.fill(path)
}

function coat(c, points, closed = false, fine=true) {
  // Round tight turns before offsetting the spine into two edges.
  if (!closed) {
    for (let pass = 0; pass < 2; pass++) {
      let prev = points[0]
      for (let i = 1; i < points.length - 1; i++) {
        const p = points[i],
          next = points[i + 1]
        const x = (prev.x + 2 * p.x + next.x) / 4,
          y = (prev.y + 2 * p.y + next.y) / 4
        prev = p
        points[i] = { ...p, x, y }
      }
    }
  }
  for (let i = 0; i < points.length; i++) {
    const p = points[i]
    const prev = points[i - 1] || (closed ? points.at(-1) : p)
    const next = points[i + 1] || (closed ? points[0] : p)
    const dx = next.x - prev.x,
      dy = next.y - prev.y
    const length = hypot(dx, dy) || 1
    p.nx = -dy / length
    p.ny = dx / length
    const facing = 0.55 * p.nx + 0.83 * p.ny
    p.light = smooth(0.57 + 0.48 * facing + 0.34 * sin(p.phase))
    p.glint = smooth(2.25 * (p.light - 0.52) + 0.22 * cos(1.7 * p.phase))
  }
  if(!fine){ribbon(c,points,'#12151b',0,1);return}
  // Paint a narrow contact shadow along the body, avoiding a full-screen blur.
  c.save()
  c.translate(0, 2)
  ribbon(c, points, '#00091a14', 0, 1.2, closed)
  ribbon(c, points, '#00091a1a', 0, 1.07, closed)
  c.restore()
  // The inward side of a clockwise rim faces the new page. Feather
  // reflected light over that lip without painting across the page content.
  if(closed&&shine>.08){
    c.save()
    c.globalAlpha=shine
    ribbon(c,points,'#778da517',1.48,p=>1.38*p.light,closed)
    ribbon(c,points,'#b9d2e727',1.29,p=>.74*p.glint,closed)
    ribbon(c,points,'#a9c9e244',1.14,p=>.22*p.glint,closed)
    c.restore()
  }
  ribbon(c, points, '#040508', 0, 1, closed)
  c.save()
  c.globalAlpha=.24+.76*shine
  ribbon(c, points, '#11151d', -0.29, (p) => 0.31 * p.light, closed)
  ribbon(c, points, '#28313e', -0.44, (p) => 0.16 * p.light, closed)
  if(shine>.1){
    ribbon(c,points,'#63768c',-.49,p=>.14*p.glint,closed)
    ribbon(c,points,'#e2f3ff',-.51,p=>(.05+.065*shine)*p.glint*p.glint,closed)
  }
  ribbon(c, points, '#303945', 0.69, (p) => 0.22 * (1 - 0.8 * p.light), closed)
  ribbon(c, points, '#bbccde', 0.7, (p) => 0.071 * smooth(0.75 - p.light + 0.32 * cos(p.phase)), closed)
  c.restore()
}

function makeField(canvas, wash, x, y, spreading, mobile, createWash) {
  canvas.dataset.bloom=''
  const root = document.documentElement
  const w = root.clientWidth,
    h = root.clientHeight
  if (!w || !h) return null
  const far = hypot(max(x, w - x), max(y, h - y))
  const scale = min(mobile ? min(w, h) / 530 : 1.55, far / 1110)
  // A bounded, CPU-backed drawing surface keeps ribbon tessellation off the GPU.
  const lean=mobile || navigator.hardwareConcurrency<=4
  const dpr=min(1.35,devicePixelRatio,Math.sqrt((lean?520000:1350000)/(w*h)))
  canvas.width = wash.width = Math.ceil(w * dpr)
  canvas.height = wash.height = Math.ceil(h * dpr)
  const c = canvas.getContext('2d', { willReadFrequently: true })
  const shade = createWash(wash, spreading, w, h)
  if (!c || !shade) return null
  c.scale(canvas.width / w, canvas.height / h)
  // Assign a few tendrils to the nearest visible page edges once per sweep.
  // Static coordinates avoid forcing layout during animation.
  const anchors=[]
  let reads=0
  for(const el of document.querySelectorAll('h1,h2,button,a[href],article,img')){
    if(anchors.length>=16||++reads>90)break
    if(el.closest('[hidden],[inert]'))continue
    const r=el.getBoundingClientRect()
    if(r.width<30||r.height<18||r.bottom<0||r.right<0||r.left>w||r.top>h)continue
    const left=max(0,r.left),right=min(w,r.right),top=max(0,r.top),bottom=min(h,r.bottom)
    if(right-left>w*.91&&bottom-top>h*.5)continue
    anchors.push({left,right,top,bottom})
  }
  const count = Math.round(10+density*(lean?20:36))
  const arms = Array.from({ length: count }, (_, i) => {
    const angle = (tau * (i + 0.42 * sin(i * 31) + .18*cos(i*2.3))) / count
    const seed = 3.71 * i
    return {
      angle,
      seed,
      dx: cos(angle),
      dy: sin(angle),
      length: (145+85*sin(8.6*i)+36*cos(i*17))*(1.42-.6*vis),
      onset: .035+.07*(1+sin(seed+1.8)),
      size: (13+6*cos(i*5.6)+3*sin(i*7.8))*(.68+.92*vis),
      speed: 17 + 4 * sin(i * 7),
      side: i % 2 ? 1 : -1,
    }
  })
  const segments = lean ? 144 : 288
  const trunkSteps = lean ? 20 : 34,
    forkSteps = lean ? 10 : 16
  const rootSteps = lean ? 5 : 8
  const angles = Array.from({ length: segments }, (_, i) => {
    const a = (i * tau) / segments
    return { a, dx: cos(a), dy: sin(a) }
  })
  let lastTime=0,detail=1,slow=0
  return (t) => {
    const now=performance.now()
    if(lastTime&&now-lastTime>32&&++slow>=3)detail=.65
    lastTime=now
    c.clearRect(0,0,w,h)
    // A compact meniscus forms around the switch. The reverse sweep
    // holds the tips a little longer, then the last drop contracts.
    const pulse=sin(PI*t)
    const bud=smooth(t/.085)*(1+.14*sin(t*66)*elastic)
    const u=clamp((t-.055)/.945)
    const advance=spreading?u*(.87-.38*vis)+smooth(u)*(.13+.38*vis):u*(.68+.32*u)
    const radius=(far+12)*advance+min(18,far*.06)*bud*(1-u)
    const wave=t*(spreading?5.8:-4.1)*(.4+drift)+.38*sin(t*tau)
    const strength=scale*smooth(t*6.2)*smooth((1-t)*5.5)
    const weight=min(radius*.64,scale*146)*smooth((1-t)*4.8)
    function boundary(a){
      const sweep=.54*sin(3*a+wave*.44)+.31*cos(5*a-wave*.39)+.15*sin(8*a+wave)
      // Smaller folds follow each lobe and relax first on retraction.
      const tissue=a+.046*sin(4*a-wave*.62)
      const relax=spreading?1:.58+.42*pulse
      const ripple=relax*(.085*sin(15*tissue-wave)+.053*cos(27*tissue+wave*.8))
      return radius+weight*(sweep*(1.12-.4*vis)+ripple*drift)
    }
    const rim = []
    const path = new Path2D()
    for (const { a, dx, dy } of angles) {
      const r = boundary(a)
      const px = x + dx * r,
        py = y + dy * r
      const phase = 11*a+wave+.65*sin(5*a-wave)
      rim.push({ x: px, y: py, r: strength*(14+4*sin(phase)+3*cos(7*a-wave))+bud*4*(1-u)**6, phase })
      path.lineTo(px, py)
    }
    path.closePath()
    shade(path, c)
    if(t<=0||t>=1)return
    coat(c, rim, true)
    if(u<.16&&shine>.05){
      // A rolling catchlight on the initial bead fades as it flattens.
      c.save()
      c.globalAlpha=shine*(1-smooth(u/.16))*bud
      c.beginPath()
      c.ellipse(x-radius*.29,y-radius*.4,radius*.31,radius*.1,-.5,0,tau)
      c.fillStyle='#cdddea'
      c.fill()
      c.restore()
    }

    for (const { angle, seed, dx, dy, length, size, speed, side, onset } of arms) {
      const base = boundary(angle)
      const bx = x + dx * base,
        by = y + dy * base
      if (bx < -90 * scale || bx > w + 90 * scale || by < -90 * scale || by > h + 90 * scale) continue
      // The tip finds purchase, stretches out and waits while the root catches up.
      // On release, adhesion holds each tip a little longer before it lets go.
      const grow=smooth((t-onset)/(.13+.16*vis))
      if(grow<.005)continue
      const cycle=t*speed*(.45+.83*drift)+seed
      const grip=smooth(.5+.5*sin(cycle))
      const hold=spreading?grip:smooth(.42+.68*sin(cycle-1))
      const pull=1+elastic*(hold-.35)*(spreading?.64:1.08)
      const reach=strength*grow*(length+15*drift*sin(cycle*.63))*pull
      const thickness=size*strength*Math.sqrt(grow)*(.96-.19*grip)/Math.sqrt(pull)
      const bend=(.35+.65*pulse)*drift*1.5*(spreading?1:.68+.32*pulse)
      // Sample along a trail fixed in page coordinates. As the root advances,
      // the same bends travel down the body rather than sliding over the page.
      function trail(distance) {
        const k = distance / scale
        return (
          (25 * sin(k * 0.025 + seed) + 10 * cos(k * 0.049 + seed * 3) + 22 * sin(k * 0.014 - seed)) *
          strength *
          bend
        )
      }
      const start = trail(base)
      // The leading tip sticks to a corner and curls around it. On retreat
      // the thinner filament holds on until the elastic neck pulls free.
      let ax=0,ay=0,grasp=0
      if(adhesion>0&&side>0){
        const tx=bx+dx*reach,ty=by+dy*reach
        const range=scale*(spreading?110:136)
        let total=0
        for(const rect of anchors){
          let qx=max(rect.left,min(rect.right,tx)),qy=max(rect.top,min(rect.bottom,ty))
          if(qx===tx&&qy===ty){
            const dx=min(tx-rect.left,rect.right-tx),dy=min(ty-rect.top,rect.bottom-ty)
            if(dx<dy)qx=tx-rect.left<rect.right-tx?rect.left:rect.right
            else qy=ty-rect.top<rect.bottom-ty?rect.top:rect.bottom
          }
          const ox=qx-tx,oy=qy-ty
          if(Math.abs(ox)>range||Math.abs(oy)>range)continue
          const weight=clamp(1-(ox*ox+oy*oy)/(range*range))**2
          ax+=ox*weight;ay+=oy*weight;total+=weight
        }
        if(total>0){
          grasp=smooth(total)*pulse*adhesion*grow
          ax=ax/total*grasp;ay=ay/total*grasp
        }
      }
      function center(u) {
        const distance = base + reach * u
        const offset =
          trail(distance) -
          start * (1 - smooth(u * 1.4)) +
          strength * grow * drift * u * (14 * sin(cycle - 5 * u) + 18 * side * cos(cycle * 0.52 - 6 * u))
        const stick=smooth((u-.22)/.78)
        const curl=grasp*scale*32*sin(PI*clamp(u))*stick
        return { x: x + dx * distance - dy * (offset+curl)+ax*stick,
                 y: y + dy * distance + dx * (offset+curl)+ay*stick }
      }
      const points = []
      // A submerged root narrows into the dark surface behind the advancing rim.
      for (let i = rootSteps; i > 0; i--) {
        const v = i / rootSteps
        const distance = base - 58 * strength * v
        const offset = (trail(distance) - start) * 0.56
        points.push({
          x: x + distance * dx - offset * dy,
          y: y + distance * dy + offset * dx,
          r: thickness * (1 - smooth(v)),
          phase: (distance / scale) * 0.064 - wave + seed,
        })
      }
      const steps=Math.round(trunkSteps*detail)
      for (let i=0;i<=steps;i++) {
        const u=i/steps
        const phase = ((base + reach * u) / scale) * 0.064 - wave + seed
        const taper = 0.72 * (1 - u) ** 2 + 0.28 * (1 - u) + 0.08
        const bulge = (0.15 * sin(phase) + 0.09 * cos(phase * 1.86 + elastic * u * u)) * smooth(u * 6)
        const tip = (0.11 + .17*grasp) * grip * smooth((u - 0.84) * 9)
        const r = thickness * (taper * (1 + bulge) + tip) * Math.sqrt(clamp((1 - u) * 18))
        points.push({ ...center(u), r, phase })
      }
      // Smaller filaments split away from the trunk on their own rhythm.
      const forks=Math.floor(branch*detail*(lean?1.6:2.4)+.49+.48*sin(seed+3))
      for (let j = 0; j < forks; j++) {
        const fork = []
        const origin=.22+.18*j+.055*sin(seed)
        const sign = j ? -side : side
        const split = seed + j * 2 + wave * 1.43
        const span=(.46+.13*sin(split))*grow
        for (let i = 0; i <= forkSteps; i++) {
          const u = i / forkSteps
          const p = center(origin + u * span)
          const spread = sign * strength * grow * u * (49 + 22 * sin(split + 4 * u) + 13 * sin(seed - u * 9))
          fork.push({
            x: p.x - dy * spread,
            y: p.y + dx * spread,
            r: thickness * (j ? 0.16 : 0.25) * (1 - u) ** 1.25,
            phase: split + u * 9,
          })
        }
        coat(c,fork,false,detail===1&&!lean)
      }
      coat(c, points)
    }
  }
}

