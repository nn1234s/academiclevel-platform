import React from 'react';

interface MathMarkdownProps {
  text: string;
  inverted?: boolean;
}

const SYMBOL_MAP: Record<string, string> = {
  theta: 'θ',
  Theta: 'Θ',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  Gamma: 'Γ',
  delta: 'δ',
  Delta: 'Δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  zeta: 'ζ',
  eta: 'η',
  iota: 'ι',
  kappa: 'κ',
  lambda: 'λ',
  Lambda: 'Λ',
  mu: 'μ',
  nu: 'ν',
  xi: 'ξ',
  pi: 'π',
  Pi: 'Π',
  rho: 'ρ',
  sigma: 'σ',
  Sigma: 'Σ',
  tau: 'τ',
  phi: 'φ',
  Phi: 'Φ',
  chi: 'χ',
  psi: 'ψ',
  omega: 'ω',
  Omega: 'Ω',
  times: '×',
  cdot: '·',
  div: '÷',
  pm: '±',
  mp: '∓',
  neq: '≠',
  ne: '≠',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  approx: '≈',
  equiv: '≡',
  propto: '∝',
  infty: '∞',
  circ: '°',
  degree: '°',
  rightarrow: '→',
  to: '→',
  leftarrow: '←',
  leftrightarrow: '↔',
  Rightarrow: '⇒',
  implies: '⇒',
  Leftarrow: '⇐',
  iff: '⇔',
  therefore: '∴',
  because: '∵',
  sum: '∑',
  prod: '∏',
  int: '∫',
  partial: '∂',
  nabla: '∇',
  forall: '∀',
  exists: '∃',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  angle: '∠',
  triangle: '△',
  perp: '⊥',
  parallel: '∥',
  sim: '∼',
  cong: '≅',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  cot: 'cot',
  sec: 'sec',
  csc: 'csc',
  arcsin: 'arcsin',
  arccos: 'arccos',
  arctan: 'arctan',
  log: 'log',
  ln: 'ln',
  lim: 'lim',
  max: 'max',
  min: 'min',
  quad: ' ',
  qquad: '  ',
  left: '',
  right: '',
};

/** Read a braced group `{...}` starting at `start` (where `str[start] === '{'`). */
function readBracedGroup(str: string, start: number): { content: string; nextIndex: number } {
  if (str[start] !== '{') {
    return { content: str[start] || '', nextIndex: start + 1 };
  }
  let depth = 0;
  let i = start;
  for (; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: str.slice(start + 1, i), nextIndex: i + 1 };
      }
    }
  }
  return { content: str.slice(start + 1), nextIndex: str.length };
}

/** Recursively parse a LaTeX math string into React nodes. */
function renderLatexExpr(expr: string, keyPrefix = 'm'): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let buf = '';
  let k = 0;

  const flushBuf = () => {
    if (buf) {
      nodes.push(<span key={`${keyPrefix}_t_${k++}`}>{buf}</span>);
      buf = '';
    }
  };

  while (i < expr.length) {
    const ch = expr[i];

    // Escaped spacing / symbols like \, \; \! \%
    if (ch === '\\') {
      const next = expr[i + 1];
      if (next === ',' || next === ';' || next === ' ' || next === '!') {
        buf += next === '!' ? '' : ' ';
        i += 2;
        continue;
      }
      if (next === '{' || next === '}' || next === '%' || next === '$') {
        buf += next;
        i += 2;
        continue;
      }

      // Read command name
      const match = expr.slice(i + 1).match(/^[a-zA-Z]+/);
      if (!match) {
        buf += ch;
        i++;
        continue;
      }
      const cmd = match[0];
      i += 1 + cmd.length;

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        flushBuf();
        while (expr[i] === ' ') i++;
        const num = readBracedGroup(expr, i);
        i = num.nextIndex;
        while (expr[i] === ' ') i++;
        const den = readBracedGroup(expr, i);
        i = den.nextIndex;
        nodes.push(
          <span
            key={`${keyPrefix}_f_${k++}`}
            className="inline-flex flex-col items-center align-middle mx-1 leading-tight text-[0.9em]"
          >
            <span className="px-1 border-b border-current pb-[1px]">
              {renderLatexExpr(num.content, `${keyPrefix}_fn_${k}`)}
            </span>
            <span className="px-1 pt-[1px]">
              {renderLatexExpr(den.content, `${keyPrefix}_fd_${k}`)}
            </span>
          </span>
        );
        continue;
      }

      if (cmd === 'sqrt') {
        flushBuf();
        while (expr[i] === ' ') i++;
        const inner = readBracedGroup(expr, i);
        i = inner.nextIndex;
        nodes.push(
          <span key={`${keyPrefix}_sq_${k++}`} className="inline-flex items-baseline mx-0.5">
            <span className="mr-[1px]">√</span>
            <span className="border-t border-current px-0.5">
              {renderLatexExpr(inner.content, `${keyPrefix}_sqi_${k}`)}
            </span>
          </span>
        );
        continue;
      }

      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'mathbf' || cmd === 'operatorname') {
        flushBuf();
        while (expr[i] === ' ') i++;
        const inner = readBracedGroup(expr, i);
        i = inner.nextIndex;
        nodes.push(
          <span
            key={`${keyPrefix}_tx_${k++}`}
            className={`font-sans ${cmd === 'mathbf' ? 'font-bold' : 'font-normal'}`}
          >
            {inner.content}
          </span>
        );
        continue;
      }

      if (cmd === 'overline' || cmd === 'bar') {
        flushBuf();
        while (expr[i] === ' ') i++;
        const inner = readBracedGroup(expr, i);
        i = inner.nextIndex;
        nodes.push(
          <span key={`${keyPrefix}_ov_${k++}`} className="border-t border-current px-0.5">
            {renderLatexExpr(inner.content, `${keyPrefix}_ovi_${k}`)}
          </span>
        );
        continue;
      }

      if (cmd in SYMBOL_MAP) {
        const mapped = SYMBOL_MAP[cmd];
        if (mapped) {
          // Add space if trig/log fn followed by letter or '('
          buf += mapped;
        }
        continue;
      }

      // Unknown command: render cleanly without backslash
      buf += cmd;
      continue;
    }

    // Superscript ^
    if (ch === '^') {
      flushBuf();
      i++;
      const grp = readBracedGroup(expr, i);
      i = grp.nextIndex;
      if (grp.content.trim() === '\\circ' || grp.content.trim() === '°') {
        nodes.push(<span key={`${keyPrefix}_deg_${k++}`}>°</span>);
      } else {
        nodes.push(
          <sup key={`${keyPrefix}_sup_${k++}`} className="text-[0.72em] leading-none ml-[1px]">
            {renderLatexExpr(grp.content, `${keyPrefix}_supi_${k}`)}
          </sup>
        );
      }
      continue;
    }

    // Subscript _
    if (ch === '_') {
      flushBuf();
      i++;
      const grp = readBracedGroup(expr, i);
      i = grp.nextIndex;
      nodes.push(
        <sub key={`${keyPrefix}_sub_${k++}`} className="text-[0.72em] leading-none ml-[1px]">
          {renderLatexExpr(grp.content, `${keyPrefix}_subi_${k}`)}
        </sub>
      );
      continue;
    }

    // Stray grouping braces inside math
    if (ch === '{' || ch === '}') {
      i++;
      continue;
    }

    buf += ch;
    i++;
  }

  flushBuf();
  return nodes;
}

/** Render inline markdown (**bold**, *italic*, `code`) + inline math ($...$ / \(...\)). */
function renderInlineSegment(text: string, keyPrefix: string, inverted: boolean): React.ReactNode[] {
  const tokenRegex = /(\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*[^*\n]+?\*\*|`[^`\n]+?`|\*[^*\n]+?\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('$') && tok.endsWith('$')) {
      const inner = tok.slice(1, -1).trim();
      parts.push(
        <span
          key={`${keyPrefix}_im_${idx++}`}
          className={`inline-flex items-baseline font-serif px-1 rounded ${
            inverted ? 'text-white bg-white/10' : 'text-indigo-950 bg-indigo-50/70'
          }`}
        >
          {renderLatexExpr(inner, `${keyPrefix}_iml_${idx}`)}
        </span>
      );
    } else if (tok.startsWith('\\(') && tok.endsWith('\\)')) {
      const inner = tok.slice(2, -2).trim();
      parts.push(
        <span
          key={`${keyPrefix}_ip_${idx++}`}
          className={`inline-flex items-baseline font-serif px-1 rounded ${
            inverted ? 'text-white bg-white/10' : 'text-indigo-950 bg-indigo-50/70'
          }`}
        >
          {renderLatexExpr(inner, `${keyPrefix}_ipl_${idx}`)}
        </span>
      );
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      parts.push(
        <strong key={`${keyPrefix}_b_${idx++}`} className="font-bold">
          {renderInlineSegment(tok.slice(2, -2), `${keyPrefix}_bi_${idx}`, inverted)}
        </strong>
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      parts.push(
        <code
          key={`${keyPrefix}_c_${idx++}`}
          className={`px-1 py-0.5 rounded text-[0.9em] font-mono ${
            inverted ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-800'
          }`}
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      parts.push(
        <em key={`${keyPrefix}_i_${idx++}`} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

/**
 * Local zero-dependency processor that turns LaTeX math ($$...$$, $...$, \frac, \sqrt, etc.)
 * and Markdown (**bold**, bullets) into formatted math equations and clean typography.
 */
export const MathMarkdown: React.FC<MathMarkdownProps> = ({ text, inverted = false }) => {
  if (!text) return null;

  // Split out display math blocks $$...$$ or \[...\] first
  const blockRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;
  const segments: Array<{ type: 'block_math' | 'text'; content: string }> = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;

  while ((m = blockRegex.exec(text)) !== null) {
    if (m.index > lastIdx) {
      segments.push({ type: 'text', content: text.slice(lastIdx, m.index) });
    }
    const raw = m[0];
    const inner = raw.startsWith('$$') ? raw.slice(2, -2).trim() : raw.slice(2, -2).trim();
    segments.push({ type: 'block_math', content: inner });
    lastIdx = blockRegex.lastIndex;
  }
  if (lastIdx < text.length) {
    segments.push({ type: 'text', content: text.slice(lastIdx) });
  }

  return (
    <div className="space-y-1.5 break-words">
      {segments.map((seg, sIdx) => {
        if (seg.type === 'block_math') {
          return (
            <div
              key={`bm_${sIdx}`}
              className={`my-2 px-3 py-2.5 rounded-xl text-center font-serif text-[14px] overflow-x-auto ${
                inverted
                  ? 'bg-white/10 border border-white/20 text-white'
                  : 'bg-indigo-50/70 border border-indigo-200/80 text-indigo-950'
              }`}
            >
              {renderLatexExpr(seg.content, `bm_${sIdx}`)}
            </div>
          );
        }

        const lines = seg.content.split('\n');
        return (
          <React.Fragment key={`tx_${sIdx}`}>
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) {
                return <div key={`sp_${sIdx}_${lIdx}`} className="h-1" />;
              }
              if (/^#{1,3}\s+/.test(trimmed)) {
                const heading = trimmed.replace(/^#{1,3}\s+/, '');
                return (
                  <p key={`hd_${sIdx}_${lIdx}`} className="font-extrabold text-[13px] pt-1">
                    {renderInlineSegment(heading, `hd_${sIdx}_${lIdx}`, inverted)}
                  </p>
                );
              }
              if (/^(?:•|-|\*)\s+/.test(trimmed)) {
                const itemText = trimmed.replace(/^(?:•|-|\*)\s+/, '');
                return (
                  <div key={`li_${sIdx}_${lIdx}`} className="flex items-start space-x-2 pl-1">
                    <span className="mt-[2px] text-indigo-500 font-bold select-none">•</span>
                    <div className="flex-1">
                      {renderInlineSegment(itemText, `li_${sIdx}_${lIdx}`, inverted)}
                    </div>
                  </div>
                );
              }
              return (
                <p key={`p_${sIdx}_${lIdx}`} className="leading-relaxed">
                  {renderInlineSegment(line, `p_${sIdx}_${lIdx}`, inverted)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
