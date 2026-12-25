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

  // ---- よくある質問：回答をなめらかに開閉 ----
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.faq__item').forEach((item) => {
    const summary = item.querySelector('summary');
    const body = item.querySelector('.faq__body');
    if (!summary || !body || !body.animate) return;
    let anim = null;

    summary.addEventListener('click', (e) => {
      if (reduceMotion.matches) return; // 動きを減らす設定の人には、ふつうの開閉のまま
      e.preventDefault();
      const closing = item.open && !item.classList.contains('is-closing');
      const from = item.open ? body.getBoundingClientRect().height : 0; // 途中で押し直しても、今の高さから続ける（閉じている時は0から）
      if (anim) anim.cancel();

      if (closing) {
        item.classList.add('is-closing');
        anim = body.animate(
          [{ height: from + 'px', opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 320, easing: 'cubic-bezier(.4, 0, .2, 1)' }
        );
        anim.onfinish = () => { item.open = false; item.classList.remove('is-closing'); anim = null; };
      } else {
        item.classList.remove('is-closing');
        item.open = true;
        const to = body.scrollHeight;
        anim = body.animate(
          [{ height: (from || 0) + 'px', opacity: from ? 1 : 0 }, { height: to + 'px', opacity: 1 }],
          { duration: 320, easing: 'cubic-bezier(.4, 0, .2, 1)' }
        );
        anim.onfinish = () => { anim = null; };
      }
    });
  });

  // ---- フッターの年号 ----
  document.getElementById('year').textContent = new Date().getFullYear();
});
