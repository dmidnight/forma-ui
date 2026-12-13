'use client'

import { memo, useId } from 'react'

export type IslandId = 'santorini' | 'bora' | 'kyoto' | 'zermatt' | 'marrakech'

const palettes = {
  santorini: ['#238dcc', '#36dded', '#0b638d', '#064168'],
  bora: ['#18abbd', '#58f3de', '#0e8092', '#044560'],
  kyoto: ['#5b9c59', '#bde479', '#58794e', '#364550'],
  zermatt: ['#348eaa', '#8ee4e3', '#285a78', '#1a3a59'],
  marrakech: ['#eda35f', '#ffe19f', '#c56d41', '#853e36'],
} as const

function Palm({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="11" rx="25" ry="4" fill="#284655" opacity=".18" />
      <path d="M-6 0 Q12-47 -8-82 Q18-50 4 0Z" fill="#854b2a" />
      <path d="M-6 0 Q12-47 -8-82 Q15-50 -2 0Z" fill="#e28943" />
      <g transform="translate(-6 -78)">
        {[-135, -69, -33, 0, 54, 108].map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path d="M0 0 Q22-23 46 8 Q28-1 25 1 L21-3 22 1 14 0 9-4 11 1Z" fill={i % 2 ? '#198963' : '#00695e'} />
            <path d="M0 0 Q22-23 46 8 Q26-9 0 0" fill={i % 2 ? '#a1c543' : '#67bf48'} />
          </g>
        ))}
        <circle r="5" fill="#ac5c29" />
      </g>
    </g>
  )
}

function House({ x, y, size = 1, dome, sand }: {
  x: number
  y: number
  size?: number
  dome?: string
  sand?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-34-11 5 1 46-5 58-17 23-25Z" fill="#1b2d51" opacity=".24" />
      <path d="M-34-54 4-42 4 0 -34-11Z" fill={sand ? '#ffaf76' : '#fff6de'} />
      <path d="M4-42 34-58 34-16 4 0Z" fill={sand ? '#bb5c48' : '#91b1d4'} />
      <path d="M-34-54 -6-70 34-58 4-42Z" fill={sand ? '#ffdd9b' : '#fff'} />
      <path d="M-10-4V-24 q5-8 10 2V-1 M-29-30v-12l9 3v12Z" fill={sand ? '#315365' : '#075099'} />
      <path d="M12-18v-13l6-3v13ZM25-25v-12l5-3v12Z" fill="#25395d" />
      <path d="M-34-50 4-38 34-54" stroke="#423441" strokeWidth="2.5" fill="none" opacity=".16" />
      {dome && (
        <>
          <ellipse cx="7" cy="-56" rx="23" ry="8" fill="#285095" opacity=".28" />
          <path d="M-18-56V-77H18V-56Q0-48 -18-56" fill="#fff9e4" />
          <path d="M4-52V-76H18V-56Q13-53 4-52" fill="#aec4db" />
          <path d="M-9-61v-8q3-7 6 0v9 M8-60v-10q3-6 5-1v9" fill="#1e497c" />
          <path d="M-20-77C-20-105 20-105 20-77Q0-69-20-77" fill={dome} />
          <path d="M-20-77Q-15-95 2-98Q-9-94-9-74Z" fill="#d3fcff" opacity=".34" />
          {sand ? <circle cy="-100" r="3" fill="#e09a28" /> : <path d="M0-97v-12m-4 4h8" stroke="#fff" strokeWidth="2" />}
        </>
      )}
    </g>
  )
}

function Boat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="2" rx="23" ry="4" fill="#216486" opacity=".5" />
      <path d="M-22-7Q0-2 21-6L12 1H-15Z" fill="#fff5d9" />
      <path d="M-18-3Q0 2 16-3L10 2H-11Z" fill="#bc5041" />
      <path d="M-16-11 -1-48V-8Z" fill="#fffdf5" />
      <path d="M2-41 18-10 2-8Z" fill="#ffbe58" />
    </g>
  )
}

function Santorini({ dome }: { dome: string }) {
  return (
    <>
      <path d="M55 239 111 186 186 164 222 127 361 161 401 190 420 230 374 257 307 244 258 266 193 261 159 278 90 263Z" fill="#936456" />
      <path d="M55 239 126 171 165 224 159 278 90 263Z M194 262 206 193 245 202 258 266Z" fill="#d4996a" />
      <path d="M98 244 156 211 140 274Z M270 180 314 199 318 248 295 248Z M358 205 420 230 374 257 340 248Z" fill="#61495c" />
      <path d="M67 243 120 184 205 130 318 153 395 194 361 228 303 216 251 244 176 224 126 244Z" fill="#587d54" />
      <path d="M304 226 276 237 248 235 215 259 178 266 169 273 219 284 259 260 280 256 296 264 330 252Z" fill="#bd895c" />
      <path d="M245 216 263 239 216 271" fill="none" stroke="#fde8bb" strokeWidth="13" />
      <path d="M245 216 263 239 216 271" fill="none" stroke="#c38b6f" strokeWidth="13" strokeDasharray="1.5 4" />
      <path d="M200 271 215 269 268 283 255 288Z" fill="#fff4cd" />
      <path d="M200 271 255 288 268 283V289L255 294 200 278Z" fill="#845c50" />
      <path d="M154 195Q131 146 157 102Q178 153 154 195 M327 196Q310 172 327 101Q341 145 327 196 M342 190Q328 137 340 124Q362 165 342 190" fill="#035953" />
      <House x={122} y={220} size={0.84} dome={dome} />
      <House x={180} y={176} size={0.96} />
      <House x={297} y={180} size={0.78} dome={dome} />
      <House x={361} y={215} size={0.96} />
      <House x={234} y={208} size={1.56} dome={dome} />
      <House x={295} y={228} size={0.91} />
      <House x={170} y={234} size={1.05} />
      <House x={107} y={249} size={0.72} />
      <House x={387} y={231} size={0.65} dome={dome} />
      <path d="M135 215q-16-12-12-25t18-4q13-9 14 5t-14 19v20Z M310 208q-10-23 10-20t15 12l-8 9-3 21Z" fill="#c52c6b" />
      <path d="M136 201q-23-12-9-21t17 8q10-8 14 2t-16 5 M310 201q-8-14 4-19t16 10q-6 7-12 1" fill="#ff62a2" />
      <Boat x={303} y={286} />
    </>
  )
}

function Bora() {
  return (
    <>
      <path d="M65 241Q88 172 228 168T415 210Q393 265 254 237T172 276Q94 279 65 241" fill="#a9ffe7" />
      <path d="M77 236Q88 183 228 172T404 207Q377 246 260 226T159 270Q104 270 77 236" fill="#fff1b6" />
      <path d="M111 215 172 102 193 96 210 121 243 60 265 48 286 93 308 80 341 155 390 209Z" fill="#06765d" />
      <path d="M111 215 172 102 193 96 165 186 210 121 243 60 265 48 225 166 308 80 277 180Z" fill="#7dc450" />
      <path d="M178 223 193 96 210 121 198 179 265 48 267 157 307 80 326 161 365 202Z" fill="#034e54" opacity=".71" />
      <path d="M91 218Q144 182 179 196Q215 123 258 173Q307 137 373 206Q277 191 192 224Z" fill="#1b9263" />
      <Palm x={309} y={204} size={0.95} />
      <Palm x={158} y={233} size={1.21} />
      <Palm x={191} y={233} size={0.79} />
      <Palm x={103} y={236} size={0.71} />
      <path d="M145 245 231 280 377 232" stroke="#8c543e" strokeWidth="12" fill="none" />
      <path d="M145 242 231 277 377 229" stroke="#e3a763" strokeWidth="12" strokeDasharray="3 1" fill="none" />
      {[[380, 241], [320, 262], [254, 284]].map(([x, y]) => (
        <g transform={`translate(${x} ${y})`} key={x}>
          <ellipse cx="4" rx="34" ry="10" fill="#00586c" opacity=".35" />
          <path d="M-20-2V-12 M20-2V-12 M0 5V-6" stroke="#764a36" strokeWidth="5" />
          <path d="M-23-13V-33L23-35V-12L0-6Z" fill="#d5873b" />
          <path d="M-23-13V-33L0-30V-6Z" fill="#ffe2a4" />
          <path d="M-16-12V-26L-7-23V-9ZM7-16V-24L17-27V-19Z" fill="#5f492e" />
          <path d="M-31-31 0-59 30-31 0-23Z" fill="#f1ad41" />
          <path d="M0-59 30-31 0-23Z" fill="#b46525" />
          <path d="M-24-31 -2-54 -10-29Z" fill="#ffd473" />
        </g>
      ))}
      <Boat x={136} y={290} />
    </>
  )
}

function Kyoto() {
  return (
    <>
      <path d="M61 244 106 180 145 125 185 146 245 90 315 144 347 113 422 224 374 255 209 224 118 268Z" fill="#69ad66" />
      <path d="M115 206 145 125 187 199 245 90 262 227 348 113 422 224 352 202 112 240Z" fill="#226863" />
      <path d="M381 197Q440 244 326 247T221 317L134 306Q104 230 268 232T381 197" fill="#5bc1c1" />
      <path d="M158 277h17m4-6h9m-38 16h18m12 6h20m-32 9h6m85-61h26m-55 9h13" stroke="#c7ffff" strokeWidth="3" />
      <path d="M250 194Q310 227 217 241T85 267" stroke="#fff3b3" strokeWidth="19" fill="none" />
      <path d="M121 260Q158 234 198 261L198 274Q155 247 121 274Z" fill="#a62c24" />
      <path d="M121 260Q158 234 198 261" stroke="#ffb565" strokeWidth="5" fill="none" />
      {[0, 1, 2, 3, 4].map((layer) => (
        <g transform={`translate(240 ${220 - layer * 32}) scale(${1.22 - layer * 0.12})`} key={layer}>
          <path d="M-42 0V-36H42V0Z" fill="#b02920" />
          <path d="M-42-10H42" stroke="#ffba5b" strokeWidth="12" strokeDasharray="6 6" />
          <path d="M-75-34Q-43-26 0-58Q33-27 75-34L51-18H-55Z" fill="#132e41" />
          <path d="M-75-34Q-43-26 0-58Q-19-30-55-28Z" fill="#409591" />
          <path d="M-75-34Q0-20 75-34" stroke="#fece73" fill="none" strokeWidth="3" />
        </g>
      ))}
      <path d="M240 59V15" stroke="#294754" strokeWidth="5" />
      <path d="M237 44L243 34M237 52L243 42" stroke="#efb342" strokeWidth="7" />
      {[[119, 228, 1.2], [375, 204, 1.1], [337, 225, 0.81], [85, 257, 0.71], [280, 278, 0.65]].map(([x, y, s]) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} key={x}>
          <ellipse rx="29" ry="6" fill="#2b4c5c" opacity=".28" />
          <path d="M0 0V-40L19-73 M0-39L-23-78" stroke="#503138" strokeWidth="8" fill="none" />
          <path d="M-36-46Q-65-62-31-79Q-28-115 7-100Q34-117 38-85Q73-71 39-52Q41-25 3-38Q-25-26-36-46" fill="#f06c8a" />
          <path d="M-36-46Q-65-62-31-79Q-28-115 7-100Q34-117 38-85L4-76Q6-52-22-59Z" fill="#ffb1c1" />
          <path d="M-31-79Q-28-115 7-100Q34-117 38-85Q23-100 3-83Q-9-95-31-79" fill="#ffe2dc" />
        </g>
      ))}
      <path d="M316 282V201M374 282V201M298 224H391M294 202H396" stroke="#ab261a" strokeWidth="11" />
      <path d="M288 195Q346 203 402 195" stroke="#0e4150" strokeWidth="9" fill="none" />
    </>
  )
}

function Zermatt() {
  return (
    <>
      <path d="M52 244 116 125 158 153 240 19 265 34 321 120 348 91 439 238 335 264 211 243 137 266Z" fill="#6692b4" />
      <path d="M52 244 116 125 88 214 158 153 240 19 182 196 240 145 264 68 309 179 348 91 320 231 245 200Z" fill="#c2d7e9" />
      <path d="M107 226 240 19 265 34 321 120 265 96 254 138 236 81 203 128 219 68 168 150 170 121Z" fill="#fffbf3" />
      <path d="M240 19 265 34 321 120 269 84 264 96 250 84 254 138 236 81Z" fill="#dbe8f4" />
      <path d="M80 187 116 125 158 153 143 185 127 150 117 167 110 148Z M311 137 348 91 415 199 370 159 349 130 332 161 326 145Z" fill="#fff" />
      <path d="M52 244 135 194 195 225 280 180 412 205 439 238 348 282 199 250 93 264Z" fill="#669956" />
      <path d="M52 244 135 194 154 238 280 180 364 224 412 205 370 242 323 246 276 230 206 249 94 260Z" fill="#aac755" />
      {[[109, 244], [142, 221], [158, 238], [183, 221], [297, 240], [322, 207], [350, 223], [380, 240], [337, 260]].map(([x, y]) => (
        <g transform={`translate(${x} ${y}) scale(${0.64 + (x % 8) / 12})`} key={x}>
          <ellipse cx="10" cy="-4" rx="31" ry="6" fill="#234e43" opacity=".38" />
          <path d="M-30-4 0-50 30-4Z M-23-30 0-75 23-30Z M-16-53 0-97 16-53Z" fill="#0e534c" />
          <path d="M-30-4 0-50 0-4Z M-23-30 0-75 0-30Z M-16-53 0-97 0-53Z" fill="#329057" />
        </g>
      ))}
      <path d="M192 240V204L228 172 273 204V247L239 257Z" fill="#a3492a" />
      <path d="M192 240V204L228 172 239 222V257Z" fill="#f4aa64" />
      <path d="M181 207 219 163 263 156 304 208 247 219 219 173 185 219Z" fill="#703938" />
      <path d="M181 207 219 163 263 156 304 208 279 200 272 210 247 199 219 173Z" fill="#f3f7f8" />
      <path d="M204 244V218L221 222V249Z M251 232V220L264 218V229Z" fill="#673028" />
      <Boat x={194} y={290} />
    </>
  )
}

function Marrakech() {
  return (
    <>
      <path d="M54 220 85 204 168 172 210 154 290 173 366 184 433 243 260 254 135 267Z" fill="#f0ad66" />
      <Palm x={138} y={215} size={0.95} />
      <Palm x={331} y={193} size={0.95} />
      <House x={194} y={185} size={0.87} sand />
      <House x={287} y={210} size={1.18} sand />
      <path d="M178 209V81L212 92 238 77V209Z" fill="#f89055" />
      <path d="M212 92 238 77V209L212 213Z" fill="#93473e" />
      <path d="M174 89V74L202 61 241 70V83L211 98Z" fill="#ffc179" />
      <path d="M174 77 212 89 241 74" stroke="#914445" strokeWidth="5" fill="none" />
      <path d="M192 76V40L221 45V74Z" fill="#df7447" />
      <path d="M192 42Q206 16 221 45Z" fill="#137a76" />
      <path d="M206 32V17" stroke="#c87223" strokeWidth="4" />
      <path d="M188 128V105Q196 94 202 111V133ZM188 169V148Q196 137 202 154V174Z" fill="#745045" />
      <House x={144} y={237} size={1.03} sand />
      <House x={346} y={238} size={1.12} sand />
      <House x={237} y={258} size={1.23} sand dome="#159995" />
      <Palm x={383} y={264} size={0.78} />
      <Palm x={104} y={248} size={0.74} />
      <path d="M89 270Q257 261 345 279T381 302L228 321Z" fill="#e6a150" opacity=".46" />
      {['#c93924', '#15847b', '#db512d'].map((color, i) => (
        <g key={color} transform={`translate(${132 + i * 75} ${282 + i * 11})`}>
          <path d="M-25-4 13-15 48-8 18 1Z" fill="#9e352e" opacity=".26" />
          <path d="M-25-5V-34H25V-5Z" fill="#80463d" />
          <path d="M-30-27 0-55 31-27Z" fill={color} />
          <path d="M-30-27 0-55 -10-27Z" fill="#fff3ce" />
          <path d="M-24-27h48" stroke="#fff3ce" strokeWidth="7" strokeDasharray="6 6" />
          <path d="M-20-15h11m4 0h13m3 0h7" stroke="#fcba42" strokeWidth="6" />
          <path d="M-25-7H25" stroke="#d07144" strokeWidth="8" />
        </g>
      ))}
    </>
  )
}

// All five miniatures are built on the same two-level model base. Painted in SVG
// so the scene needs neither an extra WebGL context nor remote destination imagery.
export const Island = memo(function Island({ place }: { place: IslandId }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [rim, surface, shadow, deep] = palettes[place]
  const water = place !== 'kyoto' && place !== 'marrakech'
  return (
    <svg className="aw-island" viewBox="22 0 456 372" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'edge'}>
          <stop stopColor={deep} />
          <stop offset=".15" stopColor={shadow} />
          <stop offset=".34" stopColor={rim} />
          <stop offset=".68" stopColor={shadow} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <radialGradient id={id + 'surface'} cx=".4" cy=".4" r=".65">
          <stop stopColor={surface} />
          <stop offset=".65" stopColor={surface} />
          <stop offset="1" stopColor={rim} />
        </radialGradient>
        <linearGradient id={id + 'dome'}>
          <stop stopColor="#438de6" />
          <stop offset=".6" stopColor="#1648af" />
          <stop offset="1" stopColor="#15367a" />
        </linearGradient>
      </defs>
      <path d="M39 244a211 82 0 0 0 422 0v27a211 82 0 0 1-422 0Z" fill={`url(#${id}edge)`} />
      <ellipse cx="250" cy="244" rx="211" ry="82" fill={`url(#${id}surface)`} />
      <path d="M40 246a210 82 0 0 0 420 0" stroke="#fff" strokeWidth="3" opacity=".45" />
      {water && Array.from({ length: 28 }, (_, i) => {
        const y = 252 + ((i * 17) % 62)
        const x = 250 + Math.sqrt(1 - ((y - 244) / 83) ** 2) * ((i * 83) % 350 - 175)
        return <path key={i} d={`M${x} ${y}h${4 + i % 13}`} stroke="white" strokeWidth="2" opacity=".57" />
      })}
      {place === 'santorini' && <Santorini dome={`url(#${id}dome)`} />}
      {place === 'bora' && <Bora />}
      {place === 'kyoto' && <Kyoto />}
      {place === 'zermatt' && <Zermatt />}
      {place === 'marrakech' && <Marrakech />}
    </svg>
  )
})
