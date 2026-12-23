// 株式会社ニシテック TOPページ

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menuBtn');
  const gnav = document.getElementById('gnav');
  const fixedCta = document.getElementById('fixedCta');

  // ---- スマホメニューの開閉 ----
  const closeMenu = () => {
    menuBtn.classList.remove('is-open');
    gnav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'メニューを開く');
    document.body.style.overflow = '';
  };

  menuBtn.addEventListener('click', () => {
    const open = !gnav.classList.contains('is-open');
    if (!open) return closeMenu();
    menuBtn.classList.add('is-open');
    gnav.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'メニューを閉じる');
    document.body.style.overflow = 'hidden';
  });

  // メニュー内のリンクを押したら閉じる
  gnav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  // Escキーでも閉じる
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && gnav.classList.contains('is-open')) {
      closeMenu();
      menuBtn.focus();
    }
  });

  // メニューを開いたまま画面を広げてパソコン表示になったら、閉じてスクロールの固定を解除する
  // （解除しないとページがスクロールできなくなる）
  const pcMq = window.matchMedia('(min-width: 1200px)');
  pcMq.addEventListener('change', (e) => { if (e.matches) closeMenu(); });

  // LINEのURLがまだ決まっていない間（href="#"）は、押してもページの先頭に飛ばないようにする
  // TODO: LINE公式アカウントのURLが決まったら href を差し替える
  document.querySelectorAll('a[href="#"]').forEach((a) => {
    a.addEventListener('click', (e) => e.preventDefault());
  });

  // ---- スクロールでヘッダーに影 / 下部ボタンを表示 ----
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    fixedCta.classList.toggle('is-show', y > 400);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- 画面に入ったらふわっと表示 ----
  const targets = document.querySelectorAll('.fade');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }

  // ---- メール相談フォーム ----
  const form = document.getElementById('contactForm');
  const msg = document.getElementById('formMsg');

  const showMsg = (text, type) => {
    msg.textContent = text;
    msg.className = 'form__msg' + (type ? ' is-' + type : '');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 入力チェック（必須の欄・メールの形・同意）
    let firstError = null;
    form.querySelectorAll('[required]').forEach((el) => {
      const ok = el.type === 'checkbox' ? el.checked : el.value.trim() !== '' && el.checkValidity();
      el.classList.toggle('is-error', !ok);
      if (!ok && !firstError) firstError = el;
    });
    if (firstError) {
      showMsg('未入力の項目、または正しくない項目があります。赤枠の欄をご確認ください。', 'error');
      firstError.focus();
      return;
    }

    // 送信先がまだ設定されていない間は送らない
    if (form.action.includes('YOUR_FORM_ID')) {
      showMsg('現在フォームは準備中です。お手数ですが、お電話またはLINEでご相談ください。', 'error');
      return;
    }

    const btn = form.querySelector('.form__submit');
    btn.disabled = true;
    showMsg('送信しています…');

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('send failed');
      form.reset();
      showMsg('送信が完了しました。内容を確認のうえ、担当者よりご連絡いたします。', 'ok');
    } catch (err) {
      showMsg('送信できませんでした。時間をおいて再度お試しいただくか、お電話でご相談ください。', 'error');
    } finally {
      btn.disabled = false;
    }
  });

  // 入力し直したら赤枠を消す
  form.addEventListener('input', (e) => e.target.classList.remove('is-error'));
  form.addEventListener('change', (e) => e.target.classList.remove('is-error'));

  // ---- 解体費用シミュレーター ----
  // TODO: 金額はニシテックの実際の料金に合わせて差し替える（単位：円）。
  //       index.html の「相場表」とFAQの金額も同じ値にそろえること。
  const PRICE = {
    structure: { // 1坪あたりの解体単価 [下限, 上限]
      wood:       { label: '木造',             range: [30000, 45000] },
      lightsteel: { label: '軽量鉄骨',         range: [40000, 55000] },
      steel:      { label: '重量鉄骨',         range: [50000, 70000] },
      rc:         { label: '鉄筋コンクリート', range: [60000, 80000] },
    },
    road: { // 道が狭いと手作業や小型重機が増えるため、本体費用に掛ける倍率
      wide:   { label: 'トラックが入れる',  rate: [1.0, 1.0] },
      narrow: { label: '道が狭い',          rate: [1.15, 1.3] },
    },
    leftover: { // 残置物の処分費
      none: { label: 'ほぼない',      range: [0, 0] },
      some: { label: '少しある',      range: [50000, 150000] },
      many: { label: 'たくさんある',  range: [150000, 400000] },
    },
    extra: { // 付帯工事
      block:    { label: 'ブロック塀',       range: [100000, 250000] },
      garden:   { label: '庭木・庭石',       range: [50000, 150000] },
      carport:  { label: 'カーポート・物置', range: [30000, 100000] },
      concrete: { label: '土間コンクリート', range: [50000, 150000] },
      septic:   { label: '浄化槽',           range: [50000, 100000] },
    },
  };
  const M2_PER_TSUBO = 3.305785;

  const simForm = document.getElementById('simForm');
  if (simForm) {
    const elMin = document.getElementById('simMin');
    const elMax = document.getElementById('simMax');
    const elBreak = document.getElementById('simBreakdown');
    const resultBox = simForm.parentElement.querySelector('.sim__result');
    const areaInput = document.getElementById('simArea');
    const toMan = (yen) => Math.round(yen / 10000); // 円 → 万円
    const fmtRange = (r) => (r[0] === r[1] ? `${toMan(r[0])}万円` : `${toMan(r[0])}万〜${toMan(r[1])}万円`);
    let summary = '';

    const calc = () => {
      const fd = new FormData(simForm);
      const st = PRICE.structure[fd.get('structure')];
      const road = PRICE.road[fd.get('road')];
      const left = PRICE.leftover[fd.get('leftover')];
      const extras = fd.getAll('extra').map((k) => PRICE.extra[k]);
      const unit = fd.get('unit');
      const raw = parseFloat(String(fd.get('area')).replace(/[^\d.]/g, ''));
      const tsubo = unit === 'm2' ? raw / M2_PER_TSUBO : raw;

      if (!(tsubo > 0) || tsubo > 1000) {
        resultBox.classList.add('is-invalid');
        elMin.textContent = '−';
        elMax.textContent = '−';
        return;
      }
      resultBox.classList.remove('is-invalid');

      const body = [st.range[0] * tsubo * road.rate[0], st.range[1] * tsubo * road.rate[1]];
      const rows = [[`建物本体（${st.label}・約${Math.round(tsubo * 10) / 10}坪${road.rate[1] > 1 ? '・道が狭い' : ''}）`, body]];
      if (left.range[1] > 0) rows.push([`残置物の処分（${left.label}）`, left.range]);
      extras.forEach((e) => rows.push([e.label, e.range]));

      const total = rows.reduce((t, r) => [t[0] + r[1][0], t[1] + r[1][1]], [0, 0]);
      elMin.textContent = Math.floor(total[0] / 10000).toLocaleString();
      elMax.textContent = Math.ceil(total[1] / 10000).toLocaleString();

      elBreak.innerHTML = '';
      rows.forEach(([label, r]) => {
        const div = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = fmtRange(r);
        div.append(dt, dd);
        elBreak.append(div);
      });

      // フォームへ渡す文章
      const areaText = `${raw}${unit === 'm2' ? '㎡' : '坪'}`;
      summary = [
        '【解体費用シミュレーターの条件】',
        `・構造：${st.label}`,
        `・延床面積：${areaText}`,
        `・前の道路：${road.label}`,
        `・残置物：${left.label}`,
        `・一緒に撤去：${extras.length ? extras.map((e) => e.label).join('、') : 'なし'}`,
        `・シミュレーター結果：約${elMin.textContent}万〜${elMax.textContent}万円`,
        '',
      ].join('\n');
    };

    simForm.addEventListener('input', calc);
    simForm.addEventListener('change', calc);
    calc();

    // 「この条件で見積もりを依頼」：条件をお問い合わせフォームに書き込む
    document.getElementById('simToForm').addEventListener('click', () => {
      const msg = document.getElementById('f-message');
      const type = document.getElementById('f-type');
      if (msg) {
        const rest = msg.value.replace(/【解体費用シミュレーターの条件】[\s\S]*?シミュレーター結果：[^\n]*\n?\n?/, '');
        msg.value = summary + rest;
        msg.classList.remove('is-error');
      }
      if (type && !type.value) {
        const key = new FormData(simForm).get('structure');
        type.value = key === 'wood' ? '木造住宅の解体' : '店舗・倉庫・鉄骨造の解体';
      }
    });

    // 面積欄：フォーカス時に全選択して打ち直しやすく
    areaInput.addEventListener('focus', () => areaInput.select());
  }

  // ---- フッターの年号 ----
  document.getElementById('year').textContent = new Date().getFullYear();
});
