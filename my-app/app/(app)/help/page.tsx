'use client';

import Link from 'next/link';
import { useState } from 'react';
import { GLOSSARY } from '@/lib/glossary';
import { SHORTCUTS } from '@/lib/shortcuts';
import { startTour } from '@/lib/tour';
import { card, ghostBtn, input as inputStyle, primaryBtn, sectionTitle } from '@/lib/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';
import { ShortcutTable } from '@/components/ShortcutTable';

/* ------------------------------------------------------------------ *
 * Help.
 *
 * Four things the course asks of documentation: it must be searchable,
 * it must be about the user's task rather than the system's features,
 * it must list concrete steps, and it must be short. So: one search box
 * over everything on the page, task-shaped headings ("How do I…"),
 * numbered steps, and a page you can read in a couple of minutes.
 * ------------------------------------------------------------------ */

type Task = { id: string; question: string; steps: string[] };

const TASKS: Task[] = [
  {
    id: 'find',
    question: 'How do I find an instrument?',
    steps: [
      'Press Ctrl+K anywhere in FNT, or click the magnifying glass in the header.',
      'Type a ticker such as AAPL, or a name such as Bitcoin.',
      'Use ↑ and ↓ to move through the results and Enter to open one.',
      'On the Markets page you can instead press / to jump into the search box and filter within one category.',
    ],
  },
  {
    id: 'watch',
    question: 'How do I follow something?',
    steps: [
      'Open Markets, or search for the instrument.',
      'Press the star on its card, or the “Add to watchlist” button on its page.',
      'It now appears on the Watchlist page and can raise alerts.',
      'Pressed the star by mistake? The message at the bottom of the screen has an Undo button.',
    ],
  },
  {
    id: 'organise',
    question: 'How do I organise my watchlist?',
    steps: [
      'Open Watchlist and choose the “My order” sort so the list is in your own order.',
      'Use the ↑ and ↓ buttons on a row to move it.',
      'Use the pencil to write a private note on any instrument — any length, any characters.',
      'Use Select to tick several rows and remove them all at once, in a single step.',
    ],
  },
  {
    id: 'undo',
    question: 'How do I undo something?',
    steps: [
      'Right after the change, press Undo in the message at the bottom of the screen.',
      'Later on, press Ctrl+Z. Ctrl+Shift+Z puts it back again.',
      'Undo covers your data: watchlist membership and order, notes, account details, and resetting settings.',
      'It does not cover moving around, sorting or searching — press the same control again, or use the browser Back button.',
    ],
  },
  {
    id: 'ai',
    question: 'How do I read — or overrule — the AI outlook?',
    steps: [
      'Open any instrument and scroll to the AI analysis card.',
      'The pill gives the call, the bar gives the score out of 100, and the two columns give the case each way.',
      '“How is this worked out?” explains exactly where the numbers come from. No model is involved.',
      'Disagree? Pick your own call in the row underneath. FNT keeps its own reading beside yours, and you can hand it back at any time.',
    ],
  },
  {
    id: 'access',
    question: 'How do I make FNT easier to read?',
    steps: [
      'Open Settings, then “Reading and motion”.',
      'Text and control size scales the whole app, buttons included.',
      'High contrast strengthens borders and text against a plainer background.',
      'Motion stops the price tape and other animation; “Follow system” respects your operating system setting.',
      'Under “Market preferences” you can also swap which colour means a rise.',
    ],
  },
];

const highlight = (haystack: string, q: string) => !q || haystack.toLowerCase().includes(q);

export default function HelpPage() {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  const tasks = TASKS.filter((t) => highlight(t.question + ' ' + t.steps.join(' '), query));
  const terms = Object.values(GLOSSARY).filter((g) => highlight(g.term + ' ' + g.definition, query));
  const shortcuts = SHORTCUTS.map((g) => ({ ...g, rows: g.rows.filter((r) => highlight(r.description + ' ' + r.keys.join(' '), query)) })).filter(
    (g) => g.rows.length > 0,
  );

  const total = tasks.length + terms.length + shortcuts.reduce((n, g) => n + g.rows.length, 0);

  return (
    <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <Breadcrumbs trail={[{ label: 'Help' }]} />

      <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '17px', fontWeight: 700 }}>How can I help?</h2>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
            Search this page, or take the guided tour of the real app.
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--faint)', display: 'flex' }}>
            <Icon name="search" size={17} />
          </span>
          <input
            data-shortcut-search
            className="fnt-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search help, shortcuts and terms…"
            aria-label="Search help"
            aria-describedby="help-count"
            style={{ ...inputStyle, paddingLeft: '38px' }}
          />
        </div>
        <div id="help-count" aria-live="polite" style={{ fontSize: '12.5px', color: 'var(--faint)' }}>
          {query ? `${total} match${total === 1 ? '' : 'es'} for “${q.trim()}”` : `${TASKS.length} tasks, ${Object.keys(GLOSSARY).length} terms`}
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" style={primaryBtn} onClick={() => startTour(0)}>
            <Icon name="compass" size={15} /> Take the product tour
          </button>
          <Link href="/settings" style={{ ...ghostBtn, textDecoration: 'none' }}>
            <Icon name="settings" size={15} /> Open settings
          </Link>
        </div>
      </div>

      {total === 0 && (
        <div style={{ ...card, textAlign: 'center', color: 'var(--muted)', fontSize: '13.5px', lineHeight: 1.7 }}>
          Nothing on this page mentions “{q.trim()}”. Try a plainer word — “undo”, “watchlist”, “contrast”, “search” — or clear the box
          to see everything.
        </div>
      )}

      {tasks.length > 0 && (
        <section style={card} aria-labelledby="help-tasks">
          <h2 id="help-tasks" style={{ ...sectionTitle, margin: '0 0 4px' }}>
            Doing things
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginTop: '14px' }}>
            {tasks.map((t) => (
              <div key={t.id}>
                <h3 style={{ margin: '0 0 8px', fontSize: '14px', fontWeight: 650 }}>{t.question}</h3>
                <ol style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
                  {t.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      )}

      {shortcuts.length > 0 && (
        <section style={card} aria-labelledby="help-keys">
          <h2 id="help-keys" style={{ ...sectionTitle, margin: '0 0 4px' }}>
            Keyboard
          </h2>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
            Every one of these can also be done with the mouse — the keyboard is a shortcut, never the only way in. Nothing that
            removes or changes your data is bound to a single key.
          </p>
          <ShortcutTable groups={shortcuts} />
        </section>
      )}

      {terms.length > 0 && (
        <section style={card} aria-labelledby="help-glossary">
          <h2 id="help-glossary" style={{ ...sectionTitle, margin: '0 0 4px' }}>
            What the words mean
          </h2>
          <dl style={{ margin: '14px 0 0', display: 'flex', flexDirection: 'column', gap: '13px' }}>
            {terms.map((g) => (
              <div key={g.term}>
                <dt style={{ fontSize: '13.5px', fontWeight: 650 }}>{g.term}</dt>
                <dd style={{ margin: '3px 0 0', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>{g.definition}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section style={card} aria-labelledby="help-about">
        <h2 id="help-about" style={{ ...sectionTitle, margin: '0 0 8px' }}>
          One thing to keep in mind
        </h2>
        <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.65 }}>
          Every price, headline and outlook in FNT is simulated for a design exercise. Nothing here is real market data, and nothing
          here is investment advice. Your watchlist, notes and settings are stored in this browser and are not sent anywhere.
        </p>
      </section>
    </div>
  );
}
