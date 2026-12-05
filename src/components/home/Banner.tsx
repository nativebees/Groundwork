import { useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { COMPANY, DECIDER } from '../../fixtures/company';
import { PROGRAMS } from '../../fixtures/portfolio';
import { cn } from '../../lib/cn';
import { workedExampleUrl } from '../../lib/example';
import { formatDate } from '../../lib/format';
import { hrefFor } from '../../lib/router';
import { Pip } from '../Pip';
import { prefersReducedMotion } from '../ui/motion';

/**
 * The portfolio's banner. Its picture is the name made literal: a plot being set
 * out before anything is built. Four stakes stand for the four programs, the one
 * flag flies on the program that is due, and the level is sighted on it.
 *
 * The drawing is original line art in the ink, ivory and clay of the rest of the
 * product. It is decorative, so it is hidden from assistive technology, and the
 * sentence beside it carries the same facts in words.
 */

const IVORY = '#faf9f5';
const INK = '#141413';
const CLAY = '#d97757';

/** Ground lines, far to near. Each is fainter the further away it is. */
const CONTOURS = [
  { d: 'M340 150C400 140 450 160 520 148S640 130 740 140', opacity: 0.1 },
  { d: 'M250 180C320 166 390 194 480 176S630 152 740 166', opacity: 0.13 },
  { d: 'M170 212C260 194 350 228 460 206S630 180 740 196', opacity: 0.16 },
  { d: 'M110 246C220 222 330 264 460 238S640 210 740 228', opacity: 0.19 },
  { d: 'M80 282C200 254 330 300 470 272S650 244 740 264', opacity: 0.22 },
  { d: 'M60 318C190 286 330 336 480 306S660 280 740 300', opacity: 0.25 },
];

/** The four corner stakes, back to front. Each stands for one program. */
const STAKES = [
  { id: 'far-left', x: 432, foot: 184, top: 160 },
  { id: 'far-right', x: 650, foot: 212, top: 186 },
  { id: 'near-left', x: 318, foot: 272, top: 238 },
  { id: 'near-right', x: 548, foot: 294, top: 258 },
];

/** String from stake to stake, with a little sag. Tied a few units below each top. */
const STRINGS = ['M432 166Q541 183 650 192', 'M650 192Q599 232 548 264', 'M548 264Q433 258.500 318 244', 'M318 244Q375 209 432 166'];

function delay(ms: number): CSSProperties {
  return { '--d': ms } as CSSProperties;
}

function SettingOut({ className }: { className?: string }) {
  return (
    <svg viewBox="70 45 650 290" preserveAspectRatio="xMaxYMid meet" className={className} fill="none" aria-hidden="true">
      <circle cx="624" cy="84" r="17" stroke={IVORY} strokeOpacity="0.36" strokeWidth="1.300" className="scene-fade" style={delay(150)} />

      {CONTOURS.map((line, i) => (
        <path
          key={line.d}
          d={line.d}
          stroke={IVORY}
          strokeOpacity={line.opacity}
          strokeWidth="1.100"
          strokeLinecap="round"
          className="scene-fade"
          style={delay(i * 70)}
        />
      ))}

      {/* The plot on the ground, under the strings. */}
      <path
        d="M432 184L650 212L548 294L318 272Z"
        stroke={IVORY}
        strokeOpacity="0.24"
        strokeWidth="1"
        strokeDasharray="3 6"
        strokeLinecap="round"
        className="scene-fade"
        style={delay(450)}
      />

      {STAKES.map((stake, i) => (
        <g key={stake.id}>
          <ellipse
            cx={stake.x}
            cy={stake.foot}
            rx="6"
            ry="1.800"
            fill={IVORY}
            fillOpacity="0.22"
            className="scene-fade"
            style={delay(650 + i * 130)}
          />
          <rect
            x={stake.x - 1.3}
            y={stake.top}
            width="2.600"
            height={stake.foot - stake.top}
            rx="1.300"
            fill={IVORY}
            className="scene-plant"
            style={delay(650 + i * 130)}
          />
        </g>
      ))}

      {STRINGS.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          stroke={IVORY}
          strokeOpacity="0.82"
          strokeWidth="1.200"
          strokeLinecap="round"
          className="scene-draw"
          style={delay(1150 + i * 150)}
        />
      ))}

      {/* The one flag, on the stake of the program that is due. */}
      <path d="M650 186l24 7.500-24 7.500z" fill={CLAY} className="scene-flutter" style={delay(1800)} />

      {/* The level's line of sight to the flag. */}
      <path
        d="M272 198L646 190.500"
        stroke={CLAY}
        strokeOpacity="0.8"
        strokeWidth="1.400"
        strokeDasharray="2 11"
        strokeLinecap="round"
        className="scene-march"
        style={delay(2100)}
      />

      {/* A level on its tripod, with a plumb bob hanging under it. */}
      <g className="scene-fade" style={delay(300)}>
        <g stroke={IVORY} strokeWidth="1.600" strokeLinecap="round">
          <path d="M232 214L202 298M232 214L264 296M232 214L236 306" />
          <path d="M216 204l-7 1" strokeWidth="2.400" />
          <path d="M244 201l22-2.500" strokeWidth="3.400" />
        </g>
        <rect x="216" y="196" width="32" height="14" rx="4" fill={INK} stroke={IVORY} strokeWidth="1.600" />
        <circle cx="268.500" cy="198.200" r="3.600" fill={INK} stroke={IVORY} strokeWidth="1.400" />
        <rect x="224" y="190" width="16" height="4.400" rx="2.200" fill={INK} stroke={IVORY} strokeWidth="1" />
        <circle cx="232" cy="192.200" r="1.300" fill={CLAY} />
        <g className="scene-swing" style={{ transformOrigin: '232px 214px' }}>
          <path d="M232 214V276" stroke={IVORY} strokeOpacity="0.7" strokeWidth="1" />
          <path d="M227.800 276h8.400l-4.200 10z" fill={IVORY} />
        </g>
      </g>

      <g className="scene-fade" style={delay(300)}>
        <Pip x={132} y={248} size={58} decorative idle />
      </g>
    </svg>
  );
}

const COUNT_WORD: Record<number, string> = { 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' };

export function Banner() {
  const [paused, setPaused] = useState(false);
  const still = prefersReducedMotion();
  const count = COUNT_WORD[PROGRAMS.length] ?? String(PROGRAMS.length);

  return (
    <section
      className="plate-grid relative isolate overflow-hidden rounded-[22px] bg-ink text-canvas"
      aria-labelledby="banner-title"
      data-testid="banner"
      data-scene=""
      data-paused={paused}
    >
      <div className="relative z-10 px-5 pt-7 sm:px-9 sm:pt-10 md:w-[50%] lg:w-[47%]">
        <p className="text-[12.5px] font-semibold text-canvas/75">People Programs at {COMPANY.name}, a synthetic company</p>
        <h1
          id="banner-title"
          className="font-display mt-3 text-[38px] leading-[1.04] tracking-[-0.02em] text-canvas sm:text-[48px] lg:text-[54px]"
        >
          Turn shared problems into decisions that hold.
        </h1>
        <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-canvas/80" data-testid="banner-line">
          {count} programs, held at once. The first needs a decision on{' '}
          <span className="whitespace-nowrap">{formatDate(DECIDER.date)}</span>.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={hrefFor('program')}
            data-testid="open-program"
            className="inline-flex h-11 items-center gap-1.5 rounded-md bg-canvas px-5 text-[14.5px] leading-none font-semibold whitespace-nowrap text-ink no-underline transition-colors duration-150 hover:bg-paper focus-visible:outline-canvas active:translate-y-px"
          >
            Open the program that is due <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a
            href={workedExampleUrl(true)}
            data-testid="open-example"
            className="inline-flex items-center gap-1 text-[14.5px] font-semibold text-canvas underline decoration-canvas/40 underline-offset-4 transition-colors hover:decoration-canvas focus-visible:outline-canvas"
          >
            See the finished record <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/*
        Below the words on a phone. Beside them, and the full height of the banner, on wider screens.
        The drawing fades out towards the words through a mask, so the plate grid behind it carries on unbroken.
      */}
      <div className="pointer-events-none relative mt-3 [mask-image:linear-gradient(to_right,transparent,#000_14%)] md:absolute md:inset-y-0 md:right-0 md:mt-0 md:w-[52%] lg:w-[55%]">
        <SettingOut className="block h-auto w-full md:h-full" />
      </div>

      {/*
        On a phone the control sits at the left and the caption keeps clear of the right-hand corner,
        which is where the guide's launcher floats. Nothing in the banner ends up underneath it.
      */}
      <div className="relative z-10 flex flex-row-reverse items-center justify-end gap-3 px-5 pt-4 pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-9 sm:pb-6 md:pt-7">
        <p className="font-display max-w-[66ch] pr-12 text-[13.5px] leading-snug text-canvas/70 italic sm:pr-0">
          Setting out: four stakes for four programs, and a flag on the one that is due.
        </p>
        {!still && (
          <button
            type="button"
            aria-pressed={paused}
            aria-label="Pause the banner animation"
            title={paused ? 'Play the animation' : 'Pause the animation'}
            onClick={() => setPaused((value) => !value)}
            data-testid="banner-pause"
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-canvas/25 bg-ink/70 text-canvas/85 sm:h-9 sm:w-9',
              'transition-colors duration-150 hover:border-canvas/60 hover:text-canvas focus-visible:outline-canvas',
            )}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  );
}
