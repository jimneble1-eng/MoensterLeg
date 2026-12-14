/**
 * MønsterLeg Pattern & Logic Engine (0. klasse -> 3. klasse+)
 *   L1: ABAB sequences (shapes & playful emojis)
 *   L2: AAB / ABB / ABC sequences
 *   L3: Number patterns (+2, +5, +10, -2) & geometric shape recognition
 *   L4: 3x3 Picture Sudoku (every row & column has each symbol once)
 *   L5: Odd-one-out category logic & Mirror symmetry (A B C | C B ?)
 *   L6+: 3x3 Dual-attribute Matrix puzzles (color x shape) & growing number sequences
 */
(function (globalScope) {
  "use strict";

  const LEVEL_INFO = [
    { level: 1, title: "Niveau 1", grade: "0. klasse", desc: "Enkle ABAB-mønstre med farver & billeder" },
    { level: 2, title: "Niveau 2", grade: "0.–1. kl.", desc: "AAB-, ABB- og ABC-mønstre" },
    { level: 3, title: "Niveau 3", grade: "1. klasse", desc: "Talrækker (2, 4, 6...) & figurer" },
    { level: 4, title: "Niveau 4", grade: "1.–2. kl.", desc: "3×3 Billed-Sudoku (rækker & kolonner)" },
    { level: 5, title: "Niveau 5", grade: "2. klasse", desc: "Spejling & Hvilken passer ikke ind?" },
    { level: 6, title: "Niveau 6+", grade: "2.–3. kl.", desc: "3×3 Matrix-gåder (form + farve)" }
  ];

  const COLORS = [
    { id: "red",    hex: "#FC636B", stroke: "#D93B44", dk: "rød" },
    { id: "blue",   hex: "#3899F5", stroke: "#1F70C7", dk: "blå" },
    { id: "green",  hex: "#38C470", stroke: "#229150", dk: "grøn" },
    { id: "gold",   hex: "#FCC22E", stroke: "#D18F14", dk: "gul" },
    { id: "purple", hex: "#996BEB", stroke: "#7342CC", dk: "lilla" }
  ];

  const SHAPES = [
    { id: "circle",   dk: "cirkel",   sides: 0 },
    { id: "square",   dk: "firkant",  sides: 4 },
    { id: "triangle", dk: "trekant",  sides: 3 },
    { id: "star",     dk: "stjerne",  sides: 5 },
    { id: "diamond",  dk: "rombe",    sides: 4 },
    { id: "hexagon",  dk: "sekskant", sides: 6 }
  ];

  const EMOJI_POOLS = [
    ["⚽️", "🏀", "🎾", "🏈", "🏐"],
    ["🍎", "🍌", "🍓", "🍐", "🍉"],
    ["🐶", "🐱", "🐸", "🦊", "🦁"],
    ["🚗", "🚌", "🚀", "🚂", "🚲"],
    ["⭐️", "🌙", "☀️", "☁️", "🌈"],
    ["🧱", "🎁", "🎈", "🍦", "🎂"]
  ];

  const ODD_ONE_OUT = [
    { group: ["🍎", "🍌", "🍓"], odd: "🚗", clue: "Tre af dem er frugter!" },
    { group: ["🐶", "🐱", "🦊"], odd: "⚽️", clue: "Tre af dem er dyr!" },
    { group: ["🚗", "🚌", "🚂"], odd: "🍦", clue: "Tre af dem kan køre!" },
    { group: ["⚽️", "🏀", "🎾"], odd: "🥕", clue: "Tre af dem er bolde!" },
    { group: ["❄️", "⛄️", "🎄"], odd: "☀️", clue: "Tre af dem hører til vinter og jul!" },
    { group: ["🦈", "🐟", "🐙"], odd: "🐦", clue: "Tre af dem lever i vandet!" },
    { group: ["✏️", "📖", "🎒"], odd: "🍕", clue: "Tre af dem bruger man i skolen!" },
    { group: ["🎸", "🥁", "🎺"], odd: "🚲", clue: "Tre af dem er musikinstrumenter!" },
    { group: ["👟", "🎩", "🕶️"], odd: "🐶", clue: "Tre af dem kan man have på!" },
    { group: ["🎂", "🍦", "🍬"], odd: "🔑", clue: "Tre af dem kan man spise!" },
    { group: ["✈️", "🚁", "🚀"], odd: "⛵️", clue: "Tre af dem flyver i luften!" },
    { group: ["🐘", "🦒", "🦁"], odd: "🐸", clue: "Tre af dem bor på savannen!" }
  ];

  function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function shapeToken(shapeId, colorObj) {
    return { kind: "shape", shape: shapeId, color: colorObj.hex, stroke: colorObj.stroke, key: `s:${shapeId}:${colorObj.id}` };
  }
  function emojiToken(em) {
    return { kind: "emoji", emoji: em, key: `e:${em}` };
  }
  function numToken(val, colorObj) {
    return { kind: "number", value: val, color: colorObj ? colorObj.hex : "#3399F5", key: `n:${val}` };
  }

  function renderTokenSVG(tok, size = 48) {
    if (!tok) return "";
    if (tok.kind === "emoji") {
      return `<span style="font-size:${Math.round(size * 0.86)}px;line-height:1;display:inline-flex;align-items:center;justify-content:center;">${tok.emoji}</span>`;
    }
    if (tok.kind === "number") {
      return `<span style="font-size:${Math.round(size * 0.64)}px;font-weight:900;font-variant-numeric:tabular-nums;color:#1F3352;line-height:1;">${tok.value}</span>`;
    }
    // Crisp SVG geometric shape
    const f = tok.color;
    const s = tok.stroke || "#1F3352";
    let body = "";
    switch (tok.shape) {
      case "circle":
        body = `<circle cx="50" cy="50" r="38" fill="${f}" stroke="${s}" stroke-width="5" />`;
        break;
      case "square":
        body = `<rect x="14" y="14" width="72" height="72" rx="16" fill="${f}" stroke="${s}" stroke-width="5" />`;
        break;
      case "triangle":
        body = `<polygon points="50,11 89,84 11,84" stroke-linejoin="round" fill="${f}" stroke="${s}" stroke-width="6" />`;
        break;
      case "diamond":
        body = `<polygon points="50,10 88,50 50,90 12,50" stroke-linejoin="round" fill="${f}" stroke="${s}" stroke-width="6" />`;
        break;
      case "hexagon":
        body = `<polygon points="50,10 85,30 85,70 50,90 15,70 15,30" stroke-linejoin="round" fill="${f}" stroke="${s}" stroke-width="5.5" />`;
        break;
      case "star":
        body = `<polygon points="50,9 61,35 90,37 68,56 75,85 50,69 25,85 32,56 10,37 39,35" stroke-linejoin="round" fill="${f}" stroke="${s}" stroke-width="5" />`;
        break;
      default:
        body = `<circle cx="50" cy="50" r="36" fill="${f}" />`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="display:block;">${body}</svg>`;
  }

  function buildTokenPool(count) {
    if (Math.random() < 0.55) {
      // Distinct shape + color pairs
      const sh = shuffle(SHAPES);
      const co = shuffle(COLORS);
      const out = [];
      for (let i = 0; i < count; i++) out.push(shapeToken(sh[i % sh.length].id, co[i % co.length]));
      return out;
    }
    const pool = shuffle(pick(EMOJI_POOLS));
    return pool.slice(0, count).map(emojiToken);
  }

  function wrapChoices(answerTok, distractorToks) {
    const seen = new Set([answerTok.key]);
    const list = [{ id: `c_${Date.now()}_0_${Math.random().toString(36).slice(2, 6)}`, token: answerTok, isCorrect: true, eliminated: false }];
    for (const d of distractorToks) {
      if (seen.has(d.key)) continue;
      seen.add(d.key);
      list.push({ id: `c_${Date.now()}_${list.length}_${Math.random().toString(36).slice(2, 6)}`, token: d, isCorrect: false, eliminated: false });
    }
    return shuffle(list);
  }

  // ---- Progressive Level Generators ----

  function genLevel1() {
    // 0. klasse: ABAB? (cycleLen = 2)
    const toks = buildTokenPool(4);
    const [A, B, C, D] = toks;
    const seq = [A, B, A, B, null];
    return {
      key: `l1:${A.key}:${B.key}`,
      level: 1,
      mode: "sequence",
      sequence: seq,
      cycleLen: 2,
      answerToken: A,
      badge: "🧩 Hvad kommer næst?",
      spokenPrompt: "Hvad mangler i mønsteret?",
      hintText: "Mønsteret gentager 2 brikker i træk!",
      choices: wrapChoices(A, [B, C, D])
    };
  }

  function genLevel2() {
    // 0.-1. kl.: AAB / ABB / ABC (cycleLen = 3)
    const toks = buildTokenPool(4);
    const [A, B, C, D] = toks;
    const patType = pick(["AAB", "ABB", "ABC"]);
    let seq, ans, hint;
    if (patType === "AAB") {
      seq = [A, A, B, A, A, null];
      ans = B;
      hint = "Kig på grupper af 3: to ens, og så en anden!";
    } else if (patType === "ABB") {
      seq = [A, B, B, A, B, null];
      ans = B;
      hint = "Kig på grupper af 3: én første, og så to ens!";
    } else {
      seq = [A, B, C, A, B, null];
      ans = C;
      hint = "Mønsteret gentager 3 forskellige brikker!";
    }
    return {
      key: `l2:${patType}:${A.key}:${B.key}`,
      level: 2,
      mode: "sequence",
      sequence: seq,
      cycleLen: 3,
      answerToken: ans,
      badge: "🧩 Fortsæt mønsteret",
      spokenPrompt: "Hvilken brik mangler til sidst?",
      hintText: hint,
      choices: wrapChoices(ans, [A, B, C, D].filter(t => t.key !== ans.key).slice(0, 3))
    };
  }

  function genLevel3() {
    // 1. klasse: 60% Number sequences (+2, +5, +10, -2), 40% Geometric shapes recognition
    if (Math.random() < 0.62) {
      const patterns = [
        { start: randInt(1, 5) * 2, step: 2, label: "+ 2 hver gang" },
        { start: randInt(1, 4) * 5, step: 5, label: "+ 5 hver gang" },
        { start: randInt(1, 4) * 10, step: 10, label: "+ 10 hver gang" },
        { start: randInt(5, 9) * 2, step: -2, label: "− 2 hver gang" },
        { start: randInt(1, 9), step: 1, label: "+ 1 hver gang" }
      ];
      const p = pick(patterns);
      const nums = [0, 1, 2, 3].map(i => p.start + i * p.step);
      const ans = p.start + 4 * p.step;
      const col = pick(COLORS);
      const seq = [...nums.map(v => numToken(v, col)), null];
      const ansTok = numToken(ans, col);
      const distVals = shuffle([ans + p.step, ans - p.step, ans + 1, ans - 1, ans + 2, ans + 5])
        .filter(v => v > 0 && v !== ans);
      const distToks = [];
      const seen = new Set([ans]);
      for (const v of distVals) {
        if (distToks.length >= 3) break;
        if (!seen.has(v)) { seen.add(v); distToks.push(numToken(v, col)); }
      }
      return {
        key: `l3num:${nums.join(",")}`,
        level: 3,
        mode: "sequence",
        sequence: seq,
        cycleLen: 0,
        answerToken: ansTok,
        badge: "🔢 Tal-mønster",
        spokenPrompt: `Hvilket tal kommer efter ${nums[3]}?`,
        hintText: `Regel: ${p.label}`,
        choices: wrapChoices(ansTok, distToks)
      };
    }

    // Shape recognition
    const targetShape = pick([
      { id: "triangle", prompt: "Find trekanten (3 kanter)", spoken: "Find trekanten!", hint: "En trekant har 3 spidse hjørner." },
      { id: "square",   prompt: "Find firkanten (4 kanter)", spoken: "Find firkanten!", hint: "En firkant har 4 lige lange sider." },
      { id: "circle",   prompt: "Find cirklen (helt rund)",  spoken: "Find cirklen!",   hint: "En cirkel har ingen hjørner — helt rund!" },
      { id: "hexagon",  prompt: "Find sekskanten (6 kanter)", spoken: "Find sekskanten!", hint: "Tæl kanterne — der skal være 6!" },
      { id: "star",     prompt: "Find stjernen (5 takker)",  spoken: "Find stjernen!",  hint: "Stjernen har 5 spidser." }
    ]);
    const color = pick(COLORS);
    const others = shuffle(SHAPES.filter(s => s.id !== targetShape.id)).slice(0, 3);
    const ansTok = shapeToken(targetShape.id, color);
    return {
      key: `l3shp:${targetShape.id}:${color.id}`,
      level: 3,
      mode: "prompt-only",
      promptText: targetShape.prompt,
      answerToken: ansTok,
      badge: "📐 Figurer",
      spokenPrompt: targetShape.spoken,
      hintText: targetShape.hint,
      choices: wrapChoices(ansTok, others.map(o => shapeToken(o.id, color)))
    };
  }

  function genLevel4() {
    // 1.-2. kl.: 3x3 Picture Sudoku (Latin square: every row & col has all 3 items once)
    const toks = buildTokenPool(4);
    const [A, B, C, D] = toks;
    // Canonical 3x3 Latin square with random row/col permutation
    const base = [
      [A, B, C],
      [B, C, A],
      [C, A, B]
    ];
    const rowOrder = shuffle([0, 1, 2]);
    const colOrder = shuffle([0, 1, 2]);
    const grid = rowOrder.map(r => colOrder.map(c => base[r][c]));
    const missR = randInt(0, 2);
    const missC = randInt(0, 2);
    const ans = grid[missR][missC];
    const displayGrid = grid.map((row, r) => row.map((cell, c) => (r === missR && c === missC ? null : cell)));

    return {
      key: `l4sud:${missR}:${missC}:${ans.key}`,
      level: 4,
      mode: "grid3x3",
      grid: displayGrid,
      missR,
      missC,
      answerToken: ans,
      badge: "🧩 3×3 Billed-Sudoku",
      spokenPrompt: "Hvilken brik mangler i gitteret?",
      hintText: "Hver række og kolonne skal have alle 3 brikker én gang!",
      choices: wrapChoices(ans, [A, B, C, D].filter(t => t.key !== ans.key).slice(0, 3))
    };
  }

  function genLevel5() {
    // 2. klasse: 55% Odd-one-out category logic, 45% Mirror symmetry (A B C | C B ?)
    if (Math.random() < 0.55) {
      const item = pick(ODD_ONE_OUT);
      const oddTok = emojiToken(item.odd);
      const groupToks = item.group.map(emojiToken);
      return {
        key: `l5odd:${item.odd}`,
        level: 5,
        mode: "odd-one-out",
        promptText: "Hvilken passer IKKE ind?",
        answerToken: oddTok,
        badge: "🔍 Find den der skiller sig ud",
        spokenPrompt: "Hvilken passer ikke ind med de andre?",
        hintText: item.clue,
        choices: wrapChoices(oddTok, groupToks)
      };
    }

    // Mirror symmetry: [A, B, C] | [C, B, ?]
    const toks = buildTokenPool(4);
    const [A, B, C, D] = toks;
    const isFour = Math.random() < 0.4;
    const leftSide = isFour ? [A, B] : [A, B, C];
    const rightSide = isFour ? [B, null] : [C, B, null];
    return {
      key: `l5mir:${A.key}:${B.key}:${C.key}`,
      level: 5,
      mode: "mirror",
      leftSide,
      rightSide,
      answerToken: A,
      badge: "🪞 Spejling",
      spokenPrompt: "Spejl mønsteret! Hvilken brik mangler til højre?",
      hintText: "Den yderste til venstre skal være yderst til højre!",
      choices: wrapChoices(A, [B, C, D])
    };
  }

  function genLevel6Plus(level) {
    // 2.-3. kl.+: 3x3 Dual-attribute Matrix (Rows = color, Cols = shape!) or harder number pattern
    if (Math.random() < 0.72) {
      const cols3 = shuffle(COLORS).slice(0, 3);
      const shps3 = shuffle(SHAPES).slice(0, 3);
      const grid = [0, 1, 2].map(r => [0, 1, 2].map(c => shapeToken(shps3[c].id, cols3[r])));
      const ans = grid[2][2];
      const displayGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
      // Smart distractors: right shape + wrong color, wrong shape + right color, wrong both
      const d1 = shapeToken(shps3[2].id, cols3[0]);
      const d2 = shapeToken(shps3[1].id, cols3[2]);
      const d3 = shapeToken(shps3[0].id, cols3[1]);

      return {
        key: `l6mat:${cols3[2].id}:${shps3[2].id}`,
        level,
        mode: "grid3x3",
        grid: displayGrid,
        missR: 2,
        missC: 2,
        answerToken: ans,
        badge: "🧠 Form + Farve Matrix",
        spokenPrompt: "Hvilken form og farve mangler i hjørnet?",
        hintText: "Kig på rækkens farve og kolonnens form!",
        choices: wrapChoices(ans, [d1, d2, d3])
      };
    }

    // Harder number sequence (+3, +4, doubling 1,2,4,8,16 or +1,+2,+3,+4)
    const kind = pick(["step3", "step4", "grow"]);
    let nums, ans, hint;
    if (kind === "step3") {
      const st = randInt(2, 12);
      nums = [0, 1, 2, 3].map(i => st + i * 3);
      ans = st + 12;
      hint = "Regel: + 3 hver gang";
    } else if (kind === "step4") {
      const st = randInt(2, 10);
      nums = [0, 1, 2, 3].map(i => st + i * 4);
      ans = st + 16;
      hint = "Regel: + 4 hver gang";
    } else {
      const st = randInt(1, 5);
      nums = [st, st + 1, st + 3, st + 6];
      ans = st + 10;
      hint = "Hoppet vokser: +1, +2, +3, +4!";
    }
    const col = pick(COLORS);
    const ansTok = numToken(ans, col);
    const dists = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans + 4])
      .filter(v => v > 0 && v !== ans).slice(0, 3).map(v => numToken(v, col));

    return {
      key: `l6num:${nums.join(",")}`,
      level,
      mode: "sequence",
      sequence: [...nums.map(v => numToken(v, col)), null],
      cycleLen: 0,
      answerToken: ansTok,
      badge: "🧠 Svær talrække",
      spokenPrompt: `Hvilket tal kommer efter ${nums[3]}?`,
      hintText: hint,
      choices: wrapChoices(ansTok, dists)
    };
  }

  function generateTask(level, recentKeys) {
    const lvl = Math.max(1, level);
    const makeOne = () => {
      switch (lvl) {
        case 1: return genLevel1();
        case 2: return genLevel2();
        case 3: return genLevel3();
        case 4: return genLevel4();
        case 5: return genLevel5();
        default: return genLevel6Plus(lvl);
      }
    };
    let task = makeOne();
    if (recentKeys && recentKeys.size > 0) {
      for (let tries = 0; tries < 14; tries++) {
        if (!recentKeys.has(task.key)) break;
        task = makeOne();
      }
    }
    return task;
  }

  globalScope.MoensterLegEngine = {
    LEVEL_INFO,
    renderTokenSVG,
    generateTask
  };
})(typeof window !== "undefined" ? window : globalThis);
